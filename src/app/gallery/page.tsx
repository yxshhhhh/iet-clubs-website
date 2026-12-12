
import { Suspense } from "react";
import { supabaseAdmin } from "@/lib/supabase-admin";
import GalleryGrid, { type GalleryPhoto } from "./GalleryGrid";
import GalleryStarfield from "./GalleryStarfield";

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
      .select("id, event_slug, club_slug, caption, storage_path, created_at")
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

  const getPhoto = (image: GalleryImage): GalleryPhoto => {
    const { data } = supabaseAdmin.storage
      .from("gallery")
      .getPublicUrl(image.storage_path);

    return {
      id: image.id,
      caption: image.caption,
      publicUrl: data.publicUrl,
    };
  };

  const allImages = (images ?? []) as GalleryImage[];
  const eventList = (events ?? []) as GalleryEvent[];

  const eventCollections = eventList
    .map((event) => ({
      ...event,
      images: allImages
        .filter((image) => image.event_slug === event.slug)
        .map(getPhoto),
    }))
    .filter((event) => event.images.length > 0);

  const knownEventSlugs = new Set(eventList.map((event) => event.slug));

  const campusImages = allImages
    .filter(
      (image) =>
        !image.event_slug || !knownEventSlugs.has(image.event_slug)
    )
    .map(getPhoto);

  return (
    <div className="space-y-14 sm:space-y-16">
      {eventCollections.map((event, index) => (
        <section
          key={event.slug}
          id={event.slug}
          className="scroll-mt-28"
        >
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4 sm:mb-6">
            <div>
              <p className="mb-2 text-[10px] uppercase tracking-[0.25em] text-[#80D8FF]">
                {event.club_slug} / {String(index + 1).padStart(2, "0")}
              </p>

              {event.title?.trim() && (
                <h2 className="font-display text-3xl tracking-tight sm:text-5xl">
                  {event.title}
                </h2>
              )}
            </div>

            <p className="text-xs text-white/40">
              {event.images.length} photos
            </p>
          </div>

          <GalleryGrid images={event.images} />
        </section>
      ))}

      {campusImages.length > 0 && (
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4 sm:mb-6">
            <div>
              <p className="mb-2 text-[10px] uppercase tracking-[0.25em] text-[#C5A3FF]">
                IET / Campus collection
              </p>

              <h2 className="font-display text-3xl tracking-tight sm:text-5xl">
                Campus moments
              </h2>
            </div>

            <p className="text-xs text-white/40">
              {campusImages.length} photos
            </p>
          </div>

          <GalleryGrid images={campusImages} />
        </section>
      )}

      {eventCollections.length === 0 && campusImages.length === 0 && (
        <div className="py-28 text-center">
          <p className="font-display text-3xl text-white/80">
            No photographs yet.
          </p>
          <p className="mt-3 text-sm text-white/40">
            Photos will appear here when they are uploaded.
          </p>
        </div>
      )}
    </div>
  );
}

function GalleryLoading() {
  return (
    <div className="mt-12 space-y-8">
      {Array.from({ length: 2 }).map((_, sectionIndex) => (
        <div key={sectionIndex}>
          <div className="mb-5 h-10 w-64 animate-pulse rounded-lg bg-white/10" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="aspect-[4/3] animate-pulse rounded-xl bg-white/[0.05]"
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function GalleryPage() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#050811] px-5 pb-28 pt-32 text-white sm:px-8 lg:px-12">
      <GalleryStarfield />

      <div className="pointer-events-none absolute left-1/2 top-20 z-0 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-[#80D8FF]/[0.07] blur-[150px]" />

      <div className="relative z-10 mx-auto max-w-[1450px]">
        <section className="mb-12 flex min-h-[260px] flex-col justify-end border-b border-white/10 pb-9 sm:mb-14 sm:min-h-[300px] sm:pb-12">
          <p className="mb-7 flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-[#80D8FF]">
            <span className="h-px w-8 bg-[#80D8FF]" />
            IET / Gallery
          </p>

          <h1 className="font-display text-[clamp(3.8rem,9vw,8.5rem)] font-medium leading-[0.88] tracking-[-0.075em]">
            Life in
            <br />
            <span className="bg-gradient-to-r from-[#80D8FF] via-[#C5A3FF] to-[#80D8FF] bg-clip-text text-transparent">
              frames.
            </span>
          </h1>
        </section>

        <Suspense fallback={<GalleryLoading />}>
          <GalleryCollections />
        </Suspense>
      </div>
    </main>
  );
}
