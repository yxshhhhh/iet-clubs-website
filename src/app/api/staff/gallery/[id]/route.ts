
import { NextResponse } from "next/server";
import { getStaff } from "@/lib/staff-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

type RouteContext = {
  params: Promise<{ id: string }>;
};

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
        { error: "You are not allowed to delete gallery images." },
        { status: 403 }
      );
    }

    const { id } = await params;

    const { data: image, error: lookupError } = await supabaseAdmin
      .from("gallery_images")
      .select("id, club_slug, storage_path")
      .eq("id", id)
      .maybeSingle();

    if (lookupError) {
      console.error("Gallery image lookup failed:", lookupError.message);

      return NextResponse.json(
        { error: "Could not find the gallery image." },
        { status: 500 }
      );
    }

    if (!image) {
      return NextResponse.json(
        { error: "Gallery image not found." },
        { status: 404 }
      );
    }

    if (
      staff.role === "mentor" &&
      !(staff.clubSlugs ?? []).includes(image.club_slug)
    ) {
      return NextResponse.json(
        { error: "You can only delete images from your assigned clubs." },
        { status: 403 }
      );
    }

    const { error: storageError } = await supabaseAdmin.storage
      .from("gallery")
      .remove([image.storage_path]);

    if (storageError) {
      console.error("Gallery storage deletion failed:", storageError.message);

      return NextResponse.json(
        { error: "Could not delete the image file." },
        { status: 500 }
      );
    }

    const { error: databaseError } = await supabaseAdmin
      .from("gallery_images")
      .delete()
      .eq("id", id);

    if (databaseError) {
      console.error("Gallery record deletion failed:", databaseError.message);

      return NextResponse.json(
        {
          error: "The image file was deleted, but its database record could not be removed.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Gallery image deleted successfully.",
    });
  } catch (error) {
    console.error("Gallery deletion error:", error);

    return NextResponse.json(
      { error: "Unable to delete gallery image." },
      { status: 500 }
    );
  }
}

