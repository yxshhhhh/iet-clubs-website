
import Link from "next/link";
import { connection } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

type Event = {
  slug: string;
  title: string;
  category: string;
  description: string;
  event_date: string | null;
  event_time: string | null;
  location: string;
  event_status: string;
};

function formatDate(value: string | null) {
  if (!value) return "Date to be announced";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "Date to be announced";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value: string | null) {
  if (!value) return "Time to be announced";

  const [hours, minutes] = value.split(":");
  const hour = Number(hours);
  const minute = Number(minutes);

  if (
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return "Time to be announced";
  }

  return new Date(2000, 0, 1, hour, minute).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default async function EventsPage() {
  await connection();

  const { data, error } = await supabaseAdmin
    .from("events")
    .select(
      "slug, title, category, description, event_date, event_time, location, event_status"
    )
    .in("event_status", ["upcoming", "completed"])
    .order("event_date", { ascending: true });

  if (error) {
    console.error("Public events query failed:", error.message);
  }

  const events: Event[] = data ?? [];

  const upcomingEvents = events.filter(
    (event) => event.event_status === "upcoming"
  );

  const pastEvents = events.filter(
    (event) => event.event_status === "completed"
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
                    key={event.slug}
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
                        {formatDate(event.event_date)} ·{" "}
                        {formatTime(event.event_time)}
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
                    key={event.slug}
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
                        {formatDate(event.event_date)}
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
