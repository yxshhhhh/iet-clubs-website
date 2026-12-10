
import { connection, NextResponse } from "next/server";
import { getStaff } from "@/lib/staff-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function GET() {
  await connection()
  try {
    const staff = await getStaff();

    if (!staff) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const isAdmin = staff.role === "admin";
    const assignedClubs = staff.clubSlugs ?? [];

    const eventsResult = await supabaseAdmin
      .from("events")
      .select(
        "slug, title, club_slug, category, description, rules, poster_url, event_date, event_time, location, registration_deadline, registration_status, event_status"
      )
      .order("created_at", { ascending: false });

    if (eventsResult.error) {
      console.error("Events query failed:", eventsResult.error.message);

      return NextResponse.json(
        { error: "Could not load events." },
        { status: 500 }
      );
    }

    const allEvents = eventsResult.data ?? [];

    const visibleEvents = isAdmin
      ? allEvents
      : allEvents.filter((event) =>
          assignedClubs.includes(event.club_slug)
        );

    const visibleEventSlugs = visibleEvents.map(
      (event) => event.slug
    );

    const getApplications = async () => {
      let query = supabaseAdmin
        .from("club_applications")
        .select(
          "id, club_slug, full_name, email, department, year_of_study, status, created_at",
          { count: "exact" }
        )
        .order("created_at", { ascending: false })
        .limit(5);

      if (!isAdmin) {
        if (assignedClubs.length === 0) {
          return { data: [], count: 0, error: null };
        }

        query = query.in("club_slug", assignedClubs);
      }

      return await query;
    };

    const getRegistrations = async () => {
      let query = supabaseAdmin
        .from("event_registrations")
        .select(
          "id, event_slug, full_name, email, department, year_of_study, status, created_at",
          { count: "exact" }
        )
        .order("created_at", { ascending: false })
        .limit(5);

      if (!isAdmin) {
        if (visibleEventSlugs.length === 0) {
          return { data: [], count: 0, error: null };
        }

        query = query.in("event_slug", visibleEventSlugs);
      }

      return await query;
    };

    const [applications, registrations] = await Promise.all([
      getApplications(),
      getRegistrations(),
    ]);

    if (applications.error || registrations.error) {
      console.error("Staff overview query failed:", {
        applications: applications.error?.message,
        registrations: registrations.error?.message,
      });

      return NextResponse.json(
        { error: "Could not load dashboard information." },
        { status: 500 }
      );
    }

    const eventDetails = visibleEvents.map((event) => ({
      slug: event.slug,
      title: event.title,
      clubSlug: event.club_slug,
      category: event.category,
      description: event.description,
      rules: event.rules,
      posterUrl: event.poster_url,
      eventDate: event.event_date,
      eventTime: event.event_time,
      location: event.location,
      registrationDeadline: event.registration_deadline,
      registrationStatus: event.registration_status,
      eventStatus: event.event_status,
    }));

    return NextResponse.json({
      staff: {
        role: staff.role,
        clubSlugs: assignedClubs,
      },
      statistics: {
        totalApplications: applications.count ?? 0,
        totalRegistrations: registrations.count ?? 0,
      },
      applications: applications.data ?? [],
      registrations: registrations.data ?? [],
      events: eventDetails,
    });
  } catch (error) {
    console.error("Staff overview failed:", error);

    return NextResponse.json(
      { error: "Unable to load staff dashboard." },
      { status: 500 }
    );
  }
}
