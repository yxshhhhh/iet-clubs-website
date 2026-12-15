"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type Dispatch,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type SetStateAction,
  type TouchEvent as ReactTouchEvent,
} from "react";
import type { ClubExperienceProps } from "@/lib/clubs";

/* -------------------------------------------------------------------------- */
/*  Helpers & constants                                                       */
/* -------------------------------------------------------------------------- */

type Vars = CSSProperties & { [key: `--${string}`]: string | number };

type GalleryPhoto = ClubExperienceProps["galleryImages"][number] & {
  url: string;
};

/** Club theme: violet / lilac / fuchsia (also defined as CSS vars in MEDIA_CSS) */
const PREVIEW_COUNT = 6;

const ROLES = [
  "storytellers",
  "photographers",
  "filmmakers",
  "editors",
  "designers",
  "podcasters",
];

const TAPE_ROTATIONS = [-1.6, 1.2, -0.8, 1.8, -1.2, 0.9];

function getPhotoUrl(path: string | null) {
  if (!path) return null;

  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!baseUrl) return null;

  return `${baseUrl.replace(/\/$/, "")}/storage/v1/object/public/gallery/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

/**
 * Works out whether your site is currently in dark mode, whatever mechanism
 * it uses (class, data-theme, or the OS setting), and keeps it in sync.
 */
function useThemeMode() {
  const [mode, setMode] = useState<"light" | "dark" | null>(null);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    const detect = (): "light" | "dark" => {
      const root = document.documentElement;
      const attr = (
        root.getAttribute("data-theme") ||
        root.getAttribute("data-mode") ||
        ""
      ).toLowerCase();
      const cls = ` ${root.className} `;

      if (attr === "dark" || cls.includes(" dark ")) return "dark";
      if (attr === "light" || cls.includes(" light ")) return "light";

      if (!ctx) {
        return window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
      }

      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = "#000";
      ctx.fillStyle = getComputedStyle(document.body).color;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.5
        ? "dark"
        : "light";
    };

    const update = () => setMode(detect());
    update();

    const observer = new MutationObserver(update);
    const options = {
      attributes: true,
      attributeFilter: ["class", "data-theme", "data-mode", "style"],
    };
    observer.observe(document.documentElement, options);
    observer.observe(document.body, options);

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", update);

    return () => {
      observer.disconnect();
      media.removeEventListener("change", update);
    };
  }, []);

  return mode;
}

/* -------------------------------------------------------------------------- */
/*  Main component                                                            */
/* -------------------------------------------------------------------------- */

export default function MediaClubExperience({
  club,
  profile,
  upcomingEvents,
  pastEvents,
  galleryImages,
}: ClubExperienceProps) {
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [take, setTake] = useState(1);
  const [mounted, setMounted] = useState(false);

  const mode = useThemeMode();
  const rootRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);

  const photos: GalleryPhoto[] = galleryImages
    .map((image) => ({
      ...image,
      url: getPhotoUrl(image.storage_path),
    }))
    .filter(
      (image): image is typeof image & { url: string } =>
        image.url !== null
    );

  const visiblePhotos = expanded ? photos : photos.slice(0, PREVIEW_COUNT);
  const extraPhotos = photos.slice(PREVIEW_COUNT);

  const closeViewer = () => setActivePhotoIndex(null);

  useEffect(() => setMounted(true), []);

  /* Scroll progress + parallax variable (no re-renders) */
  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const el = rootRef.current;
      if (!el) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      el.style.setProperty("--sp", String(y));
      el.style.setProperty("--p", max > 0 ? String(Math.min(1, y / max)) : "0");
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const onHeroMove = (event: ReactPointerEvent<HTMLElement>) => {
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    el.style.setProperty("--sx", `${x}px`);
    el.style.setProperty("--sy", `${y}px`);
    el.style.setProperty("--mx", String(x / rect.width));
    el.style.setProperty("--my", String(y / rect.height));
  };

  const scrollToGallery = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document
      .getElementById("mc-gallery")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const collapseGallery = () => {
    setExpanded(false);
    document
      .getElementById("mc-gallery")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const hasAbout =
    profile?.about || profile?.mission || profile?.activities;

  const hasSide = Boolean(profile?.mission || profile?.activities);

  const hasMentor =
    profile?.mentor_name ||
    profile?.mentor_designation ||
    profile?.mentor_bio ||
    profile?.mentor_photo_path;

  const hasSecretary =
    profile?.secretary_name ||
    profile?.secretary_designation ||
    profile?.secretary_bio ||
    profile?.secretary_photo_path;

  const mentorPhoto = getPhotoUrl(profile?.mentor_photo_path ?? null);
  const secretaryPhoto = getPhotoUrl(
    profile?.secretary_photo_path ?? null
  );

  const stats = [
    { label: "Premieres ahead", value: upcomingEvents.length },
    { label: "Productions wrapped", value: pastEvents.length },
    { label: "Frames captured", value: photos.length },
  ];

  return (
    <main
      ref={rootRef}
      data-mc-theme={mode ?? undefined}
      className="mc-root relative isolate min-h-screen overflow-x-clip"
    >
      <style dangerouslySetInnerHTML={{ __html: MEDIA_CSS }} />

      {/* Scroll progress: a film playhead across the top */}
      <div aria-hidden="true" className="mc-progress" />

      <PageBackdrop />

      <div className="relative z-10">
        {/* ------------------------------ Hero ------------------------------ */}
        <section
          ref={heroRef}
          onPointerMove={onHeroMove}
          className="mc-hero relative overflow-hidden px-6 pb-20 pt-28 sm:px-10 sm:pb-28 sm:pt-36 lg:px-16"
        >
          <HeroBackdrop />

          {take > 1 && (
            <div key={take} aria-hidden="true" className="mc-flash" />
          )}

          <div className="relative z-10 mx-auto max-w-7xl">
            <Link href="/clubs" className="mc-btn mc-btn-glass mc-btn-sm group">
              <span className="transition group-hover:-translate-x-1">←</span>
              All clubs
            </Link>

            <div className="mt-12 grid items-center gap-14 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-white/60">
                  <span className="mc-rec-dot" aria-hidden="true" />
                  IET · Club {club.number}
                </p>

                <div className="mt-6 flex items-start gap-5">
                  <h1
                    aria-label={club.name}
                    className="flex-1 text-5xl font-semibold tracking-tight text-white sm:text-7xl"
                  >
                    <AnimatedTitle text={club.name} />
                  </h1>

                  <span
                    aria-hidden="true"
                    className="mc-symbol flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/10 text-3xl text-[var(--f)] backdrop-blur sm:h-20 sm:w-20 sm:text-4xl"
                  >
                    {club.symbol}
                  </span>
                </div>

                <p className="mt-6 text-xl font-medium text-[var(--f)]">
                  {club.tagline}
                </p>

                <p className="mt-3 flex items-center gap-2 text-sm text-white/70">
                  We are
                  <RoleSwap />
                </p>

                <p className="mt-6 max-w-2xl leading-8 text-white/75">
                  {club.description}
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <MagneticLink
                    href={`/join/apply?club=${club.slug}`}
                    className="mc-btn mc-btn-primary"
                  >
                    Join this club →
                  </MagneticLink>

                  <a
                    href="#mc-gallery"
                    onClick={scrollToGallery}
                    className="mc-btn mc-btn-glass"
                  >
                    <Icon name="play" className="h-5 w-5" />
                    Watch the reel
                  </a>
                </div>
              </div>

              <ClapperBoard
                name={club.name}
                number={club.number}
                symbol={club.symbol}
                take={take}
                onClap={() => setTake((value) => value + 1)}
              />
            </div>

            <div className="mt-16 grid grid-cols-3 gap-3 sm:gap-5">
              {stats.map((stat) => (
                <Tilt key={stat.label} max={10} className="rounded-2xl">
                  <div className="mc-glass rounded-2xl p-4 sm:p-6">
                    <p className="mc-stat-num text-3xl font-semibold sm:text-5xl">
                      <CountUp to={stat.value} />
                    </p>
                    <p className="mt-1 text-[11px] leading-4 text-white/65 sm:text-sm">
                      {stat.label}
                    </p>
                  </div>
                </Tilt>
              ))}
            </div>
          </div>
        </section>

        {/* Crossing tape banners */}
        <Banners />

        {/* ----------------------------- About ------------------------------ */}
        {hasAbout && (
          <section className="mx-auto max-w-7xl px-6 py-16 sm:px-10 lg:px-16">
            <SectionHeading number="01" kicker="The story" title="About the club" />

            <div
              className={`mt-10 grid gap-6 ${
                hasSide && profile?.about ? "lg:grid-cols-5" : ""
              }`}
            >
              {profile?.about && (
                <Reveal className={hasSide ? "lg:col-span-3" : "max-w-3xl"}>
                  <Tilt max={4} className="h-full rounded-2xl">
                    <div className="mc-card relative h-full overflow-hidden rounded-2xl p-7 sm:p-9">
                      <p className="mb-5 flex items-center gap-2 font-mono text-xs text-[var(--ac)]">
                        <Icon name="film" className="h-4 w-4" />
                        INT. {club.name.toUpperCase()} – DAY
                      </p>
                      <p className="mc-dropcap whitespace-pre-line leading-8 text-[var(--mc-muted)]">
                        {profile.about}
                      </p>
                    </div>
                  </Tilt>
                </Reveal>
              )}

              {hasSide && (
                <div
                  className={`space-y-6 ${
                    profile?.about ? "lg:col-span-2" : "max-w-3xl"
                  }`}
                >
                  {profile?.mission && (
                    <Reveal delay={100}>
                      <Tilt max={7} className="rounded-2xl">
                        <div className="mc-card rounded-2xl p-6 sm:p-7">
                          <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold text-[var(--ac)]">
                            <Icon name="lens" className="h-5 w-5" />
                            Our mission
                          </h3>
                          <p className="whitespace-pre-line leading-8 text-[var(--mc-muted)]">
                            {profile.mission}
                          </p>
                        </div>
                      </Tilt>
                    </Reveal>
                  )}

                  {profile?.activities && (
                    <Reveal delay={200}>
                      <Tilt max={7} className="rounded-2xl">
                        <div className="mc-card rounded-2xl p-6 sm:p-7">
                          <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold text-[var(--ac)]">
                            <Icon name="camera" className="h-5 w-5" />
                            What we do
                          </h3>
                          <p className="whitespace-pre-line leading-8 text-[var(--mc-muted)]">
                            {profile.activities}
                          </p>
                        </div>
                      </Tilt>
                    </Reveal>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ------------------------- Mentor & secretary --------------------- */}
        {(hasMentor || hasSecretary) && (
          <section className="mc-surface px-6 py-16 sm:px-10 lg:px-16">
            <div className="mx-auto max-w-7xl">
              <SectionHeading
                number="02"
                kicker="The crew"
                title="The people behind the club"
              />

              <div className="mt-10 grid gap-6 sm:grid-cols-2">
                {hasMentor && (
                  <Reveal>
                    <PersonProfile
                      role="Faculty Mentor"
                      icon="lens"
                      name={profile?.mentor_name ?? null}
                      designation={profile?.mentor_designation ?? null}
                      bio={profile?.mentor_bio ?? null}
                      photoUrl={mentorPhoto}
                    />
                  </Reveal>
                )}

                {hasSecretary && (
                  <Reveal delay={120}>
                    <PersonProfile
                      role="Club Secretary"
                      icon="mic"
                      name={profile?.secretary_name ?? null}
                      designation={profile?.secretary_designation ?? null}
                      bio={profile?.secretary_bio ?? null}
                      photoUrl={secretaryPhoto}
                    />
                  </Reveal>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ------------------------------ Events ---------------------------- */}
        <section className="mx-auto max-w-7xl px-6 py-16 sm:px-10 lg:px-16">
          <SectionHeading number="03" kicker="The premieres" title="Club events" />

          <div className="mt-12">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-[var(--ac)]">
                  What's next
                </p>
                <h3 className="mt-2 text-2xl font-semibold">
                  Upcoming events
                </h3>
              </div>

              <span className="mc-pill-count">
                {upcomingEvents.length} events
              </span>
            </div>

            {upcomingEvents.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2">
                {upcomingEvents.map((event, index) => (
                  <Reveal key={event.slug} delay={(index % 2) * 120}>
                    <EventCard event={event} />
                  </Reveal>
                ))}
              </div>
            ) : (
              <EventEmptyState message="No upcoming events have been announced yet." />
            )}
          </div>

          <div className="mt-16">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-[var(--mc-muted)]">
                  From the archives
                </p>
                <h3 className="mt-2 text-2xl font-semibold">Past events</h3>
              </div>

              <span className="mc-pill-count">{pastEvents.length} events</span>
            </div>

            {pastEvents.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2">
                {pastEvents.map((event, index) => (
                  <Reveal key={event.slug} delay={(index % 2) * 120}>
                    <EventCard event={event} />
                  </Reveal>
                ))}
              </div>
            ) : (
              <EventEmptyState message="Past club events will appear here once they are completed." />
            )}
          </div>
        </section>

        {/* ----------------------------- Gallery ---------------------------- */}
        <section
          id="mc-gallery"
          className="mc-surface scroll-mt-4 px-6 py-16 sm:px-10 lg:px-16"
        >
          <div className="mx-auto max-w-7xl">
            <SectionHeading number="04" kicker="The frames" title="Stories in focus" />

            <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
              <p className="max-w-xl text-sm leading-7 text-[var(--mc-muted)]">
                A collection of frames, creative work, and stories from the{" "}
                {club.name}.
              </p>

              <span className="mc-pill-count">{photos.length} photos</span>
            </div>

            {photos.length > 0 ? (
              <>
                <div className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
                  {visiblePhotos.map((image, index) => (
                    <PhotoCard
                      key={image.id}
                      image={image}
                      index={index}
                      clubName={club.name}
                      onOpen={() => setActivePhotoIndex(index)}
                      dealDelay={
                        index >= PREVIEW_COUNT
                          ? ((index - PREVIEW_COUNT) % 6) * 80
                          : null
                      }
                    />
                  ))}
                </div>

                {extraPhotos.length > 0 && !expanded && (
                  <div className="mt-16 flex flex-col items-center">
                    <PhotoStack
                      photos={extraPhotos}
                      onExpand={() => setExpanded(true)}
                    />
                  </div>
                )}

                {extraPhotos.length > 0 && expanded && (
                  <div className="mt-12 flex justify-center">
                    <button
                      type="button"
                      onClick={collapseGallery}
                      className="mc-btn mc-btn-outline"
                    >
                      ↑ Collapse stack
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="mc-card mt-10 rounded-2xl border-dashed p-12 text-center">
                <Icon
                  name="camera"
                  className="mc-bob mx-auto mb-4 h-12 w-12 text-[var(--ac)]"
                />
                <p className="text-lg">No photographs added yet.</p>
                <p className="mt-2 text-sm text-[var(--mc-muted)]">
                  Club photographs uploaded by the team will appear here.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* ------------------------- Credits + closing ---------------------- */}
        <section className="relative overflow-hidden px-6 py-24 text-center">
          <div aria-hidden="true" className="mc-spotlight" />

          <Reveal>
            <div className="relative flex items-center justify-center gap-4 sm:gap-6">
              <span aria-hidden="true" className="mc-perf-pink h-2 w-10 sm:w-28" />
              <h2 className="mc-cr-kicker">The end credits</h2>
              <span aria-hidden="true" className="mc-perf-pink h-2 w-10 sm:w-28" />
            </div>
          </Reveal>

          <Credits
            clubName={club.name}
            mentor={profile?.mentor_name ?? null}
            mentorRole={profile?.mentor_designation ?? null}
            secretary={profile?.secretary_name ?? null}
            secretaryRole={profile?.secretary_designation ?? null}
          />

          <Reveal>
            <p className="relative mt-16 text-sm uppercase tracking-[0.25em] text-[var(--ac)]">
              Create what comes next
            </p>

            <h2 className="mc-grad-text relative mt-5 text-3xl font-semibold sm:text-5xl">
              Ready to tell your story?
            </h2>

            <div className="relative mt-9 inline-block">
              <span aria-hidden="true" className="mc-pulse-ring" />
              <MagneticLink
                href={`/join/apply?club=${club.slug}`}
                className="mc-btn mc-btn-primary relative"
              >
                <span className="mc-rec-dot mc-rec-dot--light" aria-hidden="true" />
                Apply to join →
              </MagneticLink>
            </div>
          </Reveal>
        </section>
      </div>

      {/* Full-screen photo viewer (portal so it always covers the whole screen) */}
      {mounted &&
        activePhotoIndex !== null &&
        photos[activePhotoIndex] &&
        createPortal(
          <PhotoViewer
            photos={photos}
            index={activePhotoIndex}
            clubName={club.name}
            setIndex={setActivePhotoIndex}
            onClose={closeViewer}
          />,
          document.body
        )}
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/*  Gallery pieces                                                            */
/* -------------------------------------------------------------------------- */

function PhotoCard({
  image,
  index,
  clubName,
  onOpen,
  dealDelay,
}: {
  image: GalleryPhoto;
  index: number;
  clubName: string;
  onOpen: () => void;
  dealDelay: number | null;
}) {
  const card = (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`View photo ${index + 1}`}
      className="mc-polaroid mc-card group relative block w-full overflow-visible rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2"
      style={
        {
          ["--r"]: `${TAPE_ROTATIONS[index % TAPE_ROTATIONS.length]}deg`,
          ["--tw-ring-color"]: "var(--f)",
        } as Vars
      }
    >
      <span className="mc-tape" aria-hidden="true" />
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-2xl bg-[var(--mc-surface)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image.url}
          alt={image.caption || `${clubName} photograph ${index + 1}`}
          loading="lazy"
          className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
        />

        <span className="absolute bottom-4 left-4 rounded-full border border-white/25 bg-black/55 px-3 py-1 text-xs text-white backdrop-blur-md">
          Memory {String(index + 1).padStart(2, "0")}
        </span>

        <span
          aria-hidden="true"
          className="mc-expand-hint absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-white"
        >
          ⤢
        </span>
      </div>

      {image.caption && (
        <div className="p-4">
          <p className="text-sm leading-6 text-[var(--mc-muted)]">
            {image.caption}
          </p>
        </div>
      )}
    </button>
  );

  if (dealDelay === null) {
    return <Reveal delay={(index % 3) * 90}>{card}</Reveal>;
  }

  return (
    <div className="mc-deal" style={{ animationDelay: `${dealDelay}ms` }}>
      {card}
    </div>
  );
}

function PhotoStack({
  photos,
  onExpand,
}: {
  photos: GalleryPhoto[];
  onExpand: () => void;
}) {
  const layers = photos.slice(0, 4).reverse();

  return (
    <>
      <button
        type="button"
        onClick={onExpand}
        aria-label={`Expand the stack to show ${photos.length} more photos`}
        className="mc-stack group relative h-64 w-full max-w-md sm:h-72"
      >
        {layers.map((photo, i) => (
          <span
            key={photo.id}
            className="mc-stack-card"
            style={
              {
                ["--i"]: i,
                ["--c"]: (layers.length - 1) / 2,
                zIndex: i,
              } as Vars
            }
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.url}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </span>
        ))}

        <span aria-hidden="true" className="mc-stack-count">
          +{photos.length}
        </span>
      </button>

      <button
        type="button"
        onClick={onExpand}
        className="mc-btn mc-btn-primary mt-10"
      >
        Expand stack · {photos.length} more photo
        {photos.length === 1 ? "" : "s"}
      </button>
    </>
  );
}

function PhotoViewer({
  photos,
  index,
  clubName,
  setIndex,
  onClose,
}: {
  photos: GalleryPhoto[];
  index: number;
  clubName: string;
  setIndex: Dispatch<SetStateAction<number | null>>;
  onClose: () => void;
}) {
  const [playing, setPlaying] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const count = photos.length;
  const photo = photos[index];

  const prev = () =>
    setIndex((c) => (c === null ? null : (c - 1 + count) % count));
  const next = () =>
    setIndex((c) => (c === null ? null : (c + 1) % count));

  /* keyboard + scroll lock */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") prev();
      if (event.key === "ArrowRight") next();
      if (event.key === " ") {
        event.preventDefault();
        setPlaying((value) => !value);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [count]);

  /* slideshow */
  useEffect(() => {
    if (!playing || count < 2) return;
    const id = setInterval(next, 3500);
    return () => clearInterval(id);
  }, [playing, count]);

  /* keep the active thumbnail in view */
  useEffect(() => {
    thumbs.current[index]?.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: "smooth",
    });
  }, [index]);

  const onTouchStart = (event: ReactTouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const onTouchEnd = (event: ReactTouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const delta =
      (event.changedTouches[0]?.clientX ?? touchStartX.current) -
      touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 50) return;
    if (delta > 0) prev();
    else next();
  };

  return (
    <div
      className="mc-portal mc-viewer fixed inset-0 z-[100] overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      onClick={onClose}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* ambient blurred copy of the photo */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={`bg-${photo.id}`}
        src={photo.url}
        alt=""
        aria-hidden="true"
        className="mc-viewer-bg absolute inset-0 h-full w-full scale-125 object-cover"
      />
      <div className="absolute inset-0 bg-[#0a0514]/65 backdrop-blur-2xl" />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(900px circle at 80% 0%, rgba(232,121,249,.22), transparent 60%), radial-gradient(800px circle at 10% 100%, rgba(124,58,237,.3), transparent 60%)",
        }}
      />

      <button
        type="button"
        onClick={onClose}
        aria-label="Close photo viewer"
        className="mc-vbtn absolute right-4 top-4 z-30 h-12 w-12 text-2xl hover:rotate-90 sm:right-6 sm:top-6"
      >
        ×
      </button>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setPlaying((value) => !value);
            }}
            aria-label={playing ? "Pause slideshow" : "Play slideshow"}
            aria-pressed={playing}
            className="mc-vbtn absolute left-4 top-4 z-30 h-12 gap-2 px-5 text-sm sm:left-6 sm:top-6"
          >
            {playing ? (
              <>
                <span className="mc-rec-dot mc-rec-dot--light" aria-hidden="true" />
                Pause
              </>
            ) : (
              <>
                <Icon name="play" className="h-5 w-5" />
                Slideshow
              </>
            )}
          </button>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              prev();
            }}
            aria-label="Previous photo"
            className="mc-vbtn absolute left-3 top-1/2 z-30 h-12 w-12 -translate-y-1/2 text-3xl hover:-translate-x-1 sm:left-8 sm:h-14 sm:w-14"
          >
            ‹
          </button>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              next();
            }}
            aria-label="Next photo"
            className="mc-vbtn absolute right-3 top-1/2 z-30 h-12 w-12 -translate-y-1/2 text-3xl hover:translate-x-1 sm:right-8 sm:h-14 sm:w-14"
          >
            ›
          </button>
        </>
      )}

      <div className="relative z-10 flex h-full w-full flex-col items-center px-4 pb-4 pt-20 sm:px-24 sm:pb-6">
        <div className="flex min-h-0 w-full flex-1 items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={photo.id}
            src={photo.url}
            alt={photo.caption || `${clubName} photograph`}
            onClick={(event) => event.stopPropagation()}
            className="mc-viewer-img max-h-full max-w-full rounded-xl object-contain shadow-2xl ring-1 ring-white/20"
          />
        </div>

        <div
          className="mt-4 flex max-w-full flex-col items-center"
          onClick={(event) => event.stopPropagation()}
        >
          {photo.caption && (
            <p className="max-w-2xl text-center text-sm leading-6 text-white/85 sm:text-base">
              {photo.caption}
            </p>
          )}

          <p className="mt-1 text-xs tracking-[0.2em] text-white/60">
            {String(index + 1).padStart(2, "0")} /{" "}
            {String(count).padStart(2, "0")}
          </p>

          {count > 1 && (
            <div className="mc-thumbs mt-3 flex max-w-[92vw] gap-2 overflow-x-auto px-1 py-2">
              {photos.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  ref={(el) => {
                    thumbs.current[i] = el;
                  }}
                  onClick={() => setIndex(i)}
                  aria-label={`Go to photo ${i + 1}`}
                  aria-current={i === index}
                  className={`mc-thumb ${i === index ? "is-active" : ""}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.url}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Profile, event and heading components                                     */
