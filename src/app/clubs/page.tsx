import Link from "next/link";
import { clubs } from "@/lib/clubs";

export default function ClubsPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Page introduction */}
      <section className="mx-auto max-w-7xl px-6 pb-12 pt-16 sm:px-10 lg:px-16 lg:pt-24">
        <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">
          IET · Student Life
        </p>

        <div className="grid gap-8 md:grid-cols-[1.4fr_0.6fr] md:items-end">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-5xl font-medium tracking-tight sm:text-6xl lg:text-7xl">
              Find your
              <br />
              <span className="text-[var(--muted)]">people.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-[var(--muted)] sm:text-lg">
              A campus is more than classrooms. Discover the communities,
              ideas, and experiences that make student life at IET unique.
            </p>
          </div>

          <div className="border-l border-[var(--stone)] pl-5 md:justify-self-end md:max-w-xs">
            <p className="text-sm leading-7 text-[var(--muted)]">
              Five communities.
              <br />
              Different perspectives.
              <br />
              One campus to call your own.
            </p>
          </div>
        </div>
      </section>

      {/* Club directory */}
      <section
        aria-labelledby="club-directory-heading"
        className="mx-auto max-w-7xl px-6 pb-20 sm:px-10 lg:px-16"
      >
        <div className="mb-6 flex items-end justify-between border-b border-[var(--stone)] pb-4">
          <h2
            id="club-directory-heading"
            className="text-sm font-semibold uppercase tracking-[0.16em]"
          >
            Explore the clubs
          </h2>

          <span className="text-sm text-[var(--muted)]">
            01 — 05
          </span>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {clubs.map((club) => (
            <Link
              key={club.slug}
              href={`/clubs/${club.slug}`}
              className="group flex min-h-[300px] flex-col overflow-hidden rounded-2xl border border-[var(--stone)] bg-[var(--surface)] transition duration-300 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
            >
              <div
                className="flex flex-1 flex-col p-6 sm:p-7"
                style={{ backgroundColor: club.background }}
              >
                <div className="flex items-start justify-between">
                  <span className="text-xs font-medium tracking-[0.2em] text-[var(--muted)]">
                    CLUB / {club.number}
                  </span>

                  <span
                    aria-hidden="true"
                    className="flex h-12 w-12 items-center justify-center rounded-full border border-black/10 text-2xl"
                    style={{ color: club.accent }}
                  >
                    {club.symbol}
                  </span>
                </div>

                <div className="mt-auto pt-12">
                  <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight sm:text-3xl">
                    {club.name}
                  </h3>

                  <p
                    className="mt-2 text-sm font-medium"
                    style={{ color: club.accent }}
                  >
                    {club.tagline}
                  </p>

                  <p className="mt-4 max-w-sm text-sm leading-7 text-[var(--muted)]">
                    {club.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between px-6 py-4 sm:px-7">
                <span className="text-sm font-medium">Discover this club</span>

                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--stone)] transition group-hover:border-[var(--foreground)]"
                >
                  ↗
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

