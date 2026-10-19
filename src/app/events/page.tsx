
import Link from "next/link";
import { events } from "@/lib/events";

export default function EventsPage() {
  const upcomingEvents = events.filter(
    (event) => event.status === "upcoming"
  );

  const pastEvents = events.filter(
    (event) => event.status === "past"
  );

  return (
    <main className="min-h-screen px-5 pb-20 pt-32 sm:px-8 lg:px-12">
      <section className="mx-auto max-w-7xl">
        <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-[#4D91A4]">
          IET · Campus Life
        </p>

        <h1 className="font-display text-5xl font-medium tracking-tight sm:text-7xl">
          Moments that
          <br />
          bring us together.
        </h1>

        <p className="mt-6 max-w-xl text-base leading-8 text-[#62686B] sm:text-lg">
          Discover events, explore new experiences, and find
          opportunities to participate in campus life.
        </p>

        {/* Upcoming events */}
        <section className="mt-16" aria-labelledby="upcoming-title">
          <div className="border-t border-[#E6E2D9] pt-6">
            <h2
              id="upcoming-title"
              className="text-2xl font-medium tracking-tight sm:text-3xl"
            >
              Upcoming events
            </h2>

            {upcomingEvents.length === 0 ? (
              <p className="mt-5 text-sm leading-7 text-[#62686B]">
                No upcoming events have been published yet.
                Check back soon for campus updates.
              </p>
            ) : (
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {upcomingEvents.map((event) => (
                  <Link
                    key={event.id}
                    href={`/events/${event.slug}`}
                    className="group block rounded-2xl border border-[#E6E2D9] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#4D91A4] hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4D91A4]"
                  >
                    <article>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#4D91A4]">
                        {event.category}
                      </p>

                      <h3 className="mt-3 text-xl font-medium transition group-hover:text-[#4D91A4]">
                        {event.title}
                      </h3>

                      <p className="mt-3 text-sm leading-6 text-[#62686B]">
                        {event.description}
                      </p>

                      <p className="mt-4 text-sm text-[#62686B]">
                        {event.date} · {event.time}
                      </p>

                      <p className="mt-1 text-sm text-[#62686B]">
                        {event.location}
                      </p>

                      <p className="mt-5 text-sm font-medium text-[#4D91A4]">
                        View event <span aria-hidden="true">↗</span>
                      </p>
                    </article>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Past events */}
        <section className="mt-16" aria-labelledby="past-title">
          <div className="border-t border-[#E6E2D9] pt-6">
            <h2
              id="past-title"
              className="text-2xl font-medium tracking-tight sm:text-3xl"
            >
              Past events
            </h2>

            {pastEvents.length === 0 ? (
              <p className="mt-5 text-sm leading-7 text-[#62686B]">
                Past event highlights will appear here.
              </p>
            ) : (
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {pastEvents.map((event) => (
                  <Link
                    key={event.id}
                    href={`/events/${event.slug}`}
                    className="group block rounded-2xl border border-[#E6E2D9] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#4D91A4] hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4D91A4]"
                  >
                    <article>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#4D91A4]">
                        {event.category}
                      </p>

                      <h3 className="mt-3 text-xl font-medium transition group-hover:text-[#4D91A4]">
                        {event.title}
                      </h3>

                      <p className="mt-3 text-sm leading-6 text-[#62686B]">
                        {event.description}
                      </p>

                      <p className="mt-4 text-sm text-[#62686B]">
                        {event.date}
                      </p>

                      <p className="mt-1 text-sm text-[#62686B]">
                        {event.location}
                      </p>

                      <p className="mt-5 text-sm font-medium text-[#4D91A4]">
                        View event <span aria-hidden="true">↗</span>
                      </p>
                    </article>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </section>
    </main>
  );
}