/* -------------------------------------------------------------------------- */

function WaveText({ text }: { text: string }) {
  return (
    <>
      {[...text].map((char, i) =>
        char === " " ? (
          " "
        ) : (
          <span
            key={i}
            aria-hidden="true"
            className="mc-wave-l"
            style={{ ["--i"]: i } as Vars}
          >
            {char}
          </span>
        )
      )}
    </>
  );
}

function PersonProfile({
  role,
  name,
  designation,
  bio,
  photoUrl,
  icon,
}: {
  role: string;
  name: string | null;
  designation: string | null;
  bio: string | null;
  photoUrl: string | null;
  icon: IconName;
}) {
  const [snap, setSnap] = useState(0);

  const initials = (name || role)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <Tilt max={9} className="h-full rounded-2xl">
      <article className="mc-card mc-pass relative h-full overflow-hidden rounded-2xl p-6 pt-14 sm:p-8 sm:pt-16">
        <span aria-hidden="true" className="mc-lanyard" />
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-4 h-3 w-16 -translate-x-1/2 rounded-full bg-[var(--mc-line)]"
        />
        <span
          aria-hidden="true"
          className="mc-press-badge mc-grad-bg absolute right-5 top-5 rounded-full px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-white"
        >
          PRESS
        </span>

        {/* Photo: shown in full (never cropped). Tap it to take a snap! */}
        <button
          type="button"
          onClick={() => setSnap((value) => value + 1)}
          aria-label={`Take a snap of ${name || role}`}
          className="mc-photo mb-7"
        >
          <span className="mc-photo-frame">
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoUrl}
                alt={name || role}
                className="mc-photo-img"
              />
            ) : (
              <span aria-hidden="true" className="mc-photo-initials">
                {initials}
              </span>
            )}

            {snap > 0 && (
              <span key={snap} aria-hidden="true" className="mc-shutter" />
            )}
          </span>

          <span aria-hidden="true" className="mc-sticker">
            <Icon name={icon} className="h-6 w-6" />
          </span>

          {snap > 0 && (
            <span key={`burst-${snap}`} aria-hidden="true" className="mc-snap-burst">
              {Array.from({ length: 8 }).map((_, i) => (
                <span
                  key={i}
                  className="mc-spark"
                  style={{ ["--a"]: `${i * 45}deg` } as Vars}
                >
                  ✦
                </span>
              ))}
            </span>
          )}

          <span className="mc-photo-hint">
            {snap === 0 ? "Tap the photo for a snap" : `Snap! ×${snap}`}
          </span>
        </button>

        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--pk-t)]">
          {role}
        </p>

        {name && (
          <h3 aria-label={name} className="mt-3 text-2xl font-semibold">
            <WaveText text={name} />
          </h3>
        )}

        {designation && (
          <p className="mt-1 text-sm text-[var(--mc-muted)]">{designation}</p>
        )}

        {bio && (
          <p className="mt-5 whitespace-pre-line text-sm leading-7 text-[var(--mc-muted)]">
            {bio}
          </p>
        )}

        <span aria-hidden="true" className="mc-barcode mt-7 block h-8" />
        <span className="mc-holo" aria-hidden="true" />
      </article>
    </Tilt>
  );
}

