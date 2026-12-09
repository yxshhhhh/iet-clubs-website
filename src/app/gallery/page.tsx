
import Link from "next/link";
import { Suspense } from "react";
import { supabaseAdmin } from "@/lib/supabase-admin";
import GalleryGrid, { type GalleryPhoto } from "./GalleryGrid";

type GalleryImage = {
  id: string;
  event_slug: string | null;
  club_slug: string;
  caption: string;
  storage_path: string;
  created_at: string;
};

type GalleryEvent = {
  slug: string;
  title: string;
  club_slug: string;
  event_date: string;
};

async function GalleryCollections() {
  const [
    { data: images, error: imagesError },
    { data: events, error: eventsError },
  ] = await Promise.all([
    supabaseAdmin
      .from("gallery_images")
      .select(
        "id, event_slug, club_slug, caption, storage_path, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(200),

    supabaseAdmin
      .from("events")
      .select("slug, title, club_slug, event_date")
      .neq("event_status", "archived")
      .order("event_date", { ascending: false }),
  ]);

  if (imagesError) {
    console.error("Public gallery loading failed:", imagesError.message);
  }

  if (eventsError) {
    console.error("Gallery events loading failed:", eventsError.message);
  }

  const galleryImages: GalleryPhoto[] = (images ?? []).map(
    (image: GalleryImage) => {
      const { data } = supabaseAdmin.storage
        .from("gallery")
        .getPublicUrl(image.storage_path);

      return {
        id: image.id,
        caption: image.caption,
        publicUrl: data.publicUrl,
      };
    }
  );

  const eventList: GalleryEvent[] = events ?? [];

  const eventCollections = eventList
    .map((event) => {
      const eventImages = (images ?? [])
        .filter((image) => image.event_slug === event.slug)
        .map((image) => {
          const { data } = supabaseAdmin.storage
            .from("gallery")
            .getPublicUrl(image.storage_path);

          return {
            id: image.id,
            caption: image.caption,
            publicUrl: data.publicUrl,
          };
        });

      return {
        ...event,
        images: eventImages,
      };
    })
    .filter((event) => event.images.length > 0);

  return (
    <>
      <section
        id="all-moments"
        className="mt-20 scroll-mt-28 border-t border-[#E6E2D9] pt-8"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#4D91A4]">
              The complete collection
            </p>

            <h2 className="mt-3 text-3xl font-medium tracking-tight">
              All moments
            </h2>

            <p className="mt-3 text-sm text-[#62686B]">
              A collection of memories from across our campus.
            </p>
          </div>

          <p className="text-xs text-[#858B8D]">
            {galleryImages.length} photos
          </p>
        </div>

        <GalleryGrid images={galleryImages} />
      </section>

      <section
        id="event-collections"
        className="mt-24 scroll-mt-28 border-t border-[#E6E2D9] pt-8"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#4D91A4]">
          Stories by event
        </p>

        <h2 className="mt-3 text-3xl font-medium tracking-tight">
          Explore event collections
        </h2>

        <p className="mt-3 max-w-xl text-sm leading-7 text-[#62686B]">
          Revisit individual events through the photographs captured
          during each experience.
        </p>

        {eventCollections.length > 0 ? (
          <div className="mt-12 space-y-16">
            {eventCollections.map((event) => (
              <article
                key={event.slug}
                id={event.slug}
                className="scroll-mt-28"
              >
                <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#4D91A4]">
                      {event.club_slug} club
                    </p>

                    <h3 className="mt-2 text-2xl font-medium tracking-tight">
                      {event.title}
                    </h3>

                    <p className="mt-2 text-xs text-[#858B8D]">
                      {event.images.length}{" "}
                      {event.images.length === 1 ? "photo" : "photos"}
                    </p>
                  </div>

                  <Link
                    href={`/events/${event.slug}`}
                    className="text-sm font-medium text-[#4D91A4] transition hover:opacity-70"
                  >
                    View event ↗
                  </Link>
                </div>

                <GalleryGrid images={event.images} />
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-[#E6E2D9] py-16 text-center">
            <p className="text-sm text-[#62686B]">
              Event collections will appear here once photos are uploaded.
            </p>
          </div>
        )}
      </section>
    </>
  );
}

function GalleryLoading() {
  return (
    <div className="mt-20 space-y-8">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-[#E6E2D9]" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="aspect-square animate-pulse rounded-2xl bg-[#E6E2D9]"
          />
        ))}
      </div>
    </div>
  );
}

export default function GalleryPage() {
  return (
    <main className="min-h-screen px-5 pb-24 pt-32 sm:px-8 lg:px-12">
      <section className="mx-auto max-w-7xl">
        <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-[#4D91A4]">
          IET · Campus Memories
        </p>

        <h1 className="font-display text-5xl font-medium tracking-tight sm:text-7xl">
          Moments worth
          <br />
          remembering.
        </h1>

        <p className="mt-6 max-w-xl text-base leading-8 text-[#62686B] sm:text-lg">
          Every event creates a story. Explore the people, experiences,
          and memories that bring our campus community together.
        </p>

        <div className="mt-12 flex flex-wrap gap-3">
          <a
            href="#all-moments"
            className="rounded-full bg-[#111114] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#292D30]"
          >
            All moments
          </a>

          <a
            href="#event-collections"
            className="rounded-full border border-[#E6E2D9] px-5 py-3 text-sm font-medium transition hover:border-[#4D91A4]"
          >
            Event collections
          </a>
        </div>

        <Suspense fallback={<GalleryLoading />}>
          <GalleryCollections />
        </Suspense>

        <section className="mt-24 border-t border-[#E6E2D9] pt-8">
          <h2 className="text-2xl font-medium tracking-tight sm:text-3xl">
            Have memories to share?
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-7 text-[#62686B]">
            Gallery photos are uploaded and managed by authorized
            college staff.
          </p>

          <Link
            href="/clubs"
            className="mt-7 inline-flex items-center gap-3 rounded-full border border-[#E6E2D9] px-5 py-3 text-sm font-medium transition hover:border-[#4D91A4]"
          >
            Explore all clubs
            <span aria-hidden="true">↗</span>
          </Link>
        </section>
      </section>
    </main>
  );
}
