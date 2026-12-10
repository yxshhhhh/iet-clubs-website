
import { connection, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

const validCategories = [
  "event",
  "club",
  "college",
  "important",
] as const;

export async function GET(request: Request) {
    await connection();
  try {
    const { searchParams } = new URL(request.url);

    const category = searchParams.get("category");
    const clubSlug = searchParams.get("club");
    const limitParam = Number(searchParams.get("limit") ?? "50");

    const limit = Number.isInteger(limitParam)
      ? Math.min(Math.max(limitParam, 1), 100)
      : 50;

    if (
      category &&
      !validCategories.includes(
        category as (typeof validCategories)[number]
      )
    ) {
      return NextResponse.json(
        { error: "Invalid announcement category." },
        { status: 400 }
      );
    }

    const validClubs = [
      "technical",
      "sports",
      "media",
      "literature",
      "cultural",
    ];

    if (clubSlug && !validClubs.includes(clubSlug)) {
      return NextResponse.json(
        { error: "Invalid club." },
        { status: 400 }
      );
    }

    let query = supabaseAdmin
      .from("announcements")
      .select(
        "id, title, content, category, club_slug, event_slug, expires_at, published_at, created_at"
      )
      .eq("status", "published")
      .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
      .order("published_at", { ascending: false })
      .limit(limit);

    if (category) {
      query = query.eq("category", category);
    }

    if (clubSlug) {
      query = query.eq("club_slug", clubSlug);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Public announcements query failed:", error.message);

      return NextResponse.json(
        { error: "Could not load announcements." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        announcements: data ?? [],
        count: data?.length ?? 0,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
        },
      }
    );
  } catch (error) {
    console.error("Public announcements GET failed:", error);

    return NextResponse.json(
      { error: "Unable to load announcements." },
      { status: 500 }
    );
  }
}