function EventCard({
  event,
}: {
  event: ClubExperienceProps["upcomingEvents"][number];
}) {
  const date = event.event_date
    ? new Date(`${event.event_date}T00:00:00`)
    : null;

  const formattedDate = date
    ? date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Date to be announced";

  const isUpcoming = event.event_status === "upcoming";

  return (
    <Tilt max={6} className="rounded-2xl">
      <article className="mc-card group relative overflow-hidden rounded-2xl">
        {event.poster_url ? (
          <div className="relative aspect-[16/9] overflow-hidden bg-[var(--mc-surface)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={event.poster_url}
              alt={`${event.title} poster`}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          </div>
        ) : (
          <div className="mc-grad-bg relative flex aspect-[16/9] items-center justify-center overflow-hidden">
            <Icon
              name="film"
              className="absolute -right-4 -top-4 h-32 w-32 text-white opacity-20"
            />
            <span className="text-5xl font-semibold text-white transition duration-500 group-hover:-rotate-6 group-hover:scale-125">
              {event.title.charAt(0).toUpperCase()}
            </span>
          </div>
        )}

        {date && (
          <div
            aria-hidden="true"
            className="absolute left-4 top-4 rounded-xl bg-black/75 px-3 py-2 text-center text-white backdrop-blur-md"
          >
            <p className="text-xl font-semibold leading-none">
              {date.getDate()}
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-widest text-white/70">
              {date.toLocaleDateString("en-IN", { month: "short" })}
            </p>
          </div>
        )}

        <span
          aria-hidden="true"
          className="mc-play-badge mc-grad-bg absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full text-white"
        >
          <Icon name="play" className="h-6 w-6" />
        </span>

        {/* ticket perforation */}
        <div className="relative">
          <span
            aria-hidden="true"
            className="absolute -left-3 -top-3 h-6 w-6 rounded-full border border-[var(--mc-line)] bg-[var(--mc-bg)]"
          />
          <span
            aria-hidden="true"
            className="absolute -right-3 -top-3 h-6 w-6 rounded-full border border-[var(--mc-line)] bg-[var(--mc-bg)]"
          />
        </div>

        <div className="p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="mc-pill">{event.category}</span>

            <span className="flex items-center gap-2 text-xs text-[var(--mc-muted)]">
              {isUpcoming && <span aria-hidden="true" className="mc-rec-dot" />}
              {isUpcoming ? "Upcoming" : "Completed"}
            </span>
          </div>

          <h4 className="mt-5 text-xl font-semibold">{event.title}</h4>

          <p className="mt-3 line-clamp-3 text-sm leading-7 text-[var(--mc-muted)]">
            {event.description}
          </p>

          <div className="mt-6 space-y-2 border-t border-dashed border-[var(--mc-line)] pt-5 text-sm text-[var(--mc-muted)]">
            <p>◷ {formattedDate}</p>
            {event.event_time && <p>◴ {event.event_time}</p>}
            {event.location && <p>⌖ {event.location}</p>}
          </div>

          <Link
            href={`/events/${event.slug}`}
            className="mc-btn mc-btn-soft mc-btn-sm mt-6"
          >
            Explore event <span aria-hidden="true">→</span>
          </Link>
        </div>
      </article>
    </Tilt>
  );
}

