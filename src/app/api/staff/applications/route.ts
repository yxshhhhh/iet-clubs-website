
import { connection, NextResponse } from "next/server";
import { getStaff } from "@/lib/staff-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function GET() {
  await connection();
  try {
    const staff = await getStaff();

    if (!staff) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const isAdmin = staff.role === "admin";
    const isMentor = staff.role === "mentor";
    const isSecretary = staff.role === "secretary";

    if (!isAdmin && !isMentor && !isSecretary) {
      return NextResponse.json(
        { error: "You do not have permission to view applications." },
        { status: 403 }
      );
    }

    const assignedClubs = staff.clubSlugs ?? [];

    if (!isAdmin && assignedClubs.length === 0) {
      return NextResponse.json({ applications: [] });
    }

    let query = supabaseAdmin
      .from("club_applications")
      .select(
        "id, club_slug, full_name, student_id, email, phone, department, year_of_study, reason, event_ideas, status, created_at"
      )
      .order("created_at", { ascending: false });

    if (!isAdmin) {
      query = query.in("club_slug", assignedClubs);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Applications query failed:", error.message);

      return NextResponse.json(
        { error: "Could not load applications." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      applications: data ?? [],
    });
  } catch (error) {
    console.error("Staff applications API failed:", error);

    return NextResponse.json(
      { error: "Unable to load applications." },
      { status: 500 }
    );
  }
}
