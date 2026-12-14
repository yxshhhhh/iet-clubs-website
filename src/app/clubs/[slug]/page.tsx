import MediaClubExperience from "@/app/clubs/MediaClubExperience";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { clubs } from "@/lib/clubs";
import { getClubPageData } from "@/lib/get-club-page-data";
import TechnicalClubExperience from "@/app/clubs/TechnicalClubExperience";
import SportsClubExperience from "@/app/clubs/SportsClubExperience";
import LiteratureClubExperience from "@/app/clubs/LiteratureClubExperience";
import CulturalClubExperience from "@/app/clubs/CulturalClubExperience";
type ClubPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return clubs.map((club) => ({
    slug: club.slug,
  }));
}

export const instant = false;

export default async function ClubPage({ params }: ClubPageProps) {
  const { slug } = await params;

  const club = clubs.find((item) => item.slug === slug);

  if (!club) {
    notFound();
  }

  await connection();

  const {
    profile,
    upcomingEvents,
    pastEvents,
    galleryImages,
  } = await getClubPageData(club.slug);

  if (club.slug === "technical") {
    return (
      <TechnicalClubExperience
        club={club}
        profile={profile}
        upcomingEvents={upcomingEvents}
        pastEvents={pastEvents}
        galleryImages={galleryImages}
      />
    );
  }

  if (club.slug === "sports") {
    return (
      <SportsClubExperience
        club={club}
        profile={profile}
        upcomingEvents={upcomingEvents}
        pastEvents={pastEvents}
        galleryImages={galleryImages}
      />
    );
  }

  if (club.slug === "media") {
    return (
      <MediaClubExperience
        club={club}
        profile={profile}
        upcomingEvents={upcomingEvents}
        pastEvents={pastEvents}
        galleryImages={galleryImages}
      />
    );
  }

  if (club.slug === "literature") {
    return (
      <LiteratureClubExperience
        club={club}
        profile={profile}
        upcomingEvents={upcomingEvents}
        pastEvents={pastEvents}
        galleryImages={galleryImages}
      />
    );
  }

  if (club.slug === "cultural") {
    return (
      <CulturalClubExperience
        club={club}
        profile={profile}
        upcomingEvents={upcomingEvents}
        pastEvents={pastEvents}
        galleryImages={galleryImages}
      />
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <section
        className="px-6 py-16 sm:px-10 sm:py-24 lg:px-16"
        style={{ backgroundColor: club.background }}
      >
        <div className="mx-auto max-w-7xl">
          <a
            href="/clubs"
            className="inline-flex items-center gap-2 text-sm text-[var(--muted)] transition hover:text-[var(--foreground)]"
          >
            <span aria-hidden="true">←</span>
            All clubs
          </a>

          <div className="mt-16 max-w-4xl sm:mt-24">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--muted)]">
              IET · Club {club.number}
            </p>

            <div className="mt-6 flex items-start gap-5">
              <div className="min-w-0 flex-1">
                <h1 className="font-[family-name:var(--font-display)] text-4xl font-medium tracking-tight sm:text-6xl lg:text-7xl">
                  {club.name}
                </h1>

                <p
                  className="mt-5 text-lg font-medium sm:text-xl"
                  style={{ color: club.accent }}
                >
                  {club.tagline}
                </p>
              </div>

              <span
                aria-hidden="true"
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-black/10 text-3xl sm:h-20 sm:w-20 sm:text-4xl"
                style={{ color: club.accent }}
              >
                {club.symbol}
              </span>
            </div>

            <p className="mt-8 max-w-2xl text-base leading-8 text-[var(--muted)] sm:text-lg">
              {club.description}
            </p>

            <a
              href={`/join/apply?club=${club.slug}`}
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#252A2D] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#4D91A4]"
            >
              Join This Club
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 sm:px-10 lg:px-16">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
          More to discover
        </p>

        <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-medium tracking-tight sm:text-4xl">
          Your club story starts here.
        </h2>

        <p className="mt-4 max-w-xl text-base leading-8 text-[var(--muted)]">
          Club events, photographs, activities, and joining information
          will be added as we build the individual club experiences.
        </p>

        <a
          href="/clubs"
          className="mt-8 inline-flex items-center gap-3 rounded-full border border-[var(--stone)] px-5 py-3 text-sm font-medium transition hover:border-[var(--foreground)]"
        >
          Explore all clubs
          <span aria-hidden="true">↗</span>
        </a>
      </section>
    </main>
  );
}