function EventEmptyState({ message }: { message: string }) {
  return (
    <div className="mc-card rounded-2xl border-dashed px-6 py-12 text-center">
      <Icon
        name="clapper"
        className="mc-bob mx-auto mb-3 h-10 w-10 text-[var(--ac)]"
      />
      <p className="text-[var(--mc-muted)]">{message}</p>
    </div>
  );
}

function SectionHeading({
  number,
  kicker,
  title,
}: {
  number: string;
  kicker: string;
  title: string;
}) {
  return (
    <Reveal className="relative">
      <span aria-hidden="true" className="mc-ghost mc-grad-text">
        {number}
      </span>

      <p className="relative flex items-center gap-3 text-xs tracking-[0.25em] text-[var(--ac)]">
        <span>{number}</span>
        <span aria-hidden="true" className="mc-perf h-2 w-16" />
        <span className="uppercase">{kicker}</span>
      </p>

      <h2 className="relative mt-3 text-3xl font-semibold sm:text-4xl">
        {title}
      </h2>
    </Reveal>
  );
}

function Credits({
  clubName,
  mentor,
  mentorRole,
  secretary,
  secretaryRole,
}: {
  clubName: string;
  mentor: string | null;
  mentorRole: string | null;
  secretary: string | null;
  secretaryRole: string | null;
}) {
  const [run, setRun] = useState(0);

  const groups: { label: string; name: string; note?: string | null }[] = [];
  if (mentor) groups.push({ label: "Guided by", name: mentor, note: mentorRole });
  if (secretary)
    groups.push({ label: "Directed by", name: secretary, note: secretaryRole });
  groups.push({ label: "Photography · Video · Edit", name: "The whole crew" });
  groups.push({ label: "Starring", name: "You" });

  const twinkles = [
    { x: "4%", y: "10%", d: "0s", c: "var(--pk)" },
    { x: "92%", y: "18%", d: "-.8s", c: "var(--f)" },
    { x: "10%", y: "52%", d: "-1.4s", c: "var(--l)" },
    { x: "88%", y: "60%", d: "-.4s", c: "var(--pk2)" },
    { x: "6%", y: "86%", d: "-2s", c: "var(--f)" },
    { x: "94%", y: "88%", d: "-1.1s", c: "var(--pk)" },
  ];

  return (
    <div className="relative mx-auto mt-10 max-w-3xl">
      {twinkles.map((t, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="mc-twinkle"
          style={{ left: t.x, top: t.y, color: t.c, animationDelay: t.d }}
        >
          ✦
        </span>
      ))}

      <div className="mc-credits" aria-label="Club credits">
        <div key={run} className="mc-credits-roll">
          <p className="mc-cr-title">{clubName}</p>
          <p className="mc-cr-sub">A production of IET</p>

          {groups.map((group, i) => (
            <div key={group.label} className="mc-cr-group">
              <p className="mc-cr-label" data-alt={i % 2}>
                {group.label}
              </p>
              <p className="mc-cr-name">{group.name}</p>
              {group.note && <p className="mc-cr-note">{group.note}</p>}
            </div>
          ))}

          <p className="mc-cr-end">Lights. Camera. Your story next.</p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setRun((value) => value + 1)}
        className="mc-btn mc-btn-outline mc-btn-sm mt-6"
      >
        ↻ Replay credits
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Hero pieces                                                               */
/* -------------------------------------------------------------------------- */

function AnimatedTitle({ text }: { text: string }) {
  let counter = 0;
  const words = text.split(" ").map((word) => ({
    word,
    letters: [...word].map((char) => ({ char, index: counter++ })),
  }));

  return (
    <>
      {words.map(({ word, letters }, wordIndex) => (
        <Fragment key={`${word}-${wordIndex}`}>
          <span className="mc-word" aria-hidden="true">
            {letters.map(({ char, index }) => (
              <span
                key={index}
                className="mc-letter"
                style={{ ["--i"]: index } as Vars}
              >
                <span className="mc-letter-in">{char}</span>
              </span>
            ))}
          </span>
          {wordIndex < words.length - 1 && " "}
        </Fragment>
      ))}
    </>
  );
}

function RoleSwap() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setIndex((value) => (value + 1) % ROLES.length),
      2200
    );
    return () => clearInterval(id);
  }, []);

  return (
    <span className="relative inline-block h-6 overflow-hidden align-bottom font-semibold text-[var(--l)]">
      <span key={index} className="mc-role inline-block">
        {ROLES[index]}
      </span>
    </span>
  );
}

function Timecode() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const start = performance.now();
    const pad = (value: number) => String(value).padStart(2, "0");

    const id = setInterval(() => {
      const elapsed = performance.now() - start;
      const seconds = Math.floor(elapsed / 1000);
      const frames = Math.floor((elapsed / 40) % 25);
      if (ref.current) {
        ref.current.textContent = `${pad(Math.floor(seconds / 3600))}:${pad(
          Math.floor(seconds / 60) % 60
        )}:${pad(seconds % 60)}:${pad(frames)}`;
      }
    }, 40);

    return () => clearInterval(id);
  }, []);

  return <span ref={ref}>00:00:00:00</span>;
}

function ClapperBoard({
  name,
  number,
  symbol,
  take,
  onClap,
}: {
  name: string;
  number: ClubExperienceProps["club"]["number"];
  symbol: string;
  take: number;
  onClap: () => void;
}) {
  return (
    <div className="relative mx-auto w-full max-w-[420px]">
      <Tilt max={16} glare={false} className="w-full">
        <button
          type="button"
          onClick={onClap}
          aria-label={`Clap the clapperboard. Current take ${take}`}
          className="mc-clap"
        >
          <span
            key={take}
            aria-hidden="true"
            className={`mc-clap-arm ${take > 1 ? "is-clap" : ""}`}
          />
          <span aria-hidden="true" className="mc-clap-sticks" />

          <span className="mc-clap-body">
            <span className="mc-row">
              <em>PROD</em>
              <b>{name}</b>
            </span>
            <span className="mc-row">
              <em>SCENE</em>
              <b>{number}</b>
            </span>
            <span className="mc-row mc-row-split">
              <span>
                <em>ROLL</em>
                <b>IET</b>
              </span>
              <span>
                <em>TAKE</em>
                <b key={take} className="mc-take">
                  {take}
                </b>
              </span>
            </span>
            <span className="mc-row">
              <em>DIR.</em>
              <b>You?</b>
            </span>
            <span className="mc-clap-hint">Tap to clap</span>
            <span aria-hidden="true" className="mc-clap-symbol">
              {symbol}
            </span>
          </span>
        </button>

        <span aria-hidden="true" className="mc-chip" style={{ top: "-5%", right: "-3%" }}>
          <span className="mc-rec-dot mc-rec-dot--light" /> REC
        </span>
        <span
          aria-hidden="true"
          className="mc-chip"
          style={{ bottom: "6%", left: "-6%", animationDelay: "-1.2s" }}
        >
          f/1.8
        </span>
        <span
          aria-hidden="true"
          className="mc-chip"
          style={{ bottom: "-4%", right: "8%", animationDelay: "-2.4s" }}
        >
          ISO 800
        </span>

        {take > 1 && (
          <span key={take} aria-hidden="true" className="mc-burst">
            {take % 2 === 0 ? "ACTION!" : "CUT!"}
          </span>
        )}
      </Tilt>
    </div>
  );
}

function HeroBackdrop() {
  const icons: {
    name: IconName;
    x: string;
    y: string;
    size: number;
    depth: number;
    rot: number;
    delay: string;
    color: string;
  }[] = [
    { name: "camera", x: "46%", y: "12%", size: 64, depth: 60, rot: -10, delay: "0s", color: "var(--f)" },
    { name: "mic", x: "6%", y: "70%", size: 56, depth: 40, rot: 12, delay: "-1s", color: "var(--l)" },
    { name: "lens", x: "58%", y: "74%", size: 72, depth: 80, rot: 0, delay: "-2s", color: "var(--f)" },
    { name: "headphones", x: "90%", y: "16%", size: 60, depth: 50, rot: 8, delay: "-3s", color: "var(--l)" },
    { name: "clapper", x: "30%", y: "84%", size: 52, depth: 30, rot: -8, delay: "-1.6s", color: "var(--f)" },
    { name: "film", x: "94%", y: "58%", size: 58, depth: 70, rot: 10, delay: "-2.6s", color: "var(--l)" },
    { name: "play", x: "3%", y: "24%", size: 48, depth: 35, rot: 0, delay: "-3.4s", color: "var(--f)" },
  ];

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <span className="mc-hero-bg" />
      <span className="mc-leak mc-leak-a" />
      <span className="mc-leak mc-leak-b" />

      <span className="mc-strip mc-strip-a" />
      <span className="mc-strip mc-strip-b" />

      <span className="mc-beam" />
      <span className="mc-flare" />

      {icons.map((item) => (
        <span
          key={item.name + item.x}
          className="mc-parallax absolute"
          style={
            {
              left: item.x,
              top: item.y,
              ["--d"]: item.depth,
              color: item.color,
            } as Vars
          }
        >
          <span
            className="mc-float block opacity-40"
            style={
              {
                ["--r0"]: `${item.rot}deg`,
                animationDelay: item.delay,
              } as Vars
            }
          >
            <Icon
              name={item.name}
              style={{ width: item.size, height: item.size }}
            />
          </span>
        </span>
      ))}

      {/* projector dust */}
      {Array.from({ length: 22 }).map((_, i) => (
        <span
          key={i}
          className="mc-dust"
          style={
            {
              left: `${(i * 37) % 100}%`,
              width: 2 + (i % 3),
              height: 2 + (i % 3),
              animationDuration: `${(8 + (i % 6) * 1.7).toFixed(1)}s`,
              animationDelay: `${(-i * 1.3).toFixed(1)}s`,
            } as Vars
          }
        />
      ))}

      <span className="mc-hero-spot" />
      <span className="mc-grain" />
      <span className="mc-vignette" />

      {/* audio level meter */}
      <div className="absolute inset-x-0 bottom-8 flex h-24 items-end gap-[3px] px-2 opacity-40">
        {Array.from({ length: 64 }).map((_, i) => (
          <span
            key={i}
            className="mc-eq flex-1"
            style={
              {
                ["--h"]: `${(25 + Math.abs(Math.sin(i * 1.7)) * 70).toFixed(0)}%`,
                ["--t"]: `${(0.6 + (i % 7) * 0.12).toFixed(2)}s`,
                animationDelay: `${(-(i % 9) * 0.17).toFixed(2)}s`,
              } as Vars
            }
          />
        ))}
      </div>

      {/* cinematic letterbox bars */}
      <div className="mc-bar mc-bar-top">
        <span className="hidden sm:inline">IET MEDIA · A CLUB FILM</span>
        <span className="ml-auto flex items-center gap-2">
          <span className="mc-rec-dot" />
          REC <Timecode />
        </span>
      </div>
      <div className="mc-bar mc-bar-bottom">
        <span>4K · 25 FPS · ISO 800</span>
        <span className="ml-auto hidden sm:inline">SCENE 01 · TAKE 01</span>
      </div>
    </div>
  );
}

