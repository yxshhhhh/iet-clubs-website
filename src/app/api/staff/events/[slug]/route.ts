
import { NextResponse } from "next/server";
import { getStaff } from "@/lib/staff-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

const eventStatuses = [
  "upcoming",
  "completed",
  "cancelled",
  "archived",
] as const;

function isValidDate(value: unknown): boolean {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
  );
}

function isValidTime(value: unknown): boolean {
  return (
    typeof value === "string" &&
    /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(value)
  );
}

export async function PATCH(
  request: Request,
  { params }: RouteContext
) {
  try {
    const staff = await getStaff();

    if (!staff) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const { slug } = await params;

    if (!slug || slug.length > 100) {
      return NextResponse.json(
        { error: "Invalid event slug." },
        { status: 400 }
      );
    }

    const { data: event, error: lookupError } = await supabaseAdmin
      .from("events")
      .select("slug, club_slug, event_status")
      .eq("slug", slug)
      .maybeSingle();

    if (lookupError) {
      console.error("Event lookup failed:", lookupError.message);
      return NextResponse.json(
        { error: "Could not load the event." },
        { status: 500 }
      );
    }

    if (!event) {
      return NextResponse.json(
        { error: "Event not found." },
        { status: 404 }
      );
    }

    const assignedClubs = staff.clubSlugs ?? [];

    if (
      staff.role !== "admin" &&
      !assignedClubs.includes(event.club_slug)
    ) {
      return NextResponse.json(
        { error: "You cannot manage events for this club." },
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
        { error: "Invalid event update." },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;

    // Secretaries can immediately close registrations only.
    if (staff.role === "secretary") {
      if (
        Object.keys(data).length !== 1 ||
        data.registration_status !== "closed"
      ) {
        return NextResponse.json(
          {
            error:
              "Secretaries can directly close registrations. Other changes require mentor approval.",
          },
          { status: 403 }
        );
      }

      const { data: updatedEvent, error: updateError } =
        await supabaseAdmin
          .from("events")
          .update({ registration_status: "closed" })
          .eq("slug", slug)
          .select("slug, title, registration_status")
          .single();

      if (updateError) {
        console.error("Registration close failed:", updateError.message);
        return NextResponse.json(
          { error: "Could not close registrations." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        message: "Registrations closed successfully.",
        event: updatedEvent,
      });
    }

    if (staff.role !== "admin" && staff.role !== "mentor") {
      return NextResponse.json(
        { error: "You are not allowed to manage events." },
        { status: 403 }
      );
    }

    // Archived events can only be restored through an explicit unarchive request.
    // Registrations remain closed after restoration.
    if (event.event_status === "archived") {
      if (
        Object.keys(data).length !== 1 ||
        data.event_status !== "upcoming"
      ) {
        return NextResponse.json(
          {
            error:
              'This event is archived. To restore it, send only { "event_status": "upcoming" }.',
          },
          { status: 409 }
        );
      }

      const { data: restoredEvent, error: restoreError } =
        await supabaseAdmin
          .from("events")
          .update({
            event_status: "upcoming",
            registration_status: "closed",
            updated_at: new Date().toISOString(),
          })
          .eq("slug", slug)
          .select("slug, title, event_status, registration_status")
          .single();

      if (restoreError) {
        console.error("Event unarchive failed:", restoreError.message);
        return NextResponse.json(
          { error: "Could not unarchive the event." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        message: "Event unarchived successfully. Registrations remain closed.",
        event: restoredEvent,
      });
    }

    // Archiving must use DELETE so registrations are always closed.
    if (data.event_status === "archived") {
      return NextResponse.json(
        { error: "Use the archive action to archive an event." },
        { status: 400 }
      );
    }

    const updates: Record<string, unknown> = {};

    if ("title" in data) {
      if (
        typeof data.title !== "string" ||
        !data.title.trim() ||
        data.title.trim().length > 150
      ) {
        return NextResponse.json(
          { error: "Invalid event title." },
          { status: 400 }
        );
      }
      updates.title = data.title.trim();
    }

    if ("category" in data) {
      if (
        typeof data.category !== "string" ||
        !data.category.trim() ||
        data.category.trim().length > 80
      ) {
        return NextResponse.json(
          { error: "Invalid event category." },
          { status: 400 }
        );
      }
      updates.category = data.category.trim();
    }

    if ("description" in data) {
      if (
        typeof data.description !== "string" ||
        !data.description.trim() ||
        data.description.trim().length > 5000
      ) {
        return NextResponse.json(
          { error: "Invalid event description." },
          { status: 400 }
        );
      }
      updates.description = data.description.trim();
    }

    if ("rules" in data) {
     if (
       data.rules !== null &&
       (typeof data.rules !== "string" || data.rules.length > 5000)
     ) {
       return NextResponse.json(
         { error: "Event rules must be 5000 characters or fewer." },
         { status: 400 }
       );
     }

     updates.rules =
       typeof data.rules === "string"
         ? data.rules.trim() || null
         : null;
   }

    if ("event_date" in data) {
      if (data.event_date !== null && !isValidDate(data.event_date)) {
        return NextResponse.json(
          { error: "Invalid event date. Use YYYY-MM-DD." },
          { status: 400 }
        );
      }
      updates.event_date = data.event_date;
    }

    if ("event_time" in data) {
      if (data.event_time !== null && !isValidTime(data.event_time)) {
        return NextResponse.json(
          { error: "Invalid event time." },
          { status: 400 }
        );
      }
      updates.event_time = data.event_time;
    }

    if ("location" in data) {
      if (
        typeof data.location !== "string" ||
        !data.location.trim() ||
        data.location.trim().length > 200
      ) {
        return NextResponse.json(
          { error: "Invalid event location." },
          { status: 400 }
        );
      }
      updates.location = data.location.trim();
    }

    if ("registration_deadline" in data) {
      if (data.registration_deadline === null) {
        updates.registration_deadline = null;
      } else if (
        typeof data.registration_deadline === "string" &&
        !Number.isNaN(Date.parse(data.registration_deadline))
      ) {
        updates.registration_deadline = data.registration_deadline;
      } else {
        return NextResponse.json(
          { error: "Invalid registration deadline." },
          { status: 400 }
        );
      }
    }

    if ("registration_status" in data) {
      if (!["open", "closed"].includes(String(data.registration_status))) {
        return NextResponse.json(
          { error: "Invalid registration status." },
          { status: 400 }
        );
      }
      updates.registration_status = data.registration_status;
    }

    if ("event_status" in data) {
      if (
        !eventStatuses.includes(
          data.event_status as (typeof eventStatuses)[number]
        )
      ) {
        return NextResponse.json(
          { error: "Invalid event status." },
          { status: 400 }
        );
      }
      updates.event_status = data.event_status;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "No valid event changes were provided." },
        { status: 400 }
      );
    }

    updates.updated_at = new Date().toISOString();

    const { data: updatedEvent, error: updateError } =
      await supabaseAdmin
        .from("events")
        .update(updates)
        .eq("slug", slug)
        .select()
        .single();

    if (updateError) {
      console.error("Event update failed:", updateError.message);
      return NextResponse.json(
        { error: "Could not update the event." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Event updated successfully.",
      event: updatedEvent,
    });
  } catch (error) {
    console.error("Event update failed:", error);

    return NextResponse.json(
      { error: "Unable to update the event." },
      { status: 500 }
    );
  }
}


export async function DELETE(
  _request: Request,
  { params }: RouteContext
) {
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
        { error: "You are not allowed to archive events." },
        { status: 403 }
      );
    }

    const { slug } = await params;

    if (!slug || slug.length > 100) {
      return NextResponse.json(
        { error: "Invalid event slug." },
        { status: 400 }
      );
    }

    const { data: event, error: lookupError } = await supabaseAdmin
      .from("events")
      .select("slug, title, club_slug, event_status")
      .eq("slug", slug)
      .maybeSingle();

    if (lookupError) {
      console.error("Event lookup failed:", lookupError.message);

      return NextResponse.json(
        { error: "Could not load the event." },
        { status: 500 }
      );
    }

    if (!event) {
      return NextResponse.json(
        { error: "Event not found." },
        { status: 404 }
      );
    }

    if (
      staff.role === "mentor" &&
      !(staff.clubSlugs ?? []).includes(event.club_slug)
    ) {
      return NextResponse.json(
        { error: "You can only archive events for your assigned clubs." },
        { status: 403 }
      );
    }

    if (event.event_status === "archived") {
      return NextResponse.json(
        { error: "This event is already archived." },
        { status: 409 }
      );
    }

    const { data: archivedEvent, error: archiveError } =
      await supabaseAdmin
        .from("events")
        .update({
          event_status: "archived",
          registration_status: "closed",
          updated_at: new Date().toISOString(),
        })
        .eq("slug", slug)
        .select("slug, title, event_status, registration_status")
        .single();

    if (archiveError) {
      console.error("Event archive failed:", archiveError.message);

      return NextResponse.json(
        { error: "Could not archive the event." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Event archived successfully.",
      event: archivedEvent,
    });
  } catch (error) {
    console.error("Event archive failed:", error);

    return NextResponse.json(
      { error: "Unable to archive the event." },
      { status: 500 }
    );
  }
}
