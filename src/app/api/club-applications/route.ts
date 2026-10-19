import { checkRateLimit } from "@/lib/rate-limit";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { sendEmail } from "@/lib/email";

const allowedClubs = [
  "technical",
  "sports",
  "media",
  "literature",
  "cultural",
];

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
      allowed = await checkRateLimit(request, "club-applications");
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
            "Too many submission attempts. Please wait 10 minutes before trying again.",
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
        { error: "Invalid application data." },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;

    const clubSlug = cleanText(data.club_slug, 30);
    const fullName = cleanText(data.full_name, 100);
    const studentId = cleanText(data.student_id, 50);
    const email = cleanText(data.email, 254);
    const department = cleanText(data.department, 100);
    const yearOfStudy = cleanText(data.year_of_study, 1);
    const reason = cleanText(data.reason, 1000);

    const phone =
      typeof data.phone === "string"
        ? cleanText(data.phone, 15)
        : null;

    const eventIdeas =
      data.event_ideas === undefined || data.event_ideas === ""
        ? null
        : cleanText(data.event_ideas, 2000);

    if (
      !clubSlug ||
      !allowedClubs.includes(clubSlug) ||
      !fullName ||
      fullName.length < 2 ||
      !studentId ||
      !email ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !department ||
      !yearOfStudy ||
      !["1", "2", "3", "4"].includes(yearOfStudy) ||
      !reason ||
      reason.length < 10 ||
      !phone ||
      !/^[0-9+() -]{7,15}$/.test(phone) ||
      (data.event_ideas !== undefined &&
        data.event_ideas !== "" &&
        !eventIdeas)
    ) {
      return NextResponse.json(
        { error: "Please check the application fields and try again." },
        { status: 400 }
      );
    }

    // Save the application first.
    const { error } = await supabaseAdmin
      .from("club_applications")
      .insert({
        club_slug: clubSlug,
        full_name: fullName,
        student_id: studentId,
        email,
        phone,
        department,
        year_of_study: yearOfStudy,
        reason,
        event_ideas: eventIdeas,
      });

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          {
            error:
              "You've already submitted an application for this club using this email address.",
          },
          { status: 409 }
        );
      }

  console.error("Club application insert failed:", error.message);

  return NextResponse.json(
    {
      error:
        "The application could not be saved. Please try again later.",
    },
    { status: 500 }
  );
}

    // Send the confirmation only after the database save succeeds.
    let confirmationEmailSent = false;

    try {
      const result = await sendEmail({
        to: email,
        subject: "IET Clubs — Application received",
        html: `
          <div style="font-family: Arial, sans-serif; line-height: 1.6;">
            <h2>Application received</h2>
            <p>Hello ${escapeHtml(fullName)},</p>
            <p>
              Your application to the
              <strong>${escapeHtml(clubSlug)}</strong> club
              has been received successfully.
            </p>
            <p>
              This email confirms receipt only. It does not mean your
              application has been approved.
            </p>
            <p>Thank you,<br />IET Clubs</p>
          </div>
        `,
      });

      confirmationEmailSent = result.success;
    } catch (error) {
      console.error(
        "Application confirmation email failed:",
        error instanceof Error ? error.message : "Unknown email error"
      );
    }

    // The application remains saved even if email delivery fails.
    return NextResponse.json(
      {
        message: "Application submitted successfully.",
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
