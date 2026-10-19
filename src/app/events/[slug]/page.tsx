
import EventRegistrationForm from "./EventRegistrationForm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { events } from "@/lib/events";

type EventPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return events.map((event) => ({
    slug: event.slug,
  }));
}

export const instant = false;

export default async function EventPage({ params }: EventPageProps) {
  const { slug } = await params;

  const event = events.find((item) => item.slug === slug);

  if (!event) {
    notFound();
  }

  const isUpcoming = event.status === "upcoming";

  return (
    <main className="min-h-screen px-5 pb-20 pt-32 sm:px-8 lg:px-12">
      <section className="mx-auto max-w-5xl">
        <Link
          href="/events"
          className="inline-flex items-center gap-2 text-sm text-[#62686B] transition hover:text-black"
        >
          <span aria-hidden="true">←</span>
          All events
        </Link>

        <div className="mt-12 border-t border-[#E6E2D9] pt-8 sm:mt-16 sm:pt-12">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#4D91A4]">
            IET · {event.category}
          </p>

          <h1 className="mt-5 max-w-4xl font-display text-4xl font-medium tracking-tight sm:text-6xl">
            {event.title}
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-[#62686B] sm:text-lg">
            {event.description}
          </p>

          <div
            className={`mt-10 grid gap-6 border-y border-[#E6E2D9] py-7 ${
              isUpcoming ? "sm:grid-cols-3" : "sm:grid-cols-2"
            }`}
          >
            <div>
              <p className="text-xs uppercase tracking-wider text-[#62686B]">
                Date
              </p>
              <p className="mt-2 font-medium">{event.date}</p>
            </div>

            {isUpcoming && (
              <div>
                <p className="text-xs uppercase tracking-wider text-[#62686B]">
                  Time
                </p>
                <p className="mt-2 font-medium">{event.time}</p>
              </div>
            )}

            <div>
              <p className="text-xs uppercase tracking-wider text-[#62686B]">
                Location
              </p>
              <p className="mt-2 font-medium">{event.location}</p>
            </div>
          </div>

          {isUpcoming && (
            <div className="mt-10 rounded-2xl bg-[#F5F3EE] p-6 sm:p-8">
              <p className="mb-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#4D91A4]">
                Event registration
              </p>

              <EventRegistrationForm
                eventSlug={event.slug}
                eventTitle={event.title}
              />

              <p className="mt-6 text-xs text-[#62686B]">
                This is currently a development sample event. Use test
                information only.
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
