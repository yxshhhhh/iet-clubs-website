
import { connection, NextResponse } from "next/server";
import { getStaff } from "@/lib/staff-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

const PAGE_SIZE = 20;

export async function GET(request: Request) {
  await connection();
  try {
    const staff = await getStaff();

    if (!staff) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);

    const pageValue = Number(searchParams.get("page") ?? "1");
    const page = Number.isInteger(pageValue) && pageValue > 0
      ? Math.min(pageValue, 100000)
      : 1;

    const search = (searchParams.get("search") ?? "").trim();
    const eventSlug = (searchParams.get("event") ?? "").trim();

    if (search.length > 100 || eventSlug.length > 100) {
      return NextResponse.json(
        { error: "Search or event filter is too long." },
        { status: 400 }
      );
    }

    // Load events visible to this staff member.
    let eventsQuery = supabaseAdmin
      .from("events")
      .select("slug, title, club_slug")
      .order("created_at", { ascending: false });

    if (staff.role !== "admin") {
      if (staff.clubSlugs.length === 0) {
        return NextResponse.json({
          registrations: [],
          events: [],
          pagination: {
            page,
            pageSize: PAGE_SIZE,
            total: 0,
            totalPages: 0,
          },
        });
      }

      eventsQuery = eventsQuery.in("club_slug", staff.clubSlugs);
    }

    const { data: events, error: eventsError } = await eventsQuery;

    if (eventsError) {
      console.error("Registration events query failed:", eventsError.message);

      return NextResponse.json(
        { error: "Could not load events." },
        { status: 500 }
      );
    }

    const visibleEvents = events ?? [];
    const visibleSlugs = visibleEvents.map((event) => event.slug);

    if (eventSlug && !visibleSlugs.includes(eventSlug)) {
      return NextResponse.json(
        { error: "Event not found or access denied." },
        { status: 404 }
      );
    }

    if (visibleSlugs.length === 0) {
      return NextResponse.json({
        registrations: [],
        events: visibleEvents,
        pagination: {
          page,
          pageSize: PAGE_SIZE,
          total: 0,
          totalPages: 0,
        },
      });
    }

    const from = (page - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;

    let query = supabaseAdmin
      .from("event_registrations")
      .select(
        "id, event_slug, full_name, student_id, email, phone, department, year_of_study, status, created_at",
        { count: "exact" }
      )
      .in("event_slug", visibleSlugs)
      .order("created_at", { ascending: false })
      .range(from, to);

    if (eventSlug) {
      query = query.eq("event_slug", eventSlug);
    }

    if (search) {
      const escapedSearch = search.replace(/[,%()]/g, "");
      
      if (escapedSearch) {
        query = query.or(
          `full_name.ilike.%${escapedSearch}%,email.ilike.%${escapedSearch}%,student_id.ilike.%${escapedSearch}%`
        );
      }
    }

    const { data: registrations, error: registrationsError, count } =
      await query;

    if (registrationsError) {
      console.error(
        "Registrations query failed:",
        registrationsError.message
      );

      return NextResponse.json(
        { error: "Could not load registrations." },
        { status: 500 }
      );
    }

    const total = count ?? 0;

    return NextResponse.json({
      registrations: registrations ?? [],
      events: visibleEvents,
      pagination: {
        page,
        pageSize: PAGE_SIZE,
        total,
        totalPages: Math.ceil(total / PAGE_SIZE),
      },
    });
  } catch (error) {
    console.error("Staff registrations API failed:", error);

    return NextResponse.json(
      { error: "Unable to load registrations." },
      { status: 500 }
    );
  }
}
