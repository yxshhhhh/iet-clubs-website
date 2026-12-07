
import EventRegistrationForm from "./EventRegistrationForm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

type EventPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

type CampusEvent = {
  slug: string;
  title: string;
  category: string;
  description: string;
  event_date: string | null;
  event_time: string | null;
  location: string;
  registration_status: "open" | "closed";
  event_status: "upcoming" | "completed" | "cancelled" | "archived";
  registration_deadline: string | null;
};

export const instant = false;

function formatDate(value: string | null) {
  if (!value) return "Date to be announced";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "Date to be announced";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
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

export default async function EventPage({ params }: EventPageProps) {
  await connection();

  const { slug } = await params;

  const { data, error } = await supabaseAdmin
    .from("events")
    .select(
      "slug, title, category, description, event_date, event_time, location, registration_status, event_status, registration_deadline"
    )
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error("Event details query failed:", error.message);
    throw new Error("Could not load event details.");
  }

  if (!data) {
    notFound();
  }

  const event = data as CampusEvent;

  if (event.event_status === "archived") {
    notFound();
  }

  const isUpcoming = event.event_status === "upcoming";

  const deadline = event.registration_deadline
    ? new Date(event.registration_deadline).getTime()
    : null;

  const registrationOpen =
    isUpcoming &&
    event.registration_status === "open" &&
    (deadline === null ||
      (Number.isFinite(deadline) && deadline > Date.now()));

  return (
    <main className="min-h-screen bg-[#090C12] px-5 pb-20 pt-32 text-[#F1F1F4] sm:px-8 lg:px-12">
      <section className="mx-auto max-w-5xl">
        <Link
          href="/events"
          className="inline-flex items-center gap-2 text-sm text-[#858990] transition hover:text-[#4D91A4]"
        >
          <span aria-hidden="true">←</span>
          All events
        </Link>

        <div className="mt-12 border-t border-white/15 pt-8 sm:mt-16 sm:pt-12">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#4D91A4]">
            IET · {event.category}
          </p>

          <h1 className="mt-5 max-w-4xl font-display text-4xl font-medium tracking-tight text-[#F1F1F4] sm:text-6xl">
            {event.title}
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-[#858990] sm:text-lg">
            {event.description}
          </p>

          <div
            className={`mt-10 grid gap-6 border-y border-white/15 py-7 ${
              isUpcoming ? "sm:grid-cols-3" : "sm:grid-cols-2"
            }`}
          >
            <div>
              <p className="text-xs uppercase tracking-wider text-[#858990]">
                Date
              </p>
              <p className="mt-2 font-medium text-[#F1F1F4]">
                {formatDate(event.event_date)}
              </p>
            </div>

            {isUpcoming && (
              <div>
                <p className="text-xs uppercase tracking-wider text-[#858990]">
                  Time
                </p>
                <p className="mt-2 font-medium text-[#F1F1F4]">
                  {formatTime(event.event_time)}
                </p>
              </div>
            )}

            <div>
              <p className="text-xs uppercase tracking-wider text-[#858990]">
                Location
              </p>
              <p className="mt-2 font-medium text-[#F1F1F4]">
                {event.location}
              </p>
            </div>
          </div>

          {registrationOpen ? (
            <div className="mt-10 rounded-2xl border border-white/10 bg-[#10141C] p-6 sm:p-8">
              <p className="mb-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#4D91A4]">
                Event registration
              </p>

              <EventRegistrationForm
                eventSlug={event.slug}
                eventTitle={event.title}
              />
            </div>
          ) : isUpcoming ? (
            <div className="mt-10 rounded-2xl border border-white/10 bg-[#10141C] p-6 sm:p-8">
              <p className="text-sm font-medium text-[#858990]">
                Registration is currently closed for this event.
              </p>
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}
