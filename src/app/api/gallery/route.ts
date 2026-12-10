
import { connection, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function GET(request: Request) {
  await connection();
  try {
    const { searchParams } = new URL(request.url);
    const eventSlug = searchParams.get("event");

    if (eventSlug !== null && (!eventSlug.trim() || eventSlug.length > 100)) {
      return NextResponse.json(
        { error: "Invalid event." },
        { status: 400 }
      );
    }

    let query = supabaseAdmin
      .from("gallery_images")
      .select(
        "id, club_slug, event_slug, storage_path, caption, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(200);

    if (eventSlug) {
      query = query.eq("event_slug", eventSlug);
    }

    const { data: images, error } = await query;

    if (error) {
      console.error("Gallery fetch failed:", error.message);

      return NextResponse.json(
        { error: "Could not load gallery images." },
        { status: 500 }
      );
    }

    const result = (images ?? []).map((image) => {
      const { data } = supabaseAdmin.storage
        .from("gallery")
        .getPublicUrl(image.storage_path);

      return {
        ...image,
        publicUrl: data.publicUrl,
      };
    });

    return NextResponse.json({ images: result });
  } catch (error) {
    console.error("Gallery API error:", error);

    return NextResponse.json(
      { error: "Unable to load gallery." },
      { status: 500 }
    );
  }
}
