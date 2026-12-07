
import { NextResponse } from "next/server";
import { getStaff } from "@/lib/staff-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

type RouteContext = {
  params: Promise<{ id: string }>;
};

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

    if (staff.role !== "admin" && staff.role !== "mentor") {
      return NextResponse.json(
        { error: "You are not allowed to review applications." },
        { status: 403 }
      );
    }

    const { id } = await params;

    // Validate the application ID.
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        { error: "Invalid application ID." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { status } = body;

    if (status !== "approved" && status !== "rejected") {
      return NextResponse.json(
        { error: "Status must be approved or rejected." },
        { status: 400 }
      );
    }

    // Find the application.
    const { data: application, error: lookupError } =
      await supabaseAdmin
        .from("club_applications")
        .select("id, club_slug, status")
        .eq("id", id)
        .maybeSingle();

    if (lookupError) {
      console.error("Application lookup failed:", lookupError.message);

      return NextResponse.json(
        { error: "Could not find the application." },
        { status: 500 }
      );
    }

    if (!application) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }

    // Mentors can only review applications for assigned clubs.
    if (
      staff.role === "mentor" &&
      !(staff.clubSlugs ?? []).includes(application.club_slug)
    ) {
      return NextResponse.json(
        { error: "You cannot review applications for this club." },
        { status: 403 }
      );
    }

    // Only pending applications can be reviewed.
    if (application.status !== "pending") {
      return NextResponse.json(
        { error: "This application has already been reviewed." },
        { status: 409 }
      );
    }

    // Update only if the application is still pending.
    const { data: updatedApplication, error: updateError } =
      await supabaseAdmin
        .from("club_applications")
        .update({ status })
        .eq("id", id)
        .eq("status", "pending")
        .select("id, club_slug, status")
        .maybeSingle();

    if (updateError) {
      console.error("Application update failed:", updateError.message);

      return NextResponse.json(
        { error: "Could not update the application." },
        { status: 500 }
      );
    }

    if (!updatedApplication) {
      return NextResponse.json(
        { error: "This application was already reviewed." },
        { status: 409 }
      );
    }

    return NextResponse.json({
      message: `Application ${status} successfully.`,
      application: updatedApplication,
    });
  } catch (error) {
    console.error("Application review failed:", error);

    return NextResponse.json(
      { error: "Unable to process the application." },
      { status: 500 }
    );
  }
}
