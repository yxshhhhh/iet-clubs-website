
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

function isValidDate(value: unknown): boolean {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function isValidTime(value: unknown): boolean {
  return (
    typeof value === "string" &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
  );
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

    if (staff.role !== "admin" && staff.role !== "mentor") {
      return NextResponse.json(
        { error: "You are not allowed to create events." },
        { status: 403 }
      );
    }

    const rawBody = await request.text();

    if (new TextEncoder().encode(rawBody).byteLength > 10_000) {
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
        { error: "Invalid event details." },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;

    const {
      title,
      club_slug,
      category,
      description,
      rules,
      event_date,
      event_time,
      location,
      registration_deadline,
    } = data;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 150
    ) {
      return NextResponse.json(
        { error: "Enter a valid event title." },
        { status: 400 }
      );
    }

    const club = club_slug || null;
    
    if (
      club !== null &&
      (typeof club !== "string" ||
        !validClubs.includes(club as (typeof validClubs)[number]))
    ) {
      return NextResponse.json(
        { error: "Select a valid club." },
        { status: 400 }
      );
    }

    if (
      staff.role === "mentor" &&
      !(staff.clubSlugs ?? []).includes(club_slug)
    ) {
      return NextResponse.json(
        { error: "You can only create events for your assigned clubs." },
        { status: 403 }
      );
    }

    if (
      typeof category !== "string" ||
      !category.trim() ||
      category.trim().length > 80
    ) {
      return NextResponse.json(
        { error: "Enter a valid event category." },
        { status: 400 }
      );
    }

    if (
      typeof description !== "string" ||
      !description.trim() ||
      description.trim().length > 5000
    ) {
      return NextResponse.json(
        { error: "Enter a valid event description." },
        { status: 400 }
      );
    }

    if (
      rules !== undefined &&
      rules !== null &&
      (typeof rules !== "string" || rules.length > 5000)
    ) {
      return NextResponse.json(
        { error: "Event rules must be 5000 characters or fewer." },
        { status: 400 }
      );
    }

    if (!isValidDate(event_date)) {
      return NextResponse.json(
        { error: "Enter a valid event date." },
        { status: 400 }
      );
    }

    if (!isValidTime(event_time)) {
      return NextResponse.json(
        { error: "Enter a valid event time." },
        { status: 400 }
      );
    }

    if (
      typeof location !== "string" ||
      !location.trim() ||
      location.trim().length > 200
    ) {
      return NextResponse.json(
        { error: "Enter a valid event location." },
        { status: 400 }
      );
    }

    let deadline: string | null = null;

    if (registration_deadline !== null && registration_deadline !== "") {
      if (
        typeof registration_deadline !== "string" ||
        !Number.isFinite(Date.parse(registration_deadline))
      ) {
        return NextResponse.json(
          { error: "Enter a valid registration deadline." },
          { status: 400 }
        );
      }

      deadline = new Date(registration_deadline).toISOString();
    }

    const baseSlug = title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 70);

    if (!baseSlug) {
      return NextResponse.json(
        { error: "Could not generate an event URL." },
        { status: 400 }
      );
    }

    const slug = `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`;

    const { data: event, error } = await supabaseAdmin
      .from("events")
      .insert({
        slug,
        title: title.trim(),
        club_slug: club,
        category: category.trim(),
        description: description.trim(),
        rules: typeof rules === "string" ? rules.trim() || null : null,
        event_date,
        event_time,
        location: location.trim(),
        registration_deadline: deadline,
        registration_status: "closed",
        event_status: "upcoming",
      })
      .select()
      .single();

    if (error) {
      console.error("Event creation failed:", error.message);

      return NextResponse.json(
        { error: "Could not create the event." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: "Event created successfully.",
        event,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Event creation failed:", error);

    return NextResponse.json(
      { error: "Unable to create the event." },
      { status: 500 }
    );
  }
}
