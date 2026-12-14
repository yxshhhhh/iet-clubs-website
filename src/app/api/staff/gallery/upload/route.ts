
import { NextResponse } from "next/server";
import sharp from "sharp";
import { getStaff } from "@/lib/staff-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

const allowedTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

const validClubSlugs = [
  "technical",
  "sports",
  "media",
  "literature",
  "cultural",
];

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_FILES = 10;
const MAX_IMAGE_WIDTH = 1920;
const WEBP_QUALITY = 82;

export async function POST(request: Request) {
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
        { error: "You are not allowed to upload gallery images." },
        { status: 403 }
      );
    }

    const formData = await request.formData();

    const files = formData.getAll("images");
    const eventSlug = formData.get("event_slug");
    const clubSlug = formData.get("club_slug");
    const rawCaption = formData.get("caption");

    if (
      files.length === 0 ||
      files.some((file) => !(file instanceof File))
    ) {
      return NextResponse.json(
        { error: "Select at least one image." },
        { status: 400 }
      );
    }

    if (files.length > MAX_FILES) {
      return NextResponse.json(
        {
          error: `You can upload a maximum of ${MAX_FILES} photos at once.`,
        },
        { status: 400 }
      );
    }

    const isEventGallery =
      typeof eventSlug === "string" && !!eventSlug.trim();

    const isClubGallery =
      typeof clubSlug === "string" && !!clubSlug.trim();

    if (isEventGallery === isClubGallery) {
      return NextResponse.json(
        { error: "Choose exactly one event or club gallery." },
        { status: 400 }
      );
    }

    if (
      eventSlug !== null &&
      (typeof eventSlug !== "string" ||
        !eventSlug.trim() ||
        eventSlug.length > 100)
    ) {
      return NextResponse.json(
        { error: "Invalid event." },
        { status: 400 }
      );
    }

    if (
      clubSlug !== null &&
      (typeof clubSlug !== "string" ||
        !validClubSlugs.includes(clubSlug))
    ) {
      return NextResponse.json(
        { error: "Invalid club." },
        { status: 400 }
      );
    }

    if (
      typeof rawCaption !== "string" ||
      rawCaption.length > 200
    ) {
      return NextResponse.json(
        { error: "Caption must be 200 characters or fewer." },
        { status: 400 }
      );
    }

    let targetClubSlug: string;
    let targetEventSlug: string | null = null;

    if (isEventGallery) {
      const { data: event, error: eventError } =
        await supabaseAdmin
          .from("events")
          .select("slug, club_slug")
          .eq("slug", eventSlug as string)
          .maybeSingle();

      if (eventError) {
        console.error(
          "Gallery event lookup failed:",
          eventError.message
        );

        return NextResponse.json(
          { error: "Could not verify the selected event." },
          { status: 500 }
        );
      }

      if (!event) {
        return NextResponse.json(
          { error: "The selected event does not exist." },
          { status: 404 }
        );
      }

      targetClubSlug = event.club_slug;
      targetEventSlug = event.slug;
    } else {
      targetClubSlug = clubSlug as string;
    }

    if (
      staff.role === "mentor" &&
      !(staff.clubSlugs ?? []).includes(targetClubSlug)
    ) {
      return NextResponse.json(
        {
          error: "You can only upload photos for your assigned clubs.",
        },
        { status: 403 }
      );
    }

    const uploaded = [];
    const failed = [];

    for (const file of files as File[]) {
      if (file.size === 0) {
        failed.push({
          name: file.name,
          error: "This file is empty.",
        });
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        failed.push({
          name: file.name,
          error: "Image size must not exceed 5 MB.",
        });
        continue;
      }

      if (
        !allowedTypes.includes(
          file.type as (typeof allowedTypes)[number]
        )
      ) {
        failed.push({
          name: file.name,
          error: "Only JPEG, PNG, and WebP images are allowed.",
        });
        continue;
      }

      let optimizedBuffer: Buffer;

      try {
        optimizedBuffer = await sharp(
          Buffer.from(await file.arrayBuffer())
        )
          .rotate()
          .resize({
            width: MAX_IMAGE_WIDTH,
            height: MAX_IMAGE_WIDTH,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({
            quality: WEBP_QUALITY,
            effort: 4,
          })
          .toBuffer();
      } catch (imageError) {
        console.error(
          "Gallery image processing failed:",
          imageError
        );

        failed.push({
          name: file.name,
          error: "This image could not be processed. Try another image.",
        });
        continue;
      }

      const storagePath =
        `${targetClubSlug}/${crypto.randomUUID()}.webp`;

      const { error: uploadError } = await supabaseAdmin.storage
        .from("gallery")
        .upload(storagePath, optimizedBuffer, {
          contentType: "image/webp",
          cacheControl: "31536000",
          upsert: false,
        });

      if (uploadError) {
        console.error("Gallery upload failed:", uploadError.message);

        failed.push({
          name: file.name,
          error: "Could not upload this image.",
        });
        continue;
      }

      const { data: image, error: databaseError } =
        await supabaseAdmin
          .from("gallery_images")
          .insert({
            club_slug: targetClubSlug,
            event_slug: targetEventSlug,
            storage_path: storagePath,
            caption: rawCaption.trim(),
            uploaded_by: staff.userId,
          })
          .select(
            "id, club_slug, event_slug, storage_path, caption, created_at"
          )
          .single();

      if (databaseError) {
        console.error(
          "Gallery database insert failed:",
          databaseError.message
        );

        await supabaseAdmin.storage
          .from("gallery")
          .remove([storagePath]);

        failed.push({
          name: file.name,
          error: "Could not save this image's record.",
        });
        continue;
      }

      const { data: publicUrlData } = supabaseAdmin.storage
        .from("gallery")
        .getPublicUrl(storagePath);

      uploaded.push({
        ...image,
        publicUrl: publicUrlData.publicUrl,
        fileName: file.name,
      });
    }

    return NextResponse.json(
      {
        message: `${uploaded.length} photo(s) uploaded successfully.`,
        uploaded,
        failed,
      },
      {
        status: uploaded.length > 0 ? 200 : 400,
      }
    );
  } catch (error) {
    console.error("Gallery upload error:", error);

    return NextResponse.json(
      { error: "Unable to upload gallery images." },
      { status: 500 }
    );
  }
}
