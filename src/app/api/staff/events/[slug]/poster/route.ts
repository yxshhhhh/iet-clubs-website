import { NextResponse } from "next/server";
import { getStaff } from "@/lib/staff-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

const allowedTypes = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

const MAX_FILE_SIZE = 5 * 1024 * 1024;

async function getAuthorizedEvent(slug: string) {
  const staff = await getStaff();

  if (!staff) {
    return {
      error: NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      ),
    };
  }

  if (staff.role !== "admin" && staff.role !== "mentor") {
    return {
      error: NextResponse.json(
        { error: "You are not allowed to manage event posters." },
        { status: 403 }
      ),
    };
  }

  const { data: event, error } = await supabaseAdmin
    .from("events")
    .select("slug, club_slug, event_status, poster_path")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error("Poster event lookup failed:", error.message);

    return {
      error: NextResponse.json(
        { error: "Could not load the event." },
        { status: 500 }
      ),
    };
  }

  if (!event) {
    return {
      error: NextResponse.json(
        { error: "Event not found." },
        { status: 404 }
      ),
    };
  }

  if (
    staff.role === "mentor" &&
    !(staff.clubSlugs ?? []).includes(event.club_slug)
  ) {
    return {
      error: NextResponse.json(
        { error: "You can only manage posters for your assigned clubs." },
        { status: 403 }
      ),
    };
  }

  if (event.event_status === "archived") {
    return {
      error: NextResponse.json(
        { error: "Unarchive this event before changing its poster." },
        { status: 409 }
      ),
    };
  }

  return { staff, event };
}

export async function POST(
  request: Request,
  { params }: RouteContext
) {
  let uploadedPath: string | null = null;

  try {
    const { slug } = await params;

    if (!slug || slug.length > 100) {
      return NextResponse.json(
        { error: "Invalid event slug." },
        { status: 400 }
      );
    }

    const result = await getAuthorizedEvent(slug);

    if (result.error) {
      return result.error;
    }

    const { event } = result;

    const formData = await request.formData();
    const file = formData.get("poster");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Select a poster image." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "The selected file is empty." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Poster size must not exceed 5 MB." },
        { status: 400 }
      );
    }

    if (
      !Object.prototype.hasOwnProperty.call(
        allowedTypes,
        file.type
      )
    ) {
      return NextResponse.json(
        { error: "Only JPEG, PNG, and WebP images are allowed." },
        { status: 400 }
      );
    }

    const extension =
      allowedTypes[file.type as keyof typeof allowedTypes];

    uploadedPath =
      `${event.club_slug}/${event.slug}/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabaseAdmin.storage
      .from("event-posters")
      .upload(uploadedPath, file, {
        contentType: file.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("Event poster upload failed:", uploadError.message);

      return NextResponse.json(
        { error: "Could not upload the poster." },
        { status: 500 }
      );
    }

    const { data: publicUrlData } = supabaseAdmin.storage
      .from("event-posters")
      .getPublicUrl(uploadedPath);

    const { error: updateError } = await supabaseAdmin
      .from("events")
      .update({
        poster_url: publicUrlData.publicUrl,
        poster_path: uploadedPath,
        updated_at: new Date().toISOString(),
      })
      .eq("slug", slug);

    if (updateError) {
      console.error("Event poster save failed:", updateError.message);

      await supabaseAdmin.storage
        .from("event-posters")
        .remove([uploadedPath]);

      uploadedPath = null;

      return NextResponse.json(
        { error: "Could not save the poster to this event." },
        { status: 500 }
      );
    }

    if (event.poster_path) {
      const { error: removeError } = await supabaseAdmin.storage
        .from("event-posters")
        .remove([event.poster_path]);

      if (removeError) {
        console.error(
          "Previous event poster cleanup failed:",
          removeError.message
        );
      }
    }

    return NextResponse.json({
      message: "Event poster uploaded successfully.",
      poster_url: publicUrlData.publicUrl,
      poster_path: uploadedPath,
    });
  } catch (error) {
    console.error("Event poster upload error:", error);

    if (uploadedPath) {
      await supabaseAdmin.storage
        .from("event-posters")
        .remove([uploadedPath]);
    }

    return NextResponse.json(
      { error: "Unable to upload the event poster." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: RouteContext
) {
  try {
    const { slug } = await params;

    if (!slug || slug.length > 100) {
      return NextResponse.json(
        { error: "Invalid event slug." },
        { status: 400 }
      );
    }

    const result = await getAuthorizedEvent(slug);

    if (result.error) {
      return result.error;
    }

    const { event } = result;

    if (!event.poster_path) {
      return NextResponse.json(
        { error: "This event does not have a poster." },
        { status: 404 }
      );
    }

    const oldPath = event.poster_path;

    const { error: updateError } = await supabaseAdmin
      .from("events")
      .update({
        poster_url: null,
        poster_path: null,
        updated_at: new Date().toISOString(),
      })
      .eq("slug", slug);

    if (updateError) {
      console.error("Event poster removal failed:", updateError.message);

      return NextResponse.json(
        { error: "Could not remove the poster from this event." },
        { status: 500 }
      );
    }

    const { error: storageError } = await supabaseAdmin.storage
      .from("event-posters")
      .remove([oldPath]);

    if (storageError) {
      console.error(
        "Event poster storage cleanup failed:",
        storageError.message
      );
    }

    return NextResponse.json({
      message: "Event poster removed successfully.",
    });
  } catch (error) {
    console.error("Event poster removal error:", error);

    return NextResponse.json(
      { error: "Unable to remove the event poster." },
      { status: 500 }
    );
  }
}
