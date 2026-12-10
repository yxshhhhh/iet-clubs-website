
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

type RouteContext = {
  params: Promise<{ id: string }>;
};

type Announcement = {
  id: string;
  title: string;
  content: string;
  category: string;
  club_slug: string | null;
  created_by: string | null;
  status: string;
};

function isValidClub(value: unknown): value is string {
  return (
    typeof value === "string" &&
    validClubs.includes(value as (typeof validClubs)[number])
  );
}

async function getAnnouncement(id: string) {
  const { data, error } = await supabaseAdmin
    .from("announcements")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Announcement lookup failed:", error.message);
    return { announcement: null, error: true };
  }

  return {
    announcement: data as Announcement | null,
    error: false,
  };
}

function canManage(
  staff: { role: string; userId: string; clubSlugs: string[] | null },
  announcement: Announcement
) {
  if (staff.role === "admin") return true;

  if (
    announcement.created_by === staff.userId &&
    announcement.status === "pending"
  ) {
    return true;
  }

  if (
    staff.role === "mentor" &&
    announcement.club_slug &&
    staff.clubSlugs?.includes(announcement.club_slug)
  ) {
    return true;
  }

  return false;
}

export async function PATCH(
  request: Request,
  context: RouteContext
) {
  try {
    const staff = await getStaff();

    if (!staff) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const { announcement, error: lookupError } =
      await getAnnouncement(id);

    if (lookupError) {
      return NextResponse.json(
        { error: "Could not load the announcement." },
        { status: 500 }
      );
    }

    if (!announcement) {
      return NextResponse.json(
        { error: "Announcement not found." },
        { status: 404 }
      );
    }

    if (!canManage(staff, announcement)) {
      return NextResponse.json(
        { error: "You are not allowed to manage this announcement." },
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
        { error: "Invalid update details." },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;
    const updates: Record<string, unknown> = {};

    const isApproval = data.action === "approve";
    const isArchive = data.action === "archive";
    const isRestore = data.action === "restore";

    if (isApproval || isArchive || isRestore) {
      if (data.action === "approve") {
        if (staff.role !== "admin" && staff.role !== "mentor") {
          return NextResponse.json(
            { error: "Only an administrator or assigned mentor can approve announcements." },
            { status: 403 }
          );
        }

        if (announcement.status !== "pending") {
          return NextResponse.json(
            { error: "Only pending announcements can be approved." },
            { status: 400 }
          );
        }

        if (
          staff.role === "mentor" &&
          (!announcement.club_slug ||
            !staff.clubSlugs?.includes(announcement.club_slug))
        ) {
          return NextResponse.json(
            { error: "You can only approve announcements for your assigned clubs." },
            { status: 403 }
          );
        }

        updates.status = "published";
        updates.approved_by = staff.userId;
        updates.published_at = new Date().toISOString();
        updates.archived_at = null;
      } else if (data.action === "archive") {
        if (staff.role !== "admin" && staff.role !== "mentor") {
          return NextResponse.json(
            { error: "Only an administrator or mentor can archive announcements." },
            { status: 403 }
          );
        }

        updates.status = "archived";
        updates.archived_at = new Date().toISOString();
      } else {
        if (staff.role !== "admin") {
          return NextResponse.json(
            { error: "Only administrators can restore archived announcements." },
            { status: 403 }
          );
        }

        if (announcement.status !== "archived") {
          return NextResponse.json(
            { error: "Only archived announcements can be restored." },
            { status: 400 }
          );
        }

        updates.status = "published";
        updates.archived_at = null;
        updates.published_at = new Date().toISOString();
      }
    } else {
      if (data.action !== undefined) {
        return NextResponse.json(
          { error: "Invalid announcement action." },
          { status: 400 }
        );
      }

      if (announcement.status === "archived") {
        return NextResponse.json(
          { error: "Restore this announcement before editing it." },
          { status: 400 }
        );
      }

      if (data.title !== undefined) {
        if (
          typeof data.title !== "string" ||
          !data.title.trim() ||
          data.title.trim().length > 150
        ) {
          return NextResponse.json(
            { error: "Enter a valid announcement title." },
            { status: 400 }
          );
        }

        updates.title = data.title.trim();
      }

      if (data.content !== undefined) {
        if (
          typeof data.content !== "string" ||
          !data.content.trim() ||
          data.content.trim().length > 10000
        ) {
          return NextResponse.json(
            { error: "Enter valid announcement content." },
            { status: 400 }
          );
        }

        updates.content = data.content.trim();
      }

      if (data.expires_at !== undefined) {
        if (
          data.expires_at !== null &&
          data.expires_at !== "" &&
          (typeof data.expires_at !== "string" ||
            !Number.isFinite(Date.parse(data.expires_at)))
        ) {
          return NextResponse.json(
            { error: "Enter a valid expiry date." },
            { status: 400 }
          );
        }

        if (data.expires_at) {
          const expiry = new Date(data.expires_at as string);

          if (expiry.getTime() <= Date.now()) {
            return NextResponse.json(
              { error: "Expiry date must be in the future." },
              { status: 400 }
            );
          }

          updates.expires_at = expiry.toISOString();
        } else {
          updates.expires_at = null;
        }
      }

      if (Object.keys(updates).length === 0) {
        return NextResponse.json(
          { error: "No valid changes were provided." },
          { status: 400 }
        );
      }
    }

    const { data: updated, error } = await supabaseAdmin
      .from("announcements")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Announcement update failed:", error.message);

      return NextResponse.json(
        { error: "Could not update the announcement." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Announcement updated successfully.",
      announcement: updated,
    });
  } catch (error) {
    console.error("Announcement PATCH failed:", error);

    return NextResponse.json(
      { error: "Unable to update the announcement." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: RouteContext
) {
  try {
    const staff = await getStaff();

    if (!staff) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    if (staff.role !== "admin") {
      return NextResponse.json(
        { error: "Only administrators can permanently delete announcements." },
        { status: 403 }
      );
    }

    const { id } = await context.params;

    const { announcement, error: lookupError } =
      await getAnnouncement(id);

    if (lookupError) {
      return NextResponse.json(
        { error: "Could not load the announcement." },
        { status: 500 }
      );
    }

    if (!announcement) {
      return NextResponse.json(
        { error: "Announcement not found." },
        { status: 404 }
      );
    }

    const { error } = await supabaseAdmin
      .from("announcements")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Announcement deletion failed:", error.message);

      return NextResponse.json(
        { error: "Could not permanently delete the announcement." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Announcement permanently deleted.",
    });
  } catch (error) {
    console.error("Announcement DELETE failed:", error);

    return NextResponse.json(
      { error: "Unable to delete the announcement." },
      { status: 500 }
    );
  }
}
