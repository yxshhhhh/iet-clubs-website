
import { NextResponse } from "next/server";
import sharp from "sharp";
import { getStaff } from "@/lib/staff-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGE_WIDTH = 1200;

const validClubSlugs = [
  "technical",
  "sports",
  "media",
  "literature",
  "cultural",
];

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function POST(
  request: Request,
  { params }: RouteContext
) {
  let uploadedPath: string | null = null;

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
        { error: "You are not allowed to upload profile photos." },
        { status: 403 }
      );
    }

    const { slug } = await params;

    if (!validClubSlugs.includes(slug)) {
      return NextResponse.json(
        { error: "Invalid club." },
        { status: 400 }
      );
    }

    if (
      staff.role === "mentor" &&
      !(staff.clubSlugs ?? []).includes(slug)
    ) {
      return NextResponse.json(
        { error: "You can only manage your assigned clubs." },
        { status: 403 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("photo");
    const person = formData.get("person");

    if (person !== "mentor" && person !== "secretary") {
      return NextResponse.json(
        { error: "Choose mentor or secretary." },
        { status: 400 }
      );
    }

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "Select an image to upload." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Image size must not exceed 5 MB." },
        { status: 400 }
      );
    }

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Only JPEG, PNG, and WebP images are allowed." },
        { status: 400 }
      );
    }

    const optimizedBuffer = await sharp(
      Buffer.from(await file.arrayBuffer())
    )
      .rotate()
      .resize({
        width: MAX_IMAGE_WIDTH,
        height: MAX_IMAGE_WIDTH,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82, effort: 4 })
      .toBuffer();

    const { data: existing, error: lookupError } =
      await supabaseAdmin
        .from("club_profiles")
        .select("mentor_photo_path, secretary_photo_path")
        .eq("club_slug", slug)
        .maybeSingle();

    if (lookupError || !existing) {
      console.error("Club profile lookup failed:", lookupError?.message);

      return NextResponse.json(
        { error: "Could not find the club profile." },
        { status: 500 }
      );
    }

    const oldPath =
      person === "mentor"
        ? existing.mentor_photo_path
        : existing.secretary_photo_path;

    uploadedPath =
      `club-profiles/${slug}/${person}-${crypto.randomUUID()}.webp`;

    const { error: uploadError } = await supabaseAdmin.storage
      .from("gallery")
      .upload(uploadedPath, optimizedBuffer, {
        contentType: "image/webp",
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      console.error("Profile photo upload failed:", uploadError.message);

      return NextResponse.json(
        { error: "Could not upload the photo." },
        { status: 500 }
      );
    }

    const photoUpdate =
      person === "mentor"
        ? { mentor_photo_path: uploadedPath, updated_by: staff.userId }
        : { secretary_photo_path: uploadedPath, updated_by: staff.userId };

    const { error: updateError } = await supabaseAdmin
      .from("club_profiles")
      .update(photoUpdate)
      .eq("club_slug", slug);

    if (updateError) {
      console.error("Profile photo update failed:", updateError.message);

      await supabaseAdmin.storage
        .from("gallery")
        .remove([uploadedPath]);

      uploadedPath = null;

      return NextResponse.json(
        { error: "Could not save the profile photo." },
        { status: 500 }
      );
    }

    if (
      oldPath &&
      oldPath.startsWith(`club-profiles/${slug}/`)
    ) {
      const { error: cleanupError } = await supabaseAdmin.storage
        .from("gallery")
        .remove([oldPath]);

      if (cleanupError) {
        console.error(
          "Old profile photo cleanup failed:",
          cleanupError.message
        );
      }
    }

    const { data: publicUrl } = supabaseAdmin.storage
      .from("gallery")
      .getPublicUrl(uploadedPath);

    return NextResponse.json({
      message: "Profile photo uploaded successfully.",
      photoPath: uploadedPath,
      photoUrl: publicUrl.publicUrl,
    });
  } catch (error) {
    console.error("Profile photo upload error:", error);

    if (uploadedPath) {
      await supabaseAdmin.storage
        .from("gallery")
        .remove([uploadedPath]);
    }

    return NextResponse.json(
      { error: "Unable to upload the profile photo." },
      { status: 500 }
    );
  }
}