function PageBackdrop() {
  const icons: {
    name: IconName;
    x: string;
    y: string;
    size: number;
    depth: number;
    rot: number;
  }[] = [
    { name: "camera", x: "4%", y: "22%", size: 64, depth: 0.05, rot: -12 },
    { name: "mic", x: "91%", y: "34%", size: 56, depth: 0.08, rot: 10 },
    { name: "film", x: "7%", y: "64%", size: 72, depth: 0.04, rot: 8 },
    { name: "headphones", x: "89%", y: "74%", size: 64, depth: 0.07, rot: -8 },
    { name: "clapper", x: "50%", y: "90%", size: 60, depth: 0.05, rot: 6 },
    { name: "lens", x: "72%", y: "8%", size: 52, depth: 0.06, rot: 0 },
    { name: "play", x: "26%", y: "46%", size: 44, depth: 0.07, rot: 0 },
  ];

  return (
    <div aria-hidden="true" className="mc-page-bg">
      <span className="mc-blob mc-blob-a" />
      <span className="mc-blob mc-blob-b" />
      <span className="mc-dots" />
      <span className="mc-vstrip mc-vstrip-l hidden min-[1400px]:block" />
      <span className="mc-vstrip mc-vstrip-r hidden min-[1400px]:block" />

      {icons.map((item) => (
        <span
          key={item.name + item.x}
          className="mc-page-icon"
          style={
            {
              left: item.x,
              top: item.y,
              ["--d"]: item.depth,
            } as Vars
          }
        >
          <span
            className="mc-float block"
            style={{ ["--r0"]: `${item.rot}deg` } as Vars}
          >
            <Icon
              name={item.name}
              style={{ width: item.size, height: item.size }}
            />
          </span>
        </span>
      ))}
    </div>
  );
}

function Banners() {
  const words = [
    "Lights",
    "Camera",
    "Action",
    "Capture",
    "Edit",
    "Publish",
    "Repeat",
  ];

  const renderTrack = (reverse = false) => (
    <div className={`mc-marquee-track ${reverse ? "mc-rev" : ""}`}>
      {[0, 1].map((copy) => (
        <div key={copy} className="flex shrink-0 items-center">
          {words.map((word) => (
            <span
              key={word + copy}
              className="flex items-center gap-6 px-6 text-lg font-semibold sm:text-2xl"
            >
              {word}
              <Icon name="spark" className="h-5 w-5 opacity-70" />
            </span>
          ))}
        </div>
      ))}
    </div>
  );

  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden py-12 sm:py-16"
    >
      <div className="mc-band mc-grad-bg -ml-[5%] w-[110%] -rotate-2 py-3 text-white">
        {renderTrack()}
      </div>
      <div className="mc-band -ml-[5%] -mt-6 w-[110%] rotate-1 bg-[#1b0b3a] py-3 text-[var(--f)]">
        {renderTrack(true)}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Interaction primitives                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Reveal-on-scroll that is safe for reloads: content is fully visible in the
 * server HTML, and only elements that start off-screen are hidden after mount.
 */
function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"ssr" | "hidden" | "shown">("ssr");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const inView = el.getBoundingClientRect().top < window.innerHeight * 0.92;

    if (inView || typeof IntersectionObserver === "undefined") {
      setState("shown");
      return;
    }

    setState("hidden");

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState("shown");
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const stateClass =
    state === "hidden" ? "mc-reveal" : state === "shown" ? "mc-reveal is-in" : "";

  return (
    <div
      ref={ref}
      className={`${stateClass} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function Tilt({
  children,
  className = "",
  max = 10,
  glare = true,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  glare?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    el.style.setProperty("--rx", `${((0.5 - py) * max).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((px - 0.5) * max).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${(px * 100).toFixed(0)}%`);
    el.style.setProperty("--gy", `${(py * 100).toFixed(0)}%`);
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div
      ref={ref}
      className={`mc-tilt ${className}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {children}
      {glare && <span aria-hidden="true" className="mc-glare" />}
    </div>
  );
}

function MagneticLink({
  href,
  className = "",
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLAnchorElement>(null);

  const onMove = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - (rect.left + rect.width / 2)) * 0.2;
    const y = (event.clientY - (rect.top + rect.height / 2)) * 0.3;
    el.style.transform = `translate(${x}px, ${y}px)`;
  };

  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  return (
    <Link
      ref={ref}
      href={href}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`mc-magnetic ${className}`}
    >
      {children}
    </Link>
  );
}

function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let raf = 0;

    const run = () => {
      if (to === 0) return;
      const start = performance.now();
      const duration = 1200;

      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        setValue(Math.round(to * (1 - Math.pow(1 - progress, 3))));
        if (progress < 1) raf = requestAnimationFrame(tick);
      };

      raf = requestAnimationFrame(tick);
    };

    if (typeof IntersectionObserver === "undefined") {
      setValue(to);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        run();
      }
    });

    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);

  return <span ref={ref}>{value}</span>;
}

/* -------------------------------------------------------------------------- */
/*  Icons                                                                     */
/* -------------------------------------------------------------------------- */

type IconName =
  | "camera"
  | "clapper"
  | "mic"
  | "play"
  | "film"
  | "headphones"
  | "lens"
  | "spark";

