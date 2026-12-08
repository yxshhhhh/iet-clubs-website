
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

const validRoles = ["mentor", "secretary"] as const;

export async function GET() {
  try {
    const staff = await getStaff();

    if (!staff || staff.role !== "admin") {
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      );
    }

    const { data: profiles, error } = await supabaseAdmin
      .from("staff_profiles")
      .select("user_id, role, club_slugs, is_active, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Staff list query failed:", error.message);
      return NextResponse.json(
        { error: "Could not load staff members." },
        { status: 500 }
      );
    }

    const members = await Promise.all(
      (profiles ?? []).map(async (profile) => {
        const { data } = await supabaseAdmin.auth.admin.getUserById(
          profile.user_id
        );

        return {
          userId: profile.user_id,
          email: data.user?.email ?? null,
          role: profile.role,
          clubSlugs: profile.club_slugs,
          isActive: profile.is_active,
          createdAt: profile.created_at,
        };
      })
    );

    return NextResponse.json({ staff: members });
  } catch (error) {
    console.error("Staff management GET failed:", error);
    return NextResponse.json(
      { error: "Unable to load staff members." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const staff = await getStaff();

    if (!staff || staff.role !== "admin") {
      return NextResponse.json(
        { error: "Administrator access required." },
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
        { error: "Invalid invitation details." },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;

    const email =
      typeof data.email === "string"
        ? data.email.trim().toLowerCase()
        : "";

    const role = data.role;

    const clubSlugs = data.clubSlugs;

    if (
      !email ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 400 }
      );
    }

    if (
      typeof role !== "string" ||
      !validRoles.includes(role as (typeof validRoles)[number])
    ) {
      return NextResponse.json(
        { error: "Choose Mentor or Secretary." },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(clubSlugs) ||
      clubSlugs.length === 0 ||
      clubSlugs.length > validClubs.length ||
      !clubSlugs.every(
        (club): club is string =>
          typeof club === "string" &&
          validClubs.includes(club as (typeof validClubs)[number])
      ) ||
      new Set(clubSlugs).size !== clubSlugs.length
    ) {
      return NextResponse.json(
        { error: "Select one or more valid clubs without duplicates." },
        { status: 400 }
      );
    }

    const redirectTo = new URL("/auth/callback", request.url).toString();

    const { data: invitation, error: invitationError } =
      await supabaseAdmin.auth.admin.inviteUserByEmail(email, {
        redirectTo,
      });

    if (invitationError || !invitation.user) {
      console.error(
        "Staff invitation failed:",
        invitationError?.message
      );

      return NextResponse.json(
        {
          error:
            invitationError?.message ||
            "Could not send the staff invitation. The email may already have an account.",
        },
        { status: 400 }
      );
    }

    const { error: profileError } = await supabaseAdmin
      .from("staff_profiles")
      .insert({
        user_id: invitation.user.id,
        role,
        club_slugs: clubSlugs,
        is_active: true,
      });

    if (profileError) {
      console.error("Staff profile creation failed:", {
        userId: invitation.user.id,
        message: profileError.message,
      });

      return NextResponse.json(
        {
          error:
            "The invitation was sent, but the staff profile could not be created. Please contact the administrator before sending another invitation.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: "Staff invitation sent successfully.",
        staff: {
          userId: invitation.user.id,
          email: invitation.user.email,
          role,
          clubSlugs,
          isActive: true,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Staff management POST failed:", error);

    return NextResponse.json(
      { error: "Unable to invite staff member." },
      { status: 500 }
    );
  }
}


export async function PATCH(request: Request) {
  try {
    const staff = await getStaff();

    if (!staff || staff.role !== "admin") {
      return NextResponse.json(
        { error: "Administrator access required." },
        { status: 403 }
      );
    }

    const body: unknown = await request.json().catch(() => null);

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid update details." },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;

    const userId =
      typeof data.userId === "string" ? data.userId : "";

    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        userId
      )
    ) {
      return NextResponse.json(
        { error: "Invalid staff user ID." },
        { status: 400 }
      );
    }

    if (userId === staff.userId) {
      return NextResponse.json(
        { error: "You cannot modify your own administrator account." },
        { status: 400 }
      );
    }

    const { data: existing, error: lookupError } = await supabaseAdmin
      .from("staff_profiles")
      .select("user_id, role")
      .eq("user_id", userId)
      .maybeSingle();

    if (lookupError || !existing) {
      return NextResponse.json(
        { error: "Staff member not found." },
        { status: 404 }
      );
    }

    if (existing.role === "admin") {
      return NextResponse.json(
        { error: "Administrator accounts cannot be modified here." },
        { status: 403 }
      );
    }

    const updates: Record<string, unknown> = {};

    if (data.role !== undefined) {
      if (
        typeof data.role !== "string" ||
        !validRoles.includes(data.role as (typeof validRoles)[number])
      ) {
        return NextResponse.json(
          { error: "Choose Mentor or Secretary." },
          { status: 400 }
        );
      }

      updates.role = data.role;
    }

    if (data.clubSlugs !== undefined) {
      if (
        !Array.isArray(data.clubSlugs) ||
        data.clubSlugs.length === 0 ||
        data.clubSlugs.length > validClubs.length ||
        !data.clubSlugs.every(
          (club) =>
            typeof club === "string" &&
            validClubs.includes(club as (typeof validClubs)[number])
        ) ||
        new Set(data.clubSlugs).size !== data.clubSlugs.length
      ) {
        return NextResponse.json(
          { error: "Select valid clubs without duplicates." },
          { status: 400 }
        );
      }

      updates.club_slugs = data.clubSlugs;
    }

    if (data.isActive !== undefined) {
      if (typeof data.isActive !== "boolean") {
        return NextResponse.json(
          { error: "Invalid account status." },
          { status: 400 }
        );
      }

      updates.is_active = data.isActive;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "No valid changes provided." },
        { status: 400 }
      );
    }

    const { data: updated, error: updateError } = await supabaseAdmin
      .from("staff_profiles")
      .update(updates)
      .eq("user_id", userId)
      .select("user_id, role, club_slugs, is_active")
      .single();

    if (updateError || !updated) {
      console.error("Staff update failed:", updateError?.message);

      return NextResponse.json(
        { error: "Could not update staff member." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Staff member updated successfully.",
      staff: {
        userId: updated.user_id,
        role: updated.role,
        clubSlugs: updated.club_slugs,
        isActive: updated.is_active,
      },
    });
  } catch (error) {
    console.error("Staff management PATCH failed:", error);

    return NextResponse.json(
      { error: "Unable to update staff member." },
      { status: 500 }
    );
  }
}
