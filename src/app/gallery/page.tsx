import { Suspense } from "react";
import { supabaseAdmin } from "@/lib/supabase-admin";
import GalleryGrid, { type GalleryPhoto } from "./GalleryGrid";
import { CollectionHeader, CollectionNav, GalleryHeader } from "./GalleryChrome";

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

// One colour per club, shared with the other pages
const accents: Record<string, string> = {
  technical: "#80D8FF",
  technology: "#80D8FF",
  sports: "#FFB86B",
  media: "#FF8EAA",
  literature: "#C5A3FF",
  cultural: "#8DE4B0",
};

const getAccent = (club?: string | null) =>
  accents[(club ?? "").toLowerCase().trim()] ?? "#80D8FF";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDate(value?: string | null) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? "");
  if (!m) return undefined;
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}`;
}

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

  const navItems = [
    ...eventCollections.map((event) => ({
      id: event.slug,
      label: event.title?.trim() || event.club_slug,
      count: event.images.length,
      accent: getAccent(event.club_slug),
    })),
    ...(campusImages.length > 0
      ? [{ id: "campus-moments", label: "Campus moments", count: campusImages.length, accent: "#C5A3FF" }]
      : []),
  ];

  return (
    <>
      <CollectionNav items={navItems} total={allImages.length} />

      <div style={{ display: "flex", flexDirection: "column", gap: "5.5rem" }}>
        {eventCollections.map((event, index) => (
          <section
            key={event.slug}
            id={event.slug}
            className="scroll-mt-40"
          >
            <CollectionHeader
              index={index + 1}
              eyebrow={event.club_slug}
              title={event.title ?? ""}
              dateLabel={formatDate(event.event_date)}
              count={event.images.length}
              accent={getAccent(event.club_slug)}
            />

            <GalleryGrid images={event.images} accent={getAccent(event.club_slug)} />
          </section>
        ))}

        {campusImages.length > 0 && (
          <section id="campus-moments" className="scroll-mt-40">
            <CollectionHeader
              index={eventCollections.length + 1}
              eyebrow="IET / Campus collection"
              title="Campus moments"
              count={campusImages.length}
              accent="#C5A3FF"
            />

            <GalleryGrid images={campusImages} accent="#C5A3FF" />
          </section>
        )}

        {eventCollections.length === 0 && campusImages.length === 0 && (
          <div className="py-28 text-center">
            <p className="font-display text-3xl text-white/80">
              No photographs yet.
            </p>
            <p className="mt-3 text-sm text-white/65">
              Photos will appear here when they are uploaded.
            </p>
          </div>
        )}
      </div>
    </>
  );
}

function GalleryLoading() {
  return (
    <div className="mt-12 space-y-8">
      {Array.from({ length: 2 }).map((_, sectionIndex) => (
        <div key={sectionIndex}>
          <div className="mb-5 h-10 w-64 animate-pulse rounded-lg bg-white/10" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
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
    <main className="relative isolate min-h-screen overflow-x-clip bg-transparent px-5 pb-28 pt-24 text-white sm:px-8 lg:px-12">
      <div className="pointer-events-none absolute left-1/2 top-20 z-0 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-[#80D8FF]/[0.07] blur-[150px]" />

      <div className="relative z-10 mx-auto max-w-[1450px]">
        <GalleryHeader />

        <Suspense fallback={<GalleryLoading />}>
          <GalleryCollections />
        </Suspense>
      </div>
    </main>
  );
}
