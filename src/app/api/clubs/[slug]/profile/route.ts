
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

const editableFields = {
  about: 5000,
  mission: 3000,
  activities: 5000,
  mentor_name: 100,
  mentor_designation: 150,
  mentor_bio: 2000,
  secretary_name: 100,
  secretary_designation: 150,
  secretary_bio: 2000,
} as const;

type ClubSlug = (typeof validClubs)[number];

type RouteContext = {
  params: Promise<{
    slug: string;
  }>;
};

function isValidClub(slug: string): slug is ClubSlug {
  return validClubs.includes(slug as ClubSlug);
}

export async function GET(
  _request: Request,
  { params }: RouteContext
) {
  try {
    const { slug } = await params;

    if (!isValidClub(slug)) {
      return NextResponse.json(
        { error: "Club not found." },
        { status: 404 }
      );
    }

    const { data: profile, error } = await supabaseAdmin
      .from("club_profiles")
      .select("*")
      .eq("club_slug", slug)
      .maybeSingle();

    if (error) {
      console.error("Club profile lookup failed:", error.message);

      return NextResponse.json(
        { error: "Could not load club profile." },
        { status: 500 }
      );
    }

    if (!profile) {
      return NextResponse.json(
        { error: "Club profile not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Club profile GET failed:", error);

    return NextResponse.json(
      { error: "Unable to load club profile." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: RouteContext
) {
  try {
    const { slug } = await params;

    if (!isValidClub(slug)) {
      return NextResponse.json(
        { error: "Club not found." },
        { status: 404 }
      );
    }

    const staff = await getStaff();

    if (!staff) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const canEdit =
      staff.role === "admin" ||
      (staff.role === "mentor" &&
        staff.clubSlugs?.includes(slug));

    if (!canEdit) {
      return NextResponse.json(
        { error: "You do not have permission to edit this club." },
        { status: 403 }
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
        { error: "Invalid profile details." },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;
    const updates: Record<string, string | null> = {};

    for (const [field, maxLength] of Object.entries(editableFields)) {
      if (!(field in data)) {
        continue;
      }

      const value = data[field];

      if (value !== null && typeof value !== "string") {
        return NextResponse.json(
          { error: `Invalid value for ${field}.` },
          { status: 400 }
        );
      }

      if (typeof value === "string" && value.length > maxLength) {
        return NextResponse.json(
          {
            error: `${field} must be ${maxLength} characters or fewer.`,
          },
          { status: 400 }
        );
      }

      updates[field] =
        typeof value === "string" ? value.trim() || null : null;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "No valid profile changes provided." },
        { status: 400 }
      );
    }

    updates.updated_by = staff.userId;

    const { data: profile, error } = await supabaseAdmin
      .from("club_profiles")
      .update(updates)
      .eq("club_slug", slug)
      .select("*")
      .single();

    if (error || !profile) {
      console.error("Club profile update failed:", error?.message);

      return NextResponse.json(
        { error: "Could not update club profile." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Club profile updated successfully.",
      profile,
    });
  } catch (error) {
    console.error("Club profile PATCH failed:", error);

    return NextResponse.json(
      { error: "Unable to update club profile." },
      { status: 500 }
    );
  }
}
