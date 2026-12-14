
import { supabaseAdmin } from "@/lib/supabase-admin";
import type {
  ClubEvent,
  ClubProfile,
  ClubGalleryImage,
} from "@/lib/clubs";

type ClubPageData = {
  profile: ClubProfile | null;
  upcomingEvents: ClubEvent[];
  pastEvents: ClubEvent[];
  galleryImages: ClubGalleryImage[];
};

export async function getClubPageData(
  clubSlug: string
): Promise<ClubPageData> {
  const [eventsResult, profileResult, galleryResult] =
    await Promise.all([
      supabaseAdmin
        .from("events")
        .select(
          "slug, title, category, description, event_date, event_time, location, event_status, poster_url"
        )
        .eq("club_slug", clubSlug)
        .in("event_status", ["upcoming", "completed"])
        .order("event_date", {
          ascending: true,
          nullsFirst: false,
        }),

      supabaseAdmin
        .from("club_profiles")
        .select(
          "about, mission, activities, mentor_name, mentor_designation, mentor_bio, mentor_photo_path, secretary_name, secretary_designation, secretary_bio, secretary_photo_path"
        )
        .eq("club_slug", clubSlug)
        .maybeSingle(),

      supabaseAdmin
        .from("gallery_images")
        .select("id, storage_path, caption, created_at")
        .eq("club_slug", clubSlug)
        .is("event_slug", null)
        .order("created_at", { ascending: false }),
    ]);

  if (eventsResult.error) {
    console.error(
      `Events query failed for ${clubSlug}:`,
      eventsResult.error.message
    );
  }

  if (profileResult.error) {
    console.error(
      `Profile query failed for ${clubSlug}:`,
      profileResult.error.message
    );
  }

  if (galleryResult.error) {
    console.error(
      `Gallery query failed for ${clubSlug}:`,
      galleryResult.error.message
    );
  }

  const events = (eventsResult.data ?? []) as ClubEvent[];

  return {
    profile: profileResult.data as ClubProfile | null,

    upcomingEvents: events.filter(
      (event) => event.event_status === "upcoming"
    ),

    pastEvents: events
      .filter((event) => event.event_status === "completed")
      .reverse(),

    galleryImages: (galleryResult.data ?? []) as ClubGalleryImage[],
  };
}
