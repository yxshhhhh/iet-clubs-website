
import Link from "next/link";
import { clubs } from "@/lib/clubs";

export default function JoinPage() {
  return (
    <main className="min-h-screen px-5 pb-20 pt-32 sm:px-8 lg:px-12">
      <section className="mx-auto max-w-7xl">
        <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-[#4D91A4]">
          IET · Find Your Community
        </p>

        <h1 className="max-w-4xl font-display text-5xl font-medium tracking-tight sm:text-7xl">
          Find your people.
          <br />
          Find your club.
        </h1>

        <p className="mt-6 max-w-2xl text-base leading-8 text-[#62686B] sm:text-lg">
          Explore the clubs at IET and discover a place to learn,
          create, compete, and connect with other students.
        </p>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {clubs.map((club) => (
            <article
              key={club.slug}
              className="rounded-2xl p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-8"
              style={{ backgroundColor: club.background }}
            >
              <span
                aria-hidden="true"
                className="flex h-14 w-14 items-center justify-center rounded-full border border-black/10 text-3xl"
                style={{ color: club.accent }}
              >
                {club.symbol}
              </span>

              <p className="mt-7 text-xs font-semibold uppercase tracking-[0.2em] text-[#62686B]">
                Club {club.number}
              </p>

              <h2 className="mt-3 text-2xl font-medium tracking-tight">
                {club.name}
              </h2>

              <p
                className="mt-3 text-sm font-medium"
                style={{ color: club.accent }}
              >
                {club.tagline}
              </p>

              <p className="mt-4 text-sm leading-7 text-[#62686B]">
                {club.description}
              </p>

              <Link
                href={`/clubs/${club.slug}`}
                className="mt-7 inline-flex items-center gap-2 text-sm font-medium transition hover:opacity-70"
                style={{ color: club.accent }}
              >
                Explore club <span aria-hidden="true">↗</span>
              </Link>
            </article>
          ))}
        </div>

        <section className="mt-16 border-t border-[#E6E2D9] pt-10">
          <h2 className="text-2xl font-medium tracking-tight sm:text-3xl">
            Ready to join?
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#62686B] sm:text-base">
            The online club application process will be available
            here once the registration system is connected. For now,
            explore the clubs to learn more about them.
          </p>

          <p className="mt-4 text-xs leading-6 text-[#62686B]">
            Club joining is not active yet. No application is submitted
            from this page.
          </p>
        </section>
      </section>
    </main>
  );
}
