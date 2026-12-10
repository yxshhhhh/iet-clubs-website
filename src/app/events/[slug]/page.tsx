
import EventRegistrationForm from "./EventRegistrationForm";
import EventMotion from "./EventMotion";
import EventStarfield from "./EventStarfield";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import GalleryGrid, { type GalleryPhoto } from "@/app/gallery/GalleryGrid";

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
  rules: string | null;
  poster_url: string | null;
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

  if (Number.isNaN(date.getTime())) return "Date to be announced";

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
      "slug, title, category, description, rules, poster_url, event_date, event_time, location, registration_status, event_status, registration_deadline",
    )
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error("Event details query failed:", error.message);
    throw new Error("Could not load event details.");
  }

  if (!data) notFound();

  const event = data as CampusEvent;

  if (event.event_status === "archived") notFound();

  const isUpcoming = event.event_status === "upcoming";
  const isPastEvent = event.event_status === "completed";

  let galleryImages: GalleryPhoto[] = [];

  if (isPastEvent) {
    const { data: galleryRecords, error: galleryError } =
      await supabaseAdmin
        .from("gallery_images")
        .select("id, caption, storage_path")
        .eq("event_slug", event.slug)
        .order("created_at", { ascending: false });

    if (galleryError) {
      console.error("Event gallery loading failed:", galleryError.message);
    }

    galleryImages = (galleryRecords ?? []).map((image) => {
      const { data: publicData } = supabaseAdmin.storage
        .from("gallery")
        .getPublicUrl(image.storage_path);

      return {
        id: image.id,
        caption: image.caption,
        publicUrl: publicData.publicUrl,
      };
    });
  }

  const deadline = event.registration_deadline
    ? new Date(event.registration_deadline).getTime()
    : null;

  const registrationOpen =
    isUpcoming &&
    event.registration_status === "open" &&
    (deadline === null ||
      (Number.isFinite(deadline) && deadline > Date.now()));

  const statusLabel = isUpcoming
    ? "Upcoming event"
    : isPastEvent
      ? "Completed"
      : "Cancelled";

  return (
    <EventMotion>
      <main className="event-world relative min-h-screen overflow-hidden bg-[#050811] text-[#F4F5F6]">
        <EventStarfield />

        <style>{`
          .event-world {
            --event-accent: #80D8FF;
            --event-blue: #579BFF;
            --event-violet: #B69AFF;
            isolation: isolate;
          }

          /* Fixed galaxy background */
          .event-world::before {
            content: "";
            position: fixed;
            inset: 0;
            pointer-events: none;
            z-index: -2;
            background:
              linear-gradient(
                180deg,
                rgba(3, 7, 19, 0.78),
                rgba(5, 8, 22, 0.82) 55%,
                rgba(5, 8, 17, 0.94)
              ),
              url("/images/space-background.webp") center center / cover no-repeat;
          }

          /* Subtle electric colour atmosphere */
          .event-world::after {
            content: "";
            position: fixed;
            inset: 0;
            pointer-events: none;
            z-index: -1;
            background:
              radial-gradient(
                ellipse at 12% 18%,
                rgba(52, 130, 255, 0.12),
                transparent 38%
              ),
              radial-gradient(
                ellipse at 88% 42%,
                rgba(157, 91, 255, 0.12),
                transparent 35%
              ),
              radial-gradient(
                ellipse at 50% 95%,
                rgba(255, 91, 184, 0.07),
                transparent 38%
              );
            animation: eventColourShift 16s ease-in-out infinite alternate;
          }

          @keyframes eventColourShift {
            from {
              opacity: 0.65;
              transform: scale(1);
            }
            to {
              opacity: 1;
              transform: scale(1.08);
            }
          }

          @keyframes eventFloat {
            0%, 100% {
              transform: translateY(0);
            }
            50% {
              transform: translateY(-9px);
            }
          }

          /* One-time blue light sweep */
          @keyframes eventTitleShimmer {
            from {
              background-position: 100% center;
            }
            to {
              background-position: 0% center;
            }
          }

          .event-kicker {
            color: #80D8FF;
            text-shadow: 0 0 18px rgba(80, 190, 255, 0.38);
          }

          /* Blue-only title gradient */
          .event-title {
            display: block;
            width: fit-content;
            max-width: 100%;
            background-image: linear-gradient(
              110deg,
              #ffffff 15%,
              #ffffff 32%,
              #80D8FF 48%,
              #ffffff 64%,
              #ffffff 82%
            );
            background-size: 250% 100%;
            background-position: 100% center;
            background-clip: text;
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            color: #ffffff;
            opacity: 1 !important;
            filter: none !important;
            animation: eventTitleShimmer 2.8s ease-out 0.3s 1 both;
          }

          .event-title-period {
            -webkit-text-fill-color: #80D8FF;
            color: #80D8FF;
            background: none;
            text-shadow: 0 0 22px rgba(128, 216, 255, 0.45);
          }

          /* Poster hover */
          .event-poster img {
            transition:
              transform 0.8s cubic-bezier(.2,.7,.2,1),
              filter 0.8s ease;
          }

          .event-poster:hover img {
            transform: scale(1.025);
            filter:
              drop-shadow(0 20px 35px rgba(80, 180, 255, 0.16))
              drop-shadow(0 0 25px rgba(166, 113, 255, 0.12));
          }

          /* Electric detail cards */
          .event-info {
            position: relative;
            overflow: hidden;
            border: 1px solid transparent;
            background:
              linear-gradient(
                rgba(8, 14, 29, 0.94),
                rgba(8, 14, 29, 0.94)
              ) padding-box,
              linear-gradient(
                135deg,
                rgba(128, 216, 255, 0.30),
                rgba(128, 216, 255, 0.08),
                rgba(182, 154, 255, 0.28)
              ) border-box;
            transition:
              transform 0.4s cubic-bezier(.2,.7,.2,1),
              box-shadow 0.4s ease;
          }

          .event-info::after {
            content: "";
            position: absolute;
            top: 0;
            left: -100%;
            width: 65%;
            height: 1px;
            background: linear-gradient(
              90deg,
              transparent,
              #80D8FF,
              #C5A3FF,
              transparent
            );
            transition: left 0.7s ease;
          }

          .event-info:hover {
            transform: translateY(-7px);
            box-shadow:
              0 12px 40px rgba(44, 130, 255, 0.10),
              0 0 25px rgba(182, 154, 255, 0.08);
          }

          .event-info:hover::after {
            left: 130%;
          }

          .event-info-icon {
            transition:
              transform 0.35s ease,
              color 0.35s ease,
              filter 0.35s ease;
          }

          .event-info:hover .event-info-icon {
            transform: scale(1.18) rotate(-8deg);
            color: #80D8FF;
            filter: drop-shadow(0 0 10px rgba(128, 216, 255, 0.7));
          }

          .event-scroll-cue {
            animation: eventFloat 2.8s ease-in-out infinite;
          }

          .event-outline-link {
            border-color: rgba(128, 216, 255, 0.28);
            transition:
              border-color 0.3s ease,
              background 0.3s ease,
              color 0.3s ease,
              box-shadow 0.3s ease;
          }

          .event-outline-link:hover {
            border-color: rgba(128, 216, 255, 0.75);
            background: rgba(128, 216, 255, 0.09);
            color: #fff;
            box-shadow: 0 0 25px rgba(80, 170, 255, 0.12);
          }

          .event-rules-summary {
            list-style: none;
          }

          .event-rules-summary::-webkit-details-marker {
            display: none;
          }

          @media (prefers-reduced-motion: reduce) {
            .event-world *,
            .event-world::before,
            .event-world::after {
              animation: none !important;
              transition: none !important;
              scroll-behavior: auto !important;
            }

            .event-title {
              background-position: center;
              -webkit-text-fill-color: #ffffff;
              color: #ffffff;
            }

            .event-title-period {
              -webkit-text-fill-color: #80D8FF;
              color: #80D8FF;
            }
          }
        `}</style>

        <div className="relative z-10">
          {/* Opening scene */}
          <section className="relative flex min-h-[64svh] flex-col px-5 pb-12 pt-24 sm:px-8 sm:pt-28 lg:px-12">
            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col">
              <Link
                href="/events"
                data-reveal
                className="event-reveal event-outline-link inline-flex w-fit items-center gap-3 rounded-full border px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-white/65"
              >
                <span>←</span>
                All events
              </Link>

              <div className="mt-16 max-w-5xl pb-8 sm:mt-20">
                <div
                  data-reveal
                  className="event-reveal flex flex-wrap items-center gap-4"
                >
                  <span className="event-kicker text-xs font-medium uppercase tracking-[0.28em]">
                    IET · {event.category}
                  </span>

                  <span className="h-px w-10 bg-white/30" />

                  <span className="text-[10px] uppercase tracking-[0.2em] text-white/50">
                    {statusLabel}
                  </span>
                </div>

                <h1 className="event-title mt-7 max-w-5xl text-5xl font-medium leading-[1.04] tracking-[-0.055em] sm:text-6xl lg:text-8xl">
                  {event.title}
                  <span className="event-title-period">.</span>
                </h1>

                <p
                  data-reveal
                  className="event-reveal event-reveal-delay-2 mt-7 max-w-xl text-sm leading-8 text-white/60 sm:text-base"
                >
                  {isUpcoming
                    ? "A new experience is waiting. Explore what's ahead."
                    : isPastEvent
                      ? "Every experience leaves a story. Take a look back."
                      : "This event has been cancelled."}
                </p>

                <div
                  data-reveal
                  className="event-reveal event-reveal-delay-3 mt-10 flex items-center gap-4 text-[10px] uppercase tracking-[0.2em] text-white/45"
                >
                  <span className="event-scroll-cue text-lg text-[#80D8FF]">
                    ↓
                  </span>
                  Scroll to explore
                </div>
              </div>
            </div>
          </section>

          {/* Poster */}
          {event.poster_url && (
            <section className="px-5 py-8 sm:px-8 lg:px-12">
              <div
                data-reveal
                className="event-reveal event-poster mx-auto flex max-w-6xl justify-center"
              >
                <img
                  src={event.poster_url}
                  alt={`${event.title} event poster`}
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  className="block h-auto max-h-[82vh] max-w-full object-contain"
                />
              </div>
            </section>
          )}

          {/* Event introduction */}
          <section className="mx-auto grid max-w-7xl gap-12 px-5 py-24 sm:px-8 sm:py-32 md:grid-cols-[.8fr_1.2fr] lg:px-12">
            <div data-reveal className="event-reveal">
              <p className="event-kicker text-xs font-medium uppercase tracking-[0.24em]">
                01 / The experience
              </p>

              <h2 className="mt-6 max-w-md text-3xl font-medium leading-tight tracking-[-0.05em] sm:text-5xl">
                More than just an event.
              </h2>
            </div>

            <div
              data-reveal
              className="event-reveal event-reveal-delay-1 self-end"
            >
              <p className="whitespace-pre-line text-base leading-8 text-white/65 sm:text-lg sm:leading-9">
                {event.description ||
                  "More information about this event will be announced soon."}
              </p>
            </div>
          </section>

          {/* Event details */}
          <section className="border-y border-white/10 bg-white/[0.015] px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
            <div className="mx-auto max-w-7xl">
              <div data-reveal className="event-reveal mb-12">
                <p className="event-kicker text-xs font-medium uppercase tracking-[0.24em]">
                  02 / Make a note
                </p>

                <h2 className="mt-5 text-3xl font-medium tracking-[-0.05em] sm:text-5xl">
                  The important details.
                </h2>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    number: "01",
                    label: "Date",
                    value: formatDate(event.event_date),
                    symbol: "◷",
                  },
                  {
                    number: "02",
                    label: "Time",
                    value: formatTime(event.event_time),
                    symbol: "◴",
                  },
                  {
                    number: "03",
                    label: "Location",
                    value: event.location || "Venue to be announced",
                    symbol: "⌖",
                  },
                  {
                    number: "04",
                    label: "Registration",
                    value: registrationOpen ? "Open" : "Closed",
                    symbol: "↗",
                  },
                ].map((detail) => (
                  <div
                    key={detail.number}
                    data-reveal
                    className="event-reveal event-info rounded-2xl p-6 sm:p-7"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] tracking-[0.2em] text-white/35">
                        {detail.number}
                      </span>

                      <span className="event-info-icon text-2xl text-white/55">
                        {detail.symbol}
                      </span>
                    </div>

                    <p className="mt-9 text-[10px] font-medium uppercase tracking-[0.2em] text-white/45">
                      {detail.label}
                    </p>

                    <p
                      className={`mt-3 text-base font-medium leading-7 ${
                        detail.label === "Registration" && registrationOpen
                          ? "text-[#80D8FF]"
                          : "text-white"
                      }`}
                    >
                      {detail.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Rules */}
          {event.rules?.trim() && (
            <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
              <div className="grid gap-10 md:grid-cols-[.8fr_1.2fr]">
                <div data-reveal className="event-reveal">
                  <p className="event-kicker text-xs font-medium uppercase tracking-[0.24em]">
                    03 / Before you begin
                  </p>

                  <h2 className="mt-5 max-w-sm text-3xl font-medium leading-tight tracking-[-0.05em] sm:text-5xl">
                    A few things to keep in mind.
                  </h2>
                </div>


                <div
                  data-reveal
                  className="event-reveal event-reveal-delay-1"
                >
                  <details className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] transition-all duration-300 hover:border-[#80D8FF]/30 hover:bg-white/[0.04]">
                    <summary className="event-rules-summary flex cursor-pointer items-center justify-between gap-5 px-5 py-5 sm:px-7 sm:py-6">
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#80D8FF]/70">
                          Event guidelines
                        </p>

                        <p className="mt-2 text-base font-medium tracking-tight text-white transition-colors group-hover:text-[#80D8FF] sm:text-lg">
                          Read the event rules
                        </p>
                      </div>

                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#80D8FF]/25 bg-[#80D8FF]/[0.05] text-lg text-[#80D8FF] transition-all duration-300 group-hover:border-[#80D8FF]/60 group-hover:bg-[#80D8FF]/10 group-open:rotate-180">
                        ↓
                      </span>
                    </summary>

                    <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 group-open:grid-rows-[1fr]">
                      <div className="overflow-hidden">
                        <div className="mx-5 border-t border-white/10 pt-5 pb-6 sm:mx-7">
                          <div className="whitespace-pre-line text-sm leading-8 text-white/65 sm:text-base">
                            {event.rules}
                          </div>
                        </div>
                      </div>
                    </div>
                  </details>
                </div>

              </div>
            </section>
          )}

          {/* Past event memories */}
          {isPastEvent && (
            <section className="border-t border-white/10 px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
              <div className="mx-auto max-w-7xl">
                <div data-reveal className="event-reveal mb-12">
                  <p className="event-kicker text-xs font-medium uppercase tracking-[0.24em]">
                    {event.rules?.trim() ? "04" : "03"} / The memories
                  </p>

                  <h2 className="mt-5 text-3xl font-medium tracking-[-0.05em] sm:text-5xl">
                    Moments from this event.
                  </h2>

                  <p className="mt-5 max-w-xl text-sm leading-8 text-white/50">
                    A collection of moments captured during {event.title}.
                  </p>
                </div>

                <div data-reveal className="event-reveal event-reveal-delay-1">
                  <GalleryGrid images={galleryImages} />
                </div>
              </div>
            </section>
          )}

          {/* One registration form at the end */}
          {registrationOpen && (
            <section
              id="registration"
              className="relative overflow-hidden border-t border-white/10 px-5 py-24 sm:px-8 sm:py-32 lg:px-12"
            >
              <div className="pointer-events-none absolute left-1/2 top-1/2 h-[35rem] w-[35rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#80D8FF]/[0.07] blur-[110px]" />

              <div className="relative mx-auto max-w-3xl">
                <div data-reveal className="event-reveal text-center">
                  <p className="event-kicker text-xs font-medium uppercase tracking-[0.24em]">
                    The next step
                  </p>

                  <h2 className="mt-6 text-4xl font-medium leading-tight tracking-[-0.05em] sm:text-6xl">
                    Be part of the experience.
                  </h2>

                  <p className="mx-auto mt-6 max-w-lg text-sm leading-8 text-white/55">
                    Fill in your details below to register for {event.title}.
                    We look forward to seeing you there.
                  </p>
                </div>

                <div
                  data-reveal
                  className="event-reveal event-reveal-delay-1 mt-14 rounded-2xl border border-white/10 bg-[#0B101B]/90 p-6 sm:p-10"
                >
                  <EventRegistrationForm
                    eventSlug={event.slug}
                    eventTitle={event.title}
                  />
                </div>
              </div>
            </section>
          )}

          {isUpcoming && !registrationOpen && (
            <section className="border-t border-white/10 px-5 py-20 text-center sm:px-8">
              <p className="text-xs uppercase tracking-[0.2em] text-white/45">
                Registration update
              </p>

              <h2 className="mt-4 text-2xl font-medium">
                Registration is currently closed.
              </h2>
            </section>
          )}

          {/* Footer */}
          <footer className="border-t border-white/10 px-5 py-8 sm:px-8 lg:px-12">
            <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <Link href="/" className="text-sm font-medium tracking-wide">
                IET Clubs
              </Link>

              <p className="text-xs text-white/40">
                Different passions. One community.
              </p>

              <Link
                href="/events"
                className="event-outline-link inline-flex w-fit items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs text-white/65"
              >
                Explore more events ↗
              </Link>
            </div>
          </footer>
        </div>
      </main>
    </EventMotion>
  );
}
