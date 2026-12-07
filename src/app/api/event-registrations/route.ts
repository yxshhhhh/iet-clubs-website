
import { checkRateLimit } from "@/lib/rate-limit";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { sendEmail } from "@/lib/email";

type CampusEvent = {
  slug: string;
  title: string;
  event_date: string | null;
  event_time: string | null;
  location: string;
  registration_status: "open" | "closed";
  event_status: "upcoming" | "completed" | "cancelled" | "archived";
  registration_deadline: string | null;
};

function cleanText(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;

  const cleaned = value.trim();

  if (!cleaned || cleaned.length > maxLength) return null;

  return cleaned;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

function formatDate(value: string | null): string {
  if (!value) return "To be announced";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "To be announced";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(value: string | null): string {
  if (!value) return "To be announced";

  const [hours, minutes] = value.split(":");
  const hour = Number(hours);
  const minute = Number(minutes);

  if (
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return "To be announced";
  }

  return new Date(2000, 0, 1, hour, minute).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export async function POST(request: Request) {
  try {
    let allowed: boolean;

    try {
      allowed = await checkRateLimit(request, "event-registrations");
    } catch {
      return NextResponse.json(
        {
          error:
            "The registration service is temporarily unavailable. Please try again later.",
        },
        { status: 503 }
      );
    }

    if (!allowed) {
      return NextResponse.json(
        {
          error:
            "Too many registration attempts. Please wait 10 minutes before trying again.",
        },
        { status: 429 }
      );
    }

    const rawBody = await request.text();

    if (new TextEncoder().encode(rawBody).byteLength > 20_000) {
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
        { error: "Invalid registration data." },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;

    const eventSlug = cleanText(data.event_slug, 100);
    const fullName = cleanText(data.full_name, 100);
    const studentId = cleanText(data.student_id, 50);
    const email = cleanText(data.email, 254);
    const phone = cleanText(data.phone, 15);
    const department = cleanText(data.department, 100);
    const yearOfStudy = cleanText(data.year_of_study, 1);

    if (!eventSlug) {
      return NextResponse.json(
        { error: "Please select a valid event." },
        { status: 400 }
      );
    }

    // Fetch the latest event details from Supabase.
    const { data: eventData, error: eventError } = await supabaseAdmin
      .from("events")
      .select(
        "slug, title, event_date, event_time, location, registration_status, event_status, registration_deadline"
      )
      .eq("slug", eventSlug)
      .maybeSingle();

    if (eventError) {
      console.error("Event lookup failed:", eventError.message);

      return NextResponse.json(
        { error: "Could not verify this event. Please try again later." },
        { status: 500 }
      );
    }

    if (!eventData) {
      return NextResponse.json(
        { error: "This event does not exist." },
        { status: 404 }
      );
    }

    const event = eventData as CampusEvent;

    if (
      event.event_status !== "upcoming" ||
      event.registration_status !== "open"
    ) {
      return NextResponse.json(
        { error: "Registration is currently closed for this event." },
        { status: 409 }
      );
    }

    // A missing deadline means there is no deadline.
    // An invalid or expired deadline is treated as closed.
    if (event.registration_deadline) {
      const deadline = new Date(event.registration_deadline);

      if (
        Number.isNaN(deadline.getTime()) ||
        deadline.getTime() <= Date.now()
      ) {
        return NextResponse.json(
          { error: "The registration deadline has passed." },
          { status: 409 }
        );
      }
    }

    if (
      !fullName ||
      fullName.length < 2 ||
      !studentId ||
      !email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !phone ||
      !/^[0-9+() -]{7,15}$/.test(phone) ||
      !department ||
      !yearOfStudy ||
      !["1", "2", "3", "4"].includes(yearOfStudy)
    ) {
      return NextResponse.json(
        { error: "Please check all registration fields and try again." },
        { status: 400 }
      );
    }

    // Save the registration before attempting to send email.
    const { error: insertError } = await supabaseAdmin
      .from("event_registrations")
      .insert({
        event_slug: event.slug,
        full_name: fullName,
        student_id: studentId,
        email,
        phone,
        department,
        year_of_study: yearOfStudy,
      });

    if (insertError) {
      if (insertError.code === "23505") {
        return NextResponse.json(
          {
            error:
              "You've already registered for this event using this email address.",
          },
          { status: 409 }
        );
      }

      console.error(
        "Event registration insert failed:",
        insertError.message
      );

      return NextResponse.json(
        {
          error:
            "The registration could not be saved. Please try again later.",
        },
        { status: 500 }
      );
    }

    let confirmationEmailSent = false;

    try {
      const result = await sendEmail({
        to: email,
        subject: `IET Clubs — Registration received for ${event.title}`,
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6;">
            <h2>Event registration received</h2>
            <p>Hello ${escapeHtml(fullName)},</p>
            <p>
              Your registration for
              <strong>${escapeHtml(event.title)}</strong>
              has been received successfully.
            </p>
            <p>
              <strong>Date:</strong>
              ${escapeHtml(formatDate(event.event_date))}
            </p>
            <p>
              <strong>Time:</strong>
              ${escapeHtml(formatTime(event.event_time))}
            </p>
            <p>
              <strong>Location:</strong>
              ${escapeHtml(event.location)}
            </p>
            <p>
              This is a confirmation of receipt, not a guarantee of
              admission to the event.
            </p>
            <p>Thank you,<br />IET Clubs</p>
          </div>
        `,
      });

      confirmationEmailSent = result.success;
    } catch (error) {
      console.error(
        "Event registration confirmation email failed:",
        error instanceof Error ? error.message : "Unknown email error"
      );
    }

    return NextResponse.json(
      {
        message: "Event registration submitted successfully.",
        confirmationEmailSent,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Event registration request failed:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again later." },
      { status: 500 }
    );
  }
}
