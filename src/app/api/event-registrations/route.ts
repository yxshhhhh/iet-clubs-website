import { checkRateLimit } from "@/lib/rate-limit";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { sendEmail } from "@/lib/email";
import { events } from "@/lib/events";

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

    const event = events.find(
      (item) => item.slug === eventSlug
    );

    if (
      !eventSlug ||
      !event ||
      event.status !== "upcoming" ||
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
        {
          error:
            "Please check the registration fields and select a valid upcoming event.",
        },
        { status: 400 }
      );
    }

    // Save the registration before attempting to send email.
    const { error } = await supabaseAdmin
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

    if (error) {
      if (error.code === "23505") {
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
        error.message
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
            <p><strong>Date:</strong> ${escapeHtml(event.date)}</p>
            <p><strong>Time:</strong> ${escapeHtml(event.time)}</p>
            <p><strong>Location:</strong> ${escapeHtml(event.location)}</p>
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
  } catch {
    return NextResponse.json(
      { error: "Invalid request. Please try again." },
      { status: 400 }
    );
  }
}
