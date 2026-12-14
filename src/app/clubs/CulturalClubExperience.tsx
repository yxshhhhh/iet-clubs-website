
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ClubExperienceProps } from "@/lib/clubs";

function getPhotoUrl(path: string | null) {
  if (!path) return null;

  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!baseUrl) return null;

  return `${baseUrl.replace(/\/$/, "")}/storage/v1/object/public/gallery/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

export default function CulturalClubExperience({
  club,
  profile,
  upcomingEvents,
  pastEvents,
  galleryImages,
}: ClubExperienceProps) {
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);

  const photos = galleryImages
    .map((image) => ({
      ...image,
      url: getPhotoUrl(image.storage_path),
    }))
    .filter(
      (image): image is typeof image & { url: string } =>
        image.url !== null
    );

  const closeViewer = () => setActivePhotoIndex(null);

  const showPrevious = () => {
    setActivePhotoIndex((current) =>
      current === null || photos.length === 0
        ? null
        : (current - 1 + photos.length) % photos.length
    );
  };

  const showNext = () => {
    setActivePhotoIndex((current) =>
      current === null || photos.length === 0
        ? null
        : (current + 1) % photos.length
    );
  };

  useEffect(() => {
    if (activePhotoIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeViewer();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activePhotoIndex, photos.length]);

  const hasAbout =
    profile?.about || profile?.mission || profile?.activities;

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

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Club introduction */}
      <section
        className="px-6 py-20 sm:px-10 sm:py-28 lg:px-16"
        style={{ backgroundColor: club.background }}
      >
        <div className="mx-auto max-w-7xl">
          <Link
            href="/clubs"
            className="text-sm text-black/60 transition hover:text-black"
          >
            ← All clubs
          </Link>

          <div className="mt-20 max-w-5xl">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-black/50">
              IET · Club {club.number}
            </p>

            <div className="mt-6 flex items-start gap-5">
              <h1 className="flex-1 text-5xl font-semibold tracking-tight text-black sm:text-7xl">
                {club.name}
              </h1>

              <span
                aria-hidden="true"
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-black/10 text-3xl sm:h-20 sm:w-20 sm:text-4xl"
                style={{ color: club.accent }}
              >
                {club.symbol}
              </span>
            </div>

            <p
              className="mt-6 text-xl font-medium"
              style={{ color: club.accent }}
            >
              {club.tagline}
            </p>

            <p className="mt-6 max-w-2xl leading-8 text-black/65">
              {club.description}
            </p>

            <Link
              href={`/join/apply?club=${club.slug}`}
              className="mt-9 inline-flex rounded-full bg-[#252A2D] px-7 py-3 font-medium text-white transition hover:opacity-80"
            >
              Join this club →
            </Link>
          </div>
        </div>
      </section>

      {/* About */}
      {hasAbout && (
        <section className="mx-auto max-w-7xl px-6 py-16 sm:px-10 lg:px-16">
          <SectionHeading number="01" title="About the club" />

          <div className="mt-8 max-w-3xl space-y-6">
            {profile?.about && (
              <p className="whitespace-pre-line leading-8 text-[var(--muted)]">
                {profile.about}
              </p>
            )}

            {profile?.mission && (
              <div>
                <h3 className="mb-2 text-lg font-semibold" style={{ color: club.accent }}>
                  Our mission
                </h3>
                <p className="whitespace-pre-line leading-8 text-[var(--muted)]">
                  {profile.mission}
                </p>
              </div>
            )}

            {profile?.activities && (
              <div>
                <h3 className="mb-2 text-lg font-semibold" style={{ color: club.accent }}>
                  What we do
                </h3>
                <p className="whitespace-pre-line leading-8 text-[var(--muted)]">
                  {profile.activities}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Mentor and secretary */}
      {(hasMentor || hasSecretary) && (
        <section className="border-y border-[var(--stone)] bg-[var(--surface)] px-6 py-16 sm:px-10 lg:px-16">
          <div className="mx-auto max-w-7xl">
            <SectionHeading
              number="02"
              title="The people behind the club"
            />

            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              {hasMentor && (
                <PersonProfile
                  role="Faculty Mentor"
                  name={profile?.mentor_name ?? null}
                  designation={profile?.mentor_designation ?? null}
                  bio={profile?.mentor_bio ?? null}
                  photoUrl={mentorPhoto}
                />
              )}

              {hasSecretary && (
                <PersonProfile
                  role="Club Secretary"
                  name={profile?.secretary_name ?? null}
                  designation={profile?.secretary_designation ?? null}
                  bio={profile?.secretary_bio ?? null}
                  photoUrl={secretaryPhoto}
                />
              )}
            </div>
          </div>
        </section>
      )}

      {/* Events */}
      <section className="mx-auto max-w-7xl px-6 py-16 sm:px-10 lg:px-16">
        <SectionHeading number="03" title="Club events" />

        <div className="mt-12">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.25em]" style={{ color: club.accent }}>
                What's next
              </p>
              <h3 className="mt-2 text-2xl font-semibold">
                Upcoming events
              </h3>
            </div>

            <span className="rounded-full border border-[var(--stone)] px-4 py-2 text-sm text-[var(--muted)]">
              {upcomingEvents.length} events
            </span>
          </div>

          {upcomingEvents.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2">
              {upcomingEvents.map((event) => (
                <EventCard key={event.slug} event={event} accent={club.accent} />
              ))}
            </div>
          ) : (
            <EventEmptyState message="No upcoming events have been announced yet." />
          )}
        </div>

        <div className="mt-16">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[var(--muted)]">
                From the archives
              </p>
              <h3 className="mt-2 text-2xl font-semibold">
                Past events
              </h3>
            </div>

            <span className="rounded-full border border-[var(--stone)] px-4 py-2 text-sm text-[var(--muted)]">
              {pastEvents.length} events
            </span>
          </div>

          {pastEvents.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2">
              {pastEvents.map((event) => (
                <EventCard key={event.slug} event={event} accent={club.accent} />
              ))}
            </div>
          ) : (
            <EventEmptyState message="Past club events will appear here once they are completed." />
          )}
        </div>
      </section>

      {/* Club gallery */}
      <section className="border-y border-[var(--stone)] bg-[var(--surface)] px-6 py-16 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <SectionHeading number="04" title="Expressions without limits" />

          <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
            <p className="max-w-xl text-sm leading-7 text-[var(--muted)]">
              A collection of performances, celebrations, creative expressions, and shared moments from the{" "}
              {club.name}.
            </p>

            <span className="rounded-full border border-[var(--stone)] px-4 py-2 text-sm text-[var(--muted)]">
              {photos.length} photos
            </span>
          </div>

          {photos.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {photos.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => setActivePhotoIndex(index)}
                  aria-label={`View photo ${index + 1}`}
                  className="group overflow-hidden rounded-2xl border border-[var(--stone)] bg-background text-left transition duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2"
                  style={{ outlineColor: club.accent }}
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[var(--surface)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image.url}
                      alt={
                        image.caption ||
                        `${club.name} photograph ${index + 1}`
                      }
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />

                    <span className="absolute bottom-4 left-4 rounded-full border border-white/20 bg-black/50 px-3 py-1 text-xs text-white backdrop-blur-md">
                      Memory {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  {image.caption && (
                    <div className="p-4">
                      <p className="text-sm leading-6 text-[var(--muted)]">
                        {image.caption}
                      </p>
                    </div>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-2xl border border-dashed border-[var(--stone)] p-12 text-center">
              <p className="text-lg">No photographs added yet.</p>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Club photographs uploaded by the team will appear here.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Full-screen photo viewer */}
      {activePhotoIndex !== null && photos[activePhotoIndex] && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={closeViewer}
        >
          <button
            type="button"
            onClick={closeViewer}
            aria-label="Close photo viewer"
            className="absolute right-5 top-5 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-2xl text-white backdrop-blur-xl transition hover:bg-white/20"
          >
            ×
          </button>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showPrevious();
                }}
                aria-label="Previous photo"
                className="absolute left-3 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/40 text-2xl text-white backdrop-blur-xl transition hover:bg-white/20 sm:left-8 sm:h-14 sm:w-14"
              >
                ‹
              </button>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showNext();
                }}
                aria-label="Next photo"
                className="absolute right-3 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/40 text-2xl text-white backdrop-blur-xl transition hover:bg-white/20 sm:right-8 sm:h-14 sm:w-14"
              >
                ›
              </button>
            </>
          )}

          <div
            className="flex max-h-full max-w-full flex-col items-center justify-center"
            onClick={(event) => event.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={photos[activePhotoIndex].id}
              src={photos[activePhotoIndex].url}
              alt={
                photos[activePhotoIndex].caption ||
                `${club.name} photograph`
              }
              className="max-h-[78vh] max-w-[88vw] rounded-xl object-contain shadow-2xl sm:max-h-[82vh] sm:max-w-[85vw]"
            />

            {photos[activePhotoIndex].caption && (
              <p className="mt-5 max-w-2xl text-center text-sm leading-6 text-white/80 sm:text-base">
                {photos[activePhotoIndex].caption}
              </p>
            )}

            <p className="mt-2 text-xs tracking-[0.2em] text-white/50">
              {String(activePhotoIndex + 1).padStart(2, "0")} /{" "}
              {String(photos.length).padStart(2, "0")}
            </p>
          </div>
        </div>
      )}

      {/* Closing */}
      <section className="px-6 py-20 text-center">
        <p className="text-sm uppercase tracking-[0.25em]" style={{ color: club.accent }}>
          Make every moment count
        </p>

        <h2 className="mt-5 text-3xl font-semibold sm:text-5xl">
          Ready to take the stage?
        </h2>

        <Link
          href={`/join/apply?club=${club.slug}`}
          className="mt-8 inline-flex rounded-full px-7 py-3 font-medium text-white transition hover:opacity-80"
          style={{ backgroundColor: club.accent }}
        >
          Apply to join →
        </Link>
      </section>
    </main>
  );
}

function PersonProfile({
  role,
  name,
  designation,
  bio,
  photoUrl,
}: {
  role: string;
  name: string | null;
  designation: string | null;
  bio: string | null;
  photoUrl: string | null;
}) {
  return (
    <article className="rounded-2xl border border-[var(--stone)] bg-background p-6 sm:p-8">
      {photoUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoUrl}
          alt={name || role}
          className="mb-6 h-40 w-40 rounded-xl object-cover"
        />
      )}

      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
        {role}
      </p>

      {name && <h3 className="mt-3 text-xl font-semibold">{name}</h3>}

      {designation && (
        <p className="mt-1 text-sm text-[var(--muted)]">{designation}</p>
      )}

      {bio && (
        <p className="mt-5 whitespace-pre-line text-sm leading-7 text-[var(--muted)]">
          {bio}
        </p>
      )}
    </article>
  );
}

function EventCard({
  event,
  accent,
}: {
  event: ClubExperienceProps["upcomingEvents"][number];
  accent: string;
}) {
  const formattedDate = event.event_date
    ? new Date(`${event.event_date}T00:00:00`).toLocaleDateString(
        "en-IN",
        {
          day: "numeric",
          month: "long",
          year: "numeric",
        }
      )
    : "Date to be announced";

  return (
    <article className="group overflow-hidden rounded-2xl border border-[var(--stone)] bg-background transition duration-300 hover:-translate-y-1">
      {event.poster_url ? (
        <div className="aspect-[16/9] overflow-hidden bg-[var(--surface)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={event.poster_url}
            alt={`${event.title} poster`}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </div>
      ) : (
        <div
          className="flex aspect-[16/9] items-center justify-center"
          style={{ backgroundColor: `${accent}18` }}
        >
          <span className="text-5xl font-semibold" style={{ color: accent }}>
            {event.title.charAt(0).toUpperCase()}
          </span>
        </div>
      )}

      <div className="p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span
            className="rounded-full px-3 py-1 text-xs"
            style={{ color: accent, backgroundColor: `${accent}18` }}
          >
            {event.category}
          </span>

          <span className="text-xs text-[var(--muted)]">
            {event.event_status === "upcoming" ? "Upcoming" : "Completed"}
          </span>
        </div>

        <h4 className="mt-5 text-xl font-semibold transition" style={{ ["--club-accent" as string]: accent }}>
          {event.title}
        </h4>

        <p className="mt-3 line-clamp-3 text-sm leading-7 text-[var(--muted)]">
          {event.description}
        </p>

        <div className="mt-6 space-y-2 border-t border-[var(--stone)] pt-5 text-sm text-[var(--muted)]">
          <p>◷ {formattedDate}</p>
          {event.event_time && <p>◴ {event.event_time}</p>}
          {event.location && <p>⌖ {event.location}</p>}
        </div>

        <Link
          href={`/events/${event.slug}`}
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium transition hover:gap-3"
          style={{ color: accent }}
        >
          Explore event <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}

function EventEmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--stone)] bg-[var(--surface)] px-6 py-12 text-center">
      <p className="text-[var(--muted)]">{message}</p>
    </div>
  );
}

function SectionHeading({
  number,
  title,
}: {
  number: string;
  title: string;
}) {
  return (
    <div>
      <p className="text-xs tracking-[0.25em] text-[var(--muted)]">
        {number}
      </p>

      <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">
        {title}
      </h2>
    </div>
  );
}