function Icon({
  name,
  className,
  style,
}: {
  name: IconName;
  className?: string;
  style?: CSSProperties;
}) {
  const paths: Record<IconName, ReactNode> = {
    camera: (
      <>
        <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
        <circle cx="12" cy="13" r="3.5" />
      </>
    ),
    clapper: (
      <>
        <path d="M4 10h16v10H4z" />
        <path d="M4 10l-.6-4.2L19.4 3.5 20 8" />
        <path d="M8 5.2l2 3.2M13 4.4l2 3.2" />
      </>
    ),
    mic: (
      <>
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6" />
      </>
    ),
    play: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M10 8.5l5.5 3.5-5.5 3.5z" />
      </>
    ),
    film: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" />
      </>
    ),
    headphones: (
      <>
        <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
        <rect x="3" y="14" width="4" height="7" rx="1.5" />
        <rect x="17" y="14" width="4" height="7" rx="1.5" />
      </>
    ),
    lens: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="3.5" />
        <path d="M12 3l3 5.5M21 12l-5.5 3M12 21l-3-5.5M3 12l5.5-3" />
      </>
    ),
    spark: (
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18" />
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      style={style}
    >
      {paths[name]}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  Styles (scoped with the mc- prefix)                                       */
/* -------------------------------------------------------------------------- */

const LIGHT_VARS = `--mc-bg:#faf6ff;--mc-surface:#f1e8ff;--mc-card:#ffffff;--mc-text:#1c0f33;--mc-muted:#5d4d7d;--mc-line:rgba(124,58,237,.2);--ac:#7C3AED;--pk-t:color-mix(in srgb,#FF5C9A 74%,#2a0618);--blob:.16;`;
const DARK_VARS = `--mc-bg:#0a0514;--mc-surface:#12091f;--mc-card:#170c2a;--mc-text:#f5eeff;--mc-muted:#bba9dc;--mc-line:rgba(167,139,250,.26);--ac:#A78BFA;--pk-t:#FF86B3;--blob:.3;`;

const MEDIA_CSS = `
@import url("https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Playfair+Display:ital,wght@0,700;1,600&family=Space+Mono:wght@400;700&display=swap");
.mc-root,.mc-portal{--v:#7C3AED;--l:#A78BFA;--f:#E879F9;--pk:#FF5C9A;--pk2:#F094AA;}
.mc-root{${LIGHT_VARS}background:var(--mc-bg);color:var(--mc-text);}
.mc-root[data-mc-theme="light"]{${LIGHT_VARS}}
.mc-root[data-mc-theme="dark"]{${DARK_VARS}}
@media (prefers-color-scheme: dark){.mc-root:not([data-mc-theme]){${DARK_VARS}}}

/* ---------- reveal ---------- */
.mc-reveal{opacity:0;transform:translateY(28px) scale(.98);transition:opacity .7s ease,transform .7s cubic-bezier(.2,.8,.2,1);}
.mc-reveal.is-in{opacity:1;transform:none;}

/* ---------- tilt ---------- */
.mc-tilt{position:relative;transform-style:preserve-3d;transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .25s ease-out;will-change:transform;}
.mc-glare{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .3s;background:radial-gradient(circle at var(--gx,50%) var(--gy,50%),rgba(255,255,255,.3),transparent 55%);mix-blend-mode:soft-light;z-index:5;}
.mc-tilt:hover>.mc-glare{opacity:1;}

/* ---------- shared ---------- */
.mc-progress{position:fixed;left:0;right:0;top:0;height:4px;z-index:60;transform-origin:left;transform:scaleX(var(--p,0));background:linear-gradient(90deg,var(--v),var(--f));box-shadow:0 0 12px var(--f);}
.mc-surface{background-color:color-mix(in srgb,var(--mc-surface) 88%,transparent);backdrop-filter:blur(6px);border-block:1px solid var(--mc-line);}
.mc-card{background-color:color-mix(in srgb,var(--mc-card) 88%,transparent);border:1px solid var(--mc-line);backdrop-filter:blur(4px);box-shadow:0 18px 40px -26px color-mix(in srgb,var(--v) 60%,transparent);}
.mc-glass{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(10px);}
.mc-grad-bg{background-image:linear-gradient(135deg,var(--v),var(--f));}
.mc-grad-text{background-image:linear-gradient(90deg,var(--v),var(--f));-webkit-background-clip:text;background-clip:text;color:transparent;}
.mc-stat-num{background-image:linear-gradient(135deg,#fff,var(--f));-webkit-background-clip:text;background-clip:text;color:transparent;}
.mc-pill{display:inline-block;border-radius:999px;padding:.25rem .75rem;font-size:.75rem;color:var(--ac);background:color-mix(in srgb,var(--v) 14%,transparent);border:1px solid color-mix(in srgb,var(--v) 25%,transparent);}
.mc-pill-count{border-radius:999px;padding:.5rem 1rem;font-size:.875rem;color:var(--ac);border:1px solid var(--mc-line);background:color-mix(in srgb,var(--v) 8%,transparent);}
.mc-card.mc-pass::after{content:"";position:absolute;inset:0 0 auto 0;height:5px;background:linear-gradient(90deg,var(--v),var(--f));}
.mc-dropcap::first-letter{float:left;font-size:3.4rem;line-height:.9;font-weight:600;padding:.25rem .6rem 0 0;background-image:linear-gradient(135deg,var(--v),var(--f));-webkit-background-clip:text;background-clip:text;color:transparent;}
.mc-perf{background:repeating-linear-gradient(90deg,var(--v) 0 10px,transparent 10px 18px);border-radius:2px;opacity:.85;}
.mc-ghost{position:absolute;right:0;top:-1.8rem;font-size:clamp(5rem,14vw,9rem);font-weight:800;line-height:1;opacity:.16;pointer-events:none;user-select:none;}
.mc-barcode{background:repeating-linear-gradient(90deg,var(--ac) 0 2px,transparent 2px 5px,var(--ac) 5px 6px,transparent 6px 10px,var(--ac) 10px 13px,transparent 13px 15px);opacity:.4;border-radius:2px;}
.mc-holo{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .3s;background:linear-gradient(115deg,transparent 20%,rgba(232,121,249,.2),rgba(124,58,237,.16),rgba(167,139,250,.2),transparent 80%);background-size:250% 250%;background-position:var(--gx,50%) var(--gy,50%);mix-blend-mode:color-dodge;}
.mc-tilt:hover .mc-holo{opacity:1;}
.mc-rec-dot{display:inline-block;width:9px;height:9px;border-radius:999px;background:#ff4d6d;animation:mc-blink 1.2s steps(2,start) infinite;flex:none;}
.mc-rec-dot--light{background:#ff6b88;}
.mc-play-badge{opacity:0;transform:scale(.6) rotate(-30deg);transition:opacity .3s,transform .4s cubic-bezier(.2,.9,.3,1.4);}
article:hover>.mc-play-badge{opacity:1;transform:none;}
.mc-bob{animation:mc-bob 2.4s ease-in-out infinite;}

/* ---------- buttons (always visible) ---------- */
.mc-btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;border-radius:999px;padding:.85rem 1.7rem;font-weight:600;font-size:.95rem;line-height:1.2;cursor:pointer;border:1px solid transparent;text-decoration:none;transition:transform .25s cubic-bezier(.2,.8,.2,1),box-shadow .25s,background-color .25s,filter .25s,border-color .25s;}
.mc-btn:focus-visible{outline:3px solid var(--f);outline-offset:3px;}
.mc-btn-sm{padding:.55rem 1.1rem;font-size:.85rem;}
.mc-btn-primary{color:#fff;background-image:linear-gradient(135deg,var(--v),var(--f));box-shadow:0 10px 30px -8px color-mix(in srgb,var(--f) 70%,transparent);}
.mc-btn-primary:hover{filter:brightness(1.1) saturate(1.1);box-shadow:0 14px 36px -6px color-mix(in srgb,var(--f) 85%,transparent);}
.mc-btn-glass{color:#fff;background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.4);backdrop-filter:blur(10px);}
.mc-btn-glass:hover{background:rgba(255,255,255,.26);border-color:rgba(255,255,255,.7);}
.mc-btn-outline{color:var(--ac);background:color-mix(in srgb,var(--v) 8%,transparent);border-color:var(--ac);}
.mc-btn-outline:hover{background:var(--v);color:#fff;border-color:var(--v);}
.mc-btn-soft{color:var(--ac);background:color-mix(in srgb,var(--v) 12%,transparent);border-color:color-mix(in srgb,var(--v) 30%,transparent);}
.mc-btn-soft:hover{color:#fff;background-image:linear-gradient(135deg,var(--v),var(--f));border-color:transparent;gap:.8rem;}
.mc-magnetic{transition:transform .25s cubic-bezier(.2,.8,.2,1),filter .25s,box-shadow .25s;}

/* ---------- hero ---------- */
.mc-hero{--sx:70%;--sy:30%;--mx:.5;--my:.5;--bar:30px;color:#fff;}
@media (min-width:640px){.mc-hero{--bar:38px;}}
.mc-hero-bg{position:absolute;inset:0;background:radial-gradient(1100px circle at 85% 5%,rgba(232,121,249,.42),transparent 55%),radial-gradient(900px circle at 8% 95%,rgba(124,58,237,.7),transparent 60%),linear-gradient(165deg,#220a4a 0%,#0e0620 65%,#07030f 100%);}
.mc-parallax{transform:translate3d(calc((var(--mx,.5) - .5) * var(--d,40) * -1px),calc((var(--my,.5) - .5) * var(--d,40) * -1px),0);transition:transform .35s ease-out;}
.mc-float{animation:mc-float 6s ease-in-out infinite;}
.mc-hero-spot{position:absolute;inset:0;background:radial-gradient(420px circle at var(--sx) var(--sy),rgba(232,121,249,.35),transparent 60%);mix-blend-mode:screen;}
.mc-grain{position:absolute;inset:-50%;opacity:.16;mix-blend-mode:overlay;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.7'/></svg>");animation:mc-grain .9s steps(6) infinite;}
.mc-vignette{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 45%,rgba(0,0,0,.55) 100%);}
.mc-leak{position:absolute;border-radius:999px;filter:blur(80px);opacity:.4;}
.mc-leak-a{width:380px;height:380px;left:-100px;top:-80px;background:var(--v);animation:mc-drift 14s ease-in-out infinite alternate;}
.mc-leak-b{width:340px;height:340px;right:-80px;bottom:-60px;background:var(--f);animation:mc-drift 18s ease-in-out infinite alternate-reverse;}
.mc-beam{position:absolute;top:-10%;right:-5%;width:75%;height:130%;transform-origin:100% 0;background:conic-gradient(from 195deg at 100% 0%,transparent 0deg,rgba(232,121,249,.3) 22deg,transparent 48deg);filter:blur(10px);mix-blend-mode:screen;animation:mc-beam 9s ease-in-out infinite alternate;}
.mc-flare{position:absolute;left:0;right:0;top:34%;height:2px;background:linear-gradient(90deg,transparent,var(--f),#fff,var(--f),transparent);opacity:.5;filter:blur(1px);box-shadow:0 0 30px 6px color-mix(in srgb,var(--f) 50%,transparent);transform:translateX(calc((var(--mx,.5) - .5) * -90px));transition:transform .4s ease-out;}
.mc-dust{position:absolute;bottom:-10px;border-radius:999px;background:rgba(255,255,255,.7);opacity:0;animation:mc-dust linear infinite;}
.mc-strip{position:absolute;left:-10%;width:120%;height:84px;background-color:#fff;opacity:.07;background-image:repeating-linear-gradient(90deg,transparent 0 112px,rgba(0,0,0,.55) 112px 120px);}
.mc-strip::before,.mc-strip::after{content:"";position:absolute;left:0;right:0;height:10px;background:repeating-linear-gradient(90deg,#000 0 14px,transparent 14px 30px);}
.mc-strip::before{top:8px;}
.mc-strip::after{bottom:8px;}
.mc-strip,.mc-strip::before,.mc-strip::after{animation:mc-slide 40s linear infinite;}
.mc-strip-a{top:14%;transform:rotate(-8deg);}
.mc-strip-b{bottom:14%;transform:rotate(-8deg);}
.mc-strip-b,.mc-strip-b::before,.mc-strip-b::after{animation-name:mc-slide-r;}
.mc-eq{height:var(--h);background:linear-gradient(to top,var(--v),var(--f));border-radius:3px 3px 0 0;transform-origin:bottom;animation:mc-eq var(--t) ease-in-out infinite alternate;}
.mc-flash{position:absolute;inset:0;z-index:15;background:#fff;pointer-events:none;animation:mc-flash .45s ease-out forwards;}
.mc-bar{position:absolute;left:0;right:0;z-index:20;display:flex;align-items:center;gap:1rem;padding:0 1.5rem;background:#000;color:rgba(255,255,255,.6);font:500 10px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.12em;height:var(--bar);animation:mc-bar-open 1.6s cubic-bezier(.7,0,.2,1) .2s both;}
@media (min-width:640px){.mc-bar{font-size:11px;padding:0 2.5rem;}}
.mc-bar-top{top:0;}
.mc-bar-bottom{bottom:0;}

.mc-word{display:inline-block;white-space:nowrap;}
.mc-letter{display:inline-block;opacity:0;animation:mc-letter .8s cubic-bezier(.2,.9,.3,1.3) both;animation-delay:calc(var(--i) * 45ms + 350ms);}
.mc-letter-in{display:inline-block;transition:transform .25s cubic-bezier(.2,.9,.3,1.6),color .25s;cursor:default;}
.mc-letter-in:hover{transform:translateY(-10px) rotate(-8deg) scale(1.12);color:var(--f);}
.mc-symbol{animation:mc-spin-in 1.2s cubic-bezier(.2,.9,.3,1.2) .6s both;transition:transform .6s;}
.mc-symbol:hover{transform:rotate(360deg) scale(1.1);}
.mc-role{animation:mc-roll .5s cubic-bezier(.2,.9,.3,1.2) both;}

/* ---------- clapperboard ---------- */
.mc-clap{position:relative;display:block;width:100%;aspect-ratio:1.18;cursor:pointer;transform-style:preserve-3d;text-align:left;-webkit-tap-highlight-color:transparent;}
.mc-clap:focus-visible{outline:3px solid var(--f);outline-offset:8px;border-radius:16px;}
.mc-clap-sticks,.mc-clap-arm{position:absolute;left:0;right:0;height:13%;border:3px solid #120824;border-radius:10px 10px 0 0;background:repeating-linear-gradient(115deg,#120824 0 34px,#f6efff 34px 68px);}
.mc-clap-sticks{top:12%;}
.mc-clap-arm{top:-1%;transform-origin:0 100%;transform:rotate(-16deg) translateZ(18px);background-position:34px 0;transition:transform .15s;z-index:2;box-shadow:0 0 24px color-mix(in srgb,var(--f) 50%,transparent);}
.mc-clap:hover .mc-clap-arm{transform:rotate(-24deg) translateZ(18px);}
.mc-clap-arm.is-clap{animation:mc-clap .55s ease-in both;}
.mc-clap-body{position:absolute;inset:25% 0 0 0;display:flex;flex-direction:column;justify-content:space-between;gap:6px;padding:14px 16px;border-radius:0 0 16px 16px;background:linear-gradient(160deg,#1d0c3d,#0f0620);color:#fff;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;border:1px solid rgba(167,139,250,.35);box-shadow:0 30px 70px -20px rgba(124,58,237,.8),0 0 0 1px rgba(232,121,249,.15) inset;}
.mc-row{display:flex;align-items:baseline;gap:10px;padding-bottom:6px;border-bottom:1px solid rgba(255,255,255,.18);min-width:0;}
.mc-row em{font-style:normal;font-size:10px;letter-spacing:.18em;color:rgba(255,255,255,.5);min-width:52px;}
.mc-row b{font-weight:600;font-size:clamp(14px,2.2vw,18px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.mc-row-split{gap:22px;}
.mc-row-split>span{display:flex;align-items:baseline;gap:10px;}
.mc-take{display:inline-block;padding:0 9px;border-radius:6px;background-image:linear-gradient(135deg,var(--v),var(--f));animation:mc-pop .45s cubic-bezier(.2,.9,.3,1.6);}
.mc-clap-hint{font-size:11px;color:rgba(255,255,255,.6);}
.mc-clap-symbol{position:absolute;right:14px;bottom:10px;font-size:28px;color:var(--f);}
.mc-chip{position:absolute;display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:rgba(10,5,20,.85);border:1px solid rgba(232,121,249,.5);color:#fff;font:600 11px ui-monospace,SFMono-Regular,Menlo,monospace;pointer-events:none;animation:mc-chip 4s ease-in-out infinite;z-index:3;}
.mc-burst{position:absolute;left:50%;top:-14%;font-weight:800;font-size:clamp(28px,5vw,44px);letter-spacing:.04em;color:var(--f);text-shadow:0 0 24px var(--f);pointer-events:none;animation:mc-burst 1s ease-out forwards;transform:translateX(-50%);z-index:6;}

/* ---------- banners ---------- */
.mc-band{overflow:hidden;box-shadow:0 14px 34px -14px color-mix(in srgb,var(--v) 70%,transparent);}
.mc-marquee-track{display:flex;width:max-content;animation:mc-marquee 30s linear infinite;}
.mc-marquee-track.mc-rev{animation-direction:reverse;}
.mc-band:hover .mc-marquee-track{animation-play-state:paused;}

/* ---------- gallery ---------- */
.mc-polaroid{transform:rotate(var(--r,0deg));transition:transform .35s cubic-bezier(.2,.9,.3,1.3),box-shadow .3s;cursor:pointer;}
.mc-polaroid:hover,.mc-polaroid:focus-visible{transform:rotate(0deg) translateY(-8px) scale(1.03);box-shadow:0 26px 44px -18px color-mix(in srgb,var(--v) 70%,transparent);z-index:5;}
.mc-tape{position:absolute;left:50%;top:-12px;width:84px;height:24px;transform:translateX(-50%) rotate(-3deg);background:color-mix(in srgb,var(--f) 45%,transparent);backdrop-filter:blur(2px);border:1px solid color-mix(in srgb,var(--f) 50%,transparent);z-index:4;}
.mc-expand-hint{background-image:linear-gradient(135deg,var(--v),var(--f));opacity:0;transform:scale(.7);transition:opacity .25s,transform .3s cubic-bezier(.2,.9,.3,1.5);}
.mc-polaroid:hover .mc-expand-hint,.mc-polaroid:focus-visible .mc-expand-hint{opacity:1;transform:none;}
.mc-deal{animation:mc-deal .6s cubic-bezier(.2,.9,.3,1.2) both;}
.mc-stack{display:block;cursor:pointer;background:none;border:0;padding:0;-webkit-tap-highlight-color:transparent;}
.mc-stack:focus-visible{outline:3px solid var(--f);outline-offset:10px;border-radius:20px;}
.mc-stack-card{position:absolute;left:15%;top:6%;width:70%;height:86%;overflow:hidden;border-radius:16px;border:4px solid #fff;box-shadow:0 20px 40px -14px rgba(60,20,120,.65);transform:translate(calc((var(--i) - var(--c)) * 12px),calc((var(--i) - var(--c)) * -8px)) rotate(calc((var(--i) - var(--c)) * 6deg));transition:transform .5s cubic-bezier(.2,.9,.3,1.3);}
.mc-stack:hover .mc-stack-card,.mc-stack:focus-visible .mc-stack-card{transform:translate(calc((var(--i) - var(--c)) * 70px),calc((var(--i) - var(--c)) * -14px)) rotate(calc((var(--i) - var(--c)) * 11deg));}
.mc-stack-count{position:absolute;right:12%;bottom:4%;z-index:10;border-radius:999px;padding:.45rem 1.1rem;font-size:1.25rem;font-weight:700;color:#fff;background-image:linear-gradient(135deg,var(--v),var(--f));box-shadow:0 10px 24px -6px rgba(124,58,237,.8);}

/* ---------- viewer ---------- */
.mc-viewer{animation:mc-fade .25s ease-out;background:#07030f;}
.mc-viewer-bg{animation:mc-fade .6s ease-out;}
.mc-viewer-img{animation:mc-zoom .4s cubic-bezier(.2,.9,.3,1.1);}
.mc-vbtn{display:inline-flex;align-items:center;justify-content:center;border-radius:999px;color:#fff;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.5);backdrop-filter:blur(12px);cursor:pointer;transition:transform .25s,background-color .25s,border-color .25s;}
.mc-vbtn:hover{background:rgba(232,121,249,.5);border-color:#fff;}
.mc-vbtn:focus-visible{outline:3px solid var(--f);outline-offset:3px;}
.mc-thumbs{scrollbar-width:thin;}
.mc-thumb{flex:none;width:56px;height:40px;overflow:hidden;border-radius:8px;border:2px solid transparent;opacity:.55;cursor:pointer;transition:opacity .2s,transform .2s,border-color .2s;}
.mc-thumb:hover{opacity:1;transform:translateY(-2px);}
.mc-thumb.is-active{opacity:1;border-color:var(--f);transform:scale(1.12);}

/* ---------- credits / closing ---------- */
.mc-spotlight{position:absolute;left:50%;top:-30%;width:min(900px,120%);height:160%;pointer-events:none;background:conic-gradient(from 180deg at 50% 0%,transparent 160deg,color-mix(in srgb,var(--f) 22%,transparent) 180deg,transparent 200deg);animation:mc-sweep 7s ease-in-out infinite alternate;transform-origin:50% 0;}
.mc-credits{--cr-h:480px;height:var(--cr-h);overflow:hidden;-webkit-mask-image:linear-gradient(transparent,#000 16%,#000 84%,transparent);mask-image:linear-gradient(transparent,#000 16%,#000 84%,transparent);}
.mc-credits-roll{display:flex;flex-direction:column;align-items:center;gap:.9rem;padding-bottom:2rem;animation:mc-credits 42s linear infinite;}
.mc-credits:hover .mc-credits-roll{animation-play-state:paused;}
.mc-cr-kicker{font-family:"Bebas Neue",Impact,"Arial Narrow",sans-serif;font-weight:400;font-size:clamp(2.4rem,7vw,4.6rem);line-height:1;letter-spacing:.24em;padding-left:.24em;text-transform:uppercase;background-image:linear-gradient(90deg,var(--pk),var(--f),var(--v));-webkit-background-clip:text;background-clip:text;color:transparent;}
.mc-perf-pink{background:repeating-linear-gradient(90deg,var(--pk) 0 10px,transparent 10px 18px);border-radius:2px;opacity:.9;}
.mc-cr-title{font-family:"Bebas Neue",Impact,"Arial Narrow",sans-serif;font-size:clamp(3.8rem,12vw,7.5rem);line-height:.95;letter-spacing:.06em;text-transform:uppercase;background-image:linear-gradient(90deg,var(--pk),var(--f),var(--v));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 6px 22px color-mix(in srgb,var(--pk) 40%,transparent));}
.mc-cr-sub{font-family:"Space Mono",ui-monospace,SFMono-Regular,Menlo,monospace;font-size:clamp(.8rem,2vw,1rem);letter-spacing:.32em;text-transform:uppercase;color:var(--pk-t);}
.mc-cr-group{margin-top:2.4rem;display:flex;flex-direction:column;align-items:center;gap:.5rem;}
.mc-cr-label{font-family:"Space Mono",ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:700;font-size:clamp(.85rem,2vw,1.05rem);letter-spacing:.3em;text-transform:uppercase;color:var(--pk-t);}
.mc-cr-label[data-alt="1"]{color:var(--ac);}
.mc-cr-name{display:inline-block;font-family:"Playfair Display",Georgia,"Times New Roman",serif;font-style:italic;font-weight:600;font-size:clamp(2.1rem,6vw,3.6rem);line-height:1.1;color:var(--mc-text);cursor:default;transition:transform .3s cubic-bezier(.2,.9,.3,1.5),color .3s;}
.mc-cr-name:hover{transform:scale(1.07) rotate(-1.5deg);color:var(--pk-t);text-decoration:underline wavy var(--pk);text-decoration-thickness:2px;text-underline-offset:8px;}
.mc-cr-note{font-family:"Space Mono",ui-monospace,SFMono-Regular,Menlo,monospace;font-size:clamp(.85rem,2vw,1rem);color:var(--mc-muted);}
.mc-cr-end{margin-top:3.5rem;font-family:"Playfair Display",Georgia,serif;font-style:italic;font-weight:600;font-size:clamp(1.5rem,4.5vw,2.4rem);background-image:linear-gradient(90deg,var(--pk),var(--v));-webkit-background-clip:text;background-clip:text;color:transparent;}
.mc-twinkle{position:absolute;font-size:1.6rem;line-height:1;pointer-events:none;animation:mc-twinkle 2.4s ease-in-out infinite;z-index:2;}

/* ---------- people: press pass playfulness ---------- */
.mc-photo {
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  text-align: left;
  -webkit-tap-highlight-color: transparent;
}
.mc-photo:focus-visible{outline:3px solid var(--f);outline-offset:6px;border-radius:18px;}
.mc-photo-frame {
  position: relative;
  display: flex;
  width: 100%;
  max-width: 100%;
  justify-content: center;
  overflow: hidden;
  border-radius: 18px;
  padding: 8px;
  background-image: linear-gradient(135deg,var(--v),var(--f),var(--pk));
  box-shadow: 0 20px 44px -18px color-mix(in srgb,var(--v) 75%,transparent);
  transform: rotate(-2deg);
  transition: transform .45s cubic-bezier(.2,.9,.3,1.4),box-shadow .3s;
}
.mc-photo:hover .mc-photo-frame,.mc-photo:focus-visible .mc-photo-frame{transform:rotate(1.5deg) scale(1.04);box-shadow:0 28px 54px -16px color-mix(in srgb,var(--f) 80%,transparent);}
.mc-photo:active .mc-photo-frame{transform:rotate(0deg) scale(.97);}
.mc-photo-img {
  display: block;
  width: 100%;
  height: clamp(18rem,34vw,24rem);
  object-fit: contain;
  border-radius: 11px;
  background: var(--mc-card);
}
.mc-photo-initials{display:flex;align-items:center;justify-content:center;width:clamp(12rem,40vw,16rem);height:clamp(12rem,40vw,16rem);border-radius:11px;font-size:4.5rem;font-weight:700;color:#fff;background:color-mix(in srgb,#000 25%,transparent);}
.mc-shutter{position:absolute;inset:0;border-radius:inherit;background:#fff;pointer-events:none;animation:mc-flash .5s ease-out forwards;}
.mc-sticker{position:absolute;right:-12px;top:-12px;z-index:3;display:flex;align-items:center;justify-content:center;width:46px;height:46px;border-radius:999px;color:#fff;background-image:linear-gradient(135deg,var(--pk),var(--f));box-shadow:0 8px 20px -6px color-mix(in srgb,var(--pk) 80%,transparent);transform:rotate(12deg);transition:transform .6s cubic-bezier(.2,.9,.3,1.6);}
.mc-photo:hover .mc-sticker,.mc-photo:focus-visible .mc-sticker{transform:rotate(372deg) scale(1.18);}
.mc-photo-hint{display:block;margin-top:.7rem;font:500 12px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.06em;color:var(--pk-t);transition:transform .3s;}
.mc-photo:hover .mc-photo-hint{transform:translateX(4px);}
.mc-snap-burst{position:absolute;left:50%;top:42%;width:0;height:0;pointer-events:none;z-index:6;}
.mc-spark{position:absolute;left:0;top:0;font-size:1.5rem;line-height:1;color:var(--pk);animation:mc-spark .8s ease-out forwards;}
.mc-spark:nth-child(3n+2){color:var(--f);}
.mc-spark:nth-child(3n){color:var(--l);}
.mc-lanyard{position:absolute;left:50%;top:-10px;width:34px;height:40px;border-radius:0 0 6px 6px;background-image:linear-gradient(180deg,var(--pk),var(--f));transform-origin:50% 0;transform:translateX(-50%);animation:mc-sway 4.5s ease-in-out infinite;opacity:.9;}
.mc-pass:hover .mc-press-badge{animation:mc-wiggle .6s ease-in-out;}
.mc-wave-l{display:inline-block;}
.mc-pass:hover .mc-wave-l{animation:mc-wave .7s ease-in-out both;animation-delay:calc(var(--i) * 45ms);}

.mc-pulse-ring{position:absolute;inset:-6px;border:2px solid var(--f);border-radius:999px;opacity:0;animation:mc-ring 2.2s ease-out infinite;pointer-events:none;}

/* ---------- page background ---------- */
.mc-page-bg{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;}
.mc-blob{position:absolute;border-radius:999px;filter:blur(120px);opacity:var(--blob,.16);}
.mc-blob-a{width:560px;height:560px;left:-180px;top:18%;background:var(--v);}
.mc-blob-b{width:520px;height:520px;right:-160px;bottom:6%;background:var(--f);}
.mc-dots{position:absolute;inset:0;background-image:radial-gradient(color-mix(in srgb,var(--ac) 28%,transparent) 1px,transparent 1px);background-size:26px 26px;-webkit-mask-image:radial-gradient(ellipse at center,#000 25%,transparent 85%);mask-image:radial-gradient(ellipse at center,#000 25%,transparent 85%);}
.mc-page-icon{position:absolute;color:var(--ac);opacity:.12;transform:translateY(calc(var(--sp,0) * var(--d,.05) * -1px));}
.mc-vstrip{position:absolute;top:0;bottom:0;width:34px;opacity:.14;background-color:var(--ac);background-repeat:repeat-y;background-size:10px 28px;background-image:linear-gradient(180deg,var(--mc-bg) 0 14px,transparent 14px),linear-gradient(180deg,var(--mc-bg) 0 14px,transparent 14px);background-position:4px 0,calc(100% - 4px) 0;animation:mc-vslide 8s linear infinite;}
.mc-vstrip-l{left:0;}
.mc-vstrip-r{right:0;animation-direction:reverse;}

/* ---------- keyframes ---------- */
@keyframes mc-blink{0%{opacity:1}50%{opacity:.15}}
@keyframes mc-float{0%,100%{transform:translateY(0) rotate(var(--r0,0deg))}50%{transform:translateY(-16px) rotate(calc(var(--r0,0deg) + 6deg))}}
@keyframes mc-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes mc-drift{to{transform:translate(80px,60px) scale(1.2)}}
@keyframes mc-beam{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
@keyframes mc-dust{0%{transform:translateY(0);opacity:0}15%{opacity:.8}100%{transform:translateY(-640px) translateX(40px);opacity:0}}
@keyframes mc-grain{0%{transform:translate(0,0)}20%{transform:translate(-3%,2%)}40%{transform:translate(2%,-3%)}60%{transform:translate(-2%,-1%)}80%{transform:translate(3%,3%)}100%{transform:translate(0,0)}}
@keyframes mc-slide{to{background-position-x:-1200px}}
@keyframes mc-slide-r{from{background-position-x:-1200px}to{background-position-x:0}}
@keyframes mc-vslide{to{background-position-y:280px,280px}}
@keyframes mc-eq{from{transform:scaleY(.15)}to{transform:scaleY(1)}}
@keyframes mc-flash{0%{opacity:.85}100%{opacity:0}}
@keyframes mc-bar-open{from{height:50%}to{height:var(--bar)}}
@keyframes mc-letter{from{opacity:0;transform:translateY(40px) rotate(6deg)}to{opacity:1;transform:none}}
@keyframes mc-spin-in{from{opacity:0;transform:rotate(-180deg) scale(.4)}to{opacity:1;transform:none}}
@keyframes mc-roll{from{transform:translateY(100%);opacity:0}to{transform:none;opacity:1}}
@keyframes mc-clap{0%{transform:rotate(-34deg) translateZ(18px)}45%{transform:rotate(0deg) translateZ(18px)}60%{transform:rotate(-7deg) translateZ(18px)}75%{transform:rotate(0deg) translateZ(18px)}100%{transform:rotate(-16deg) translateZ(18px)}}
@keyframes mc-pop{0%{transform:scale(.4);opacity:0}100%{transform:scale(1);opacity:1}}
@keyframes mc-chip{0%,100%{transform:translateZ(60px) translateY(0)}50%{transform:translateZ(60px) translateY(-9px)}}
@keyframes mc-burst{0%{opacity:0;transform:translateX(-50%) translateY(30px) scale(.5) rotate(-8deg)}25%{opacity:1;transform:translateX(-50%) translateY(0) scale(1.15) rotate(3deg)}100%{opacity:0;transform:translateX(-50%) translateY(-50px) scale(1)}}
@keyframes mc-marquee{to{transform:translateX(-50%)}}
@keyframes mc-sweep{from{transform:translateX(-50%) rotate(-10deg)}to{transform:translateX(-50%) rotate(10deg)}}
@keyframes mc-ring{0%{transform:scale(.95);opacity:.7}100%{transform:scale(1.35);opacity:0}}
@keyframes mc-fade{from{opacity:0}to{opacity:1}}
@keyframes mc-zoom{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}
@keyframes mc-deal{from{opacity:0;transform:translateY(-60px) scale(.85) rotate(-6deg)}to{opacity:1;transform:none}}
@keyframes mc-credits{from{transform:translateY(var(--cr-h,480px))}to{transform:translateY(-100%)}}
@keyframes mc-twinkle{0%,100%{opacity:.15;transform:scale(.6) rotate(0deg)}50%{opacity:1;transform:scale(1.2) rotate(30deg)}}
@keyframes mc-spark{from{opacity:1;transform:rotate(var(--a)) translateX(10px) scale(1)}to{opacity:0;transform:rotate(var(--a)) translateX(110px) scale(.3)}}
@keyframes mc-sway{0%,100%{transform:translateX(-50%) rotate(-5deg)}50%{transform:translateX(-50%) rotate(5deg)}}
@keyframes mc-wiggle{0%,100%{transform:rotate(0)}25%{transform:rotate(-10deg) scale(1.1)}75%{transform:rotate(10deg) scale(1.1)}}
@keyframes mc-wave{0%,100%{transform:translateY(0);color:inherit}40%{transform:translateY(-8px);color:var(--pk)}}

/* ---------- accessibility ---------- */
@media (prefers-reduced-motion: reduce){
  .mc-root *,.mc-root *::before,.mc-root *::after,.mc-portal *{animation-duration:.001ms !important;animation-iteration-count:1 !important;transition-duration:.001ms !important;}
  .mc-reveal{opacity:1;transform:none;}
  .mc-tilt{transform:none !important;}
  .mc-credits{height:auto;-webkit-mask-image:none;mask-image:none;}
  .mc-credits-roll{animation:none !important;transform:none !important;}
}
`;
