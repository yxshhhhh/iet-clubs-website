
import { NextResponse } from "next/server";
import { getStaff } from "@/lib/staff-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

const validClubs = [
  "technical",
  "sports",
  "media",
  "literature",
  "cultural",
] as const;

const validCategories = [
  "event",
  "club",
  "college",
  "important",
] as const;

type Category = (typeof validCategories)[number];

function isValidCategory(value: unknown): value is Category {
  return (
    typeof value === "string" &&
    validCategories.includes(value as Category)
  );
}

function isValidClub(value: unknown): value is string {
  return (
    typeof value === "string" &&
    validClubs.includes(value as (typeof validClubs)[number])
  );
}

function isValidExpiry(value: unknown): value is string | null {
  if (value === null || value === "") {
    return true;
  }

  return (
    typeof value === "string" &&
    Number.isFinite(Date.parse(value))
  );
}

export async function GET() {
  try {
    const staff = await getStaff();

    if (!staff) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const isAdmin = staff.role === "admin";
    const assignedClubs = (staff.clubSlugs ?? []).filter(isValidClub);

    let query = supabaseAdmin
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false });

    if (!isAdmin) {
      if (assignedClubs.length > 0) {
        query = query.or(
          `created_by.eq.${staff.userId},club_slug.in.(${assignedClubs.join(",")})`
        );
      } else {
        query = query.eq("created_by", staff.userId);
      }
    }

    const { data, error } = await query;

    if (error) {
      console.error("Announcements query failed:", error.message);

      return NextResponse.json(
        { error: "Could not load announcements." },
        { status: 500 }
      );
    }

   return NextResponse.json({
     announcements: data ?? [],
     currentUserId: staff.userId,
     role: staff.role,
   });
  } catch (error) {
    console.error("Announcements GET failed:", error);

    return NextResponse.json(
      { error: "Unable to load announcements." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const staff = await getStaff();

    if (!staff) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    if (
      staff.role !== "admin" &&
      staff.role !== "mentor" &&
      staff.role !== "secretary"
    ) {
      return NextResponse.json(
        { error: "You are not allowed to create announcements." },
        { status: 403 }
      );
    }

    const rawBody = await request.text();

    if (new TextEncoder().encode(rawBody).byteLength > 15_000) {
      return NextResponse.json(
        { error: "Request is too large." },
        { status: 413 }
      );
    }

    let body: unknown;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid announcement details." },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;

    const {
      title,
      content,
      category,
      club_slug,
      event_slug,
      expires_at,
    } = data;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 150
    ) {
      return NextResponse.json(
        { error: "Enter a valid announcement title." },
        { status: 400 }
      );
    }

    if (
      typeof content !== "string" ||
      !content.trim() ||
      content.trim().length > 10000
    ) {
      return NextResponse.json(
        { error: "Enter valid announcement content." },
        { status: 400 }
      );
    }

    if (!isValidCategory(category)) {
      return NextResponse.json(
        { error: "Select a valid announcement category." },
        { status: 400 }
      );
    }

    if (!isValidExpiry(expires_at)) {
      return NextResponse.json(
        { error: "Enter a valid expiry date." },
        { status: 400 }
      );
    }

    let expiryDate: string | null = null;

    if (expires_at) {
      const parsedExpiry = new Date(expires_at);

      if (parsedExpiry.getTime() <= Date.now()) {
        return NextResponse.json(
          { error: "Expiry date must be in the future." },
          { status: 400 }
        );
      }

      expiryDate = parsedExpiry.toISOString();
    }

    if (category === "college") {
      if (staff.role !== "admin") {
        return NextResponse.json(
          { error: "Only administrators can create college-wide announcements." },
          { status: 403 }
        );
      }

      if (club_slug !== null && club_slug !== undefined && club_slug !== "") {
        return NextResponse.json(
          { error: "College-wide announcements cannot belong to a club." },
          { status: 400 }
        );
      }
    }

    let finalClubSlug: string | null = null;
    let finalEventSlug: string | null = null;

    if (category === "club") {
      if (!isValidClub(club_slug)) {
        return NextResponse.json(
          { error: "Select a valid club." },
          { status: 400 }
        );
      }

      finalClubSlug = club_slug;
    }

    if (category === "important" && club_slug !== null && club_slug !== undefined && club_slug !== "") {
      if (!isValidClub(club_slug)) {
        return NextResponse.json(
          { error: "Select a valid club." },
          { status: 400 }
        );
      }

      finalClubSlug = club_slug;
    }

    if (category === "event") {
      if (
        typeof event_slug !== "string" ||
        !event_slug.trim() ||
        event_slug.length > 200
      ) {
        return NextResponse.json(
          { error: "Select a valid event." },
          { status: 400 }
        );
      }

      const { data: event, error: eventError } = await supabaseAdmin
        .from("events")
        .select("slug, club_slug")
        .eq("slug", event_slug.trim())
        .maybeSingle();

      if (eventError) {
        console.error("Event lookup failed:", eventError.message);

        return NextResponse.json(
          { error: "Could not verify the selected event." },
          { status: 500 }
        );
      }

      if (!event) {
        return NextResponse.json(
          { error: "The selected event does not exist." },
          { status: 400 }
        );
      }

      finalEventSlug = event.slug;
      finalClubSlug = event.club_slug;
    }

    if (
      staff.role !== "admin" &&
      (!finalClubSlug || !staff.clubSlugs?.includes(finalClubSlug))
    ) {
      return NextResponse.json(
        { error: "You can only create announcements for your assigned clubs." },
        { status: 403 }
      );
    }

    if (staff.role === "secretary" && category === "important" && !finalClubSlug) {
      return NextResponse.json(
        { error: "Secretaries can only submit announcements for their assigned clubs." },
        { status: 403 }
      );
    }

    const requiresApproval = staff.role === "secretary";
    const now = new Date().toISOString();

    const { data: announcement, error } = await supabaseAdmin
      .from("announcements")
      .insert({
        title: title.trim(),
        content: content.trim(),
        category,
        club_slug: finalClubSlug,
        event_slug: finalEventSlug,
        created_by: staff.userId,
        approved_by: requiresApproval ? null : staff.userId,
        status: requiresApproval ? "pending" : "published",
        expires_at: expiryDate,
        published_at: requiresApproval ? null : now,
      })
      .select()
      .single();

    if (error) {
      console.error("Announcement creation failed:", error.message);

      return NextResponse.json(
        { error: "Could not create the announcement." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: requiresApproval
          ? "Announcement submitted for approval."
          : "Announcement published successfully.",
        announcement,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Announcement POST failed:", error);

    return NextResponse.json(
      { error: "Unable to create the announcement." },
      { status: 500 }
    );
  }
}
