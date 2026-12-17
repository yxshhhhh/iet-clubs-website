
import EventRegistrationForm from "./EventRegistrationForm";
import EventMotion from "./EventMotion";

import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import GalleryGrid, { type GalleryPhoto } from "@/app/gallery/GalleryGrid";
import { EventFX, EventHero } from "./EventInteractive";
import type { CSSProperties } from "react";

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

function hhmm(value: string | null) {
  return value && /^\d{2}:\d{2}/.test(value) ? value.slice(0, 5) : null;
}

/* Google Calendar link. Floating local time, pinned to Asia/Kolkata.
   No end time is stored, so timed events default to two hours. */
function buildCalendarUrl(event: CampusEvent) {
  if (!event.event_date) return null;

  const pad = (n: number) => String(n).padStart(2, "0");
  const stamp = (d: Date) =>
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  const time = hhmm(event.event_time);

  let dates: string;

  if (time) {
    const start = new Date(`${event.event_date}T${time}:00`);
    if (Number.isNaN(start.getTime())) return null;
    const end = new Date(start.getTime() + 2 * 3600000);
    const clock = (d: Date) => `${pad(d.getHours())}${pad(d.getMinutes())}00`;
    dates = `${stamp(start)}T${clock(start)}/${stamp(end)}T${clock(end)}`;
  } else {
    const start = new Date(`${event.event_date}T00:00:00`);
    if (Number.isNaN(start.getTime())) return null;
    const next = new Date(start.getTime() + 86400000);
    dates = `${stamp(start)}/${stamp(next)}`;
  }

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates,
    details: event.description?.slice(0, 500) ?? "",
    location: `${event.location || "IET"}, IET Udaipur`,
    ctz: "Asia/Kolkata",
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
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

  const status: "upcoming" | "completed" | "cancelled" = isUpcoming
    ? "upcoming"
    : isPastEvent
      ? "completed"
      : "cancelled";

  const dateObj = event.event_date
    ? new Date(`${event.event_date}T00:00:00`)
    : null;
  const validDate = dateObj && !Number.isNaN(dateObj.getTime()) ? dateObj : null;
  const day = validDate ? String(validDate.getDate()) : null;
  const month = validDate
    ? validDate.toLocaleDateString("en-IN", { month: "short" })
    : null;
  const weekday = validDate
    ? validDate.toLocaleDateString("en-IN", { weekday: "short" })
    : null;

  const startsAt =
    isUpcoming && validDate
      ? `${event.event_date}T${hhmm(event.event_time) ?? "00:00"}:00+05:30`
      : null;

  const calendarUrl = isUpcoming ? buildCalendarUrl(event) : null;

  const tagline = isUpcoming
    ? "A new experience is waiting. Explore what's ahead."
    : isPastEvent
      ? "Every experience leaves a story. Take a look back."
      : "This event has been cancelled.";

  const ruleLines = (event.rules ?? "")
    .split("\n")
    .map((line) => line.replace(/^\s*(?:[-•*]|\d+[.)])\s*/, "").trim())
    .filter(Boolean);

  const tickerItems = [
    event.category,
    event.title,
    formatDate(event.event_date),
    formatTime(event.event_time),
    event.location || "Venue to be announced",
    registrationOpen ? "Registration open" : statusLabel,
  ];
  const tickerSymbols = ["✳", "✦", "◈", "✧", "↗", "✳"];
  const tickerColors = ["#80D8FF", "#B69AFF", "#579BFF", "#80D8FF", "#B69AFF", "#579BFF"];

  const details = [
    { number: "01", label: "Date", value: formatDate(event.event_date), symbol: "◷", color: "#80D8FF" },
    { number: "02", label: "Time", value: formatTime(event.event_time), symbol: "◴", color: "#579BFF" },
    { number: "03", label: "Location", value: event.location || "Venue to be announced", symbol: "⌖", color: "#B69AFF" },
    { number: "04", label: "Registration", value: registrationOpen ? "Open" : "Closed", symbol: "↗", color: registrationOpen ? "#80D8FF" : "#9AA4B2" },
  ];

  return (
    <EventMotion>
      <main className="event-world relative min-h-screen overflow-hidden bg-transparent text-[#F4F5F6]">


        <style>{`
          .event-world {
            --event-accent: #80D8FF;
            --event-blue: #579BFF;
            --event-violet: #B69AFF;
            isolation: isolate;
          }

          .event-clear-bar {
            background: transparent !important;
            background-color: transparent !important;
            backdrop-filter: none !important;
            -webkit-backdrop-filter: none !important;
            border: none !important;
            box-shadow: none !important;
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

          /* ---------- Redesign additions ---------- */
          .ev-progress {
            position: fixed; left: 0; top: 0; height: 3px; width: 100%; z-index: 60;
            transform-origin: 0 50%; transform: scaleX(0); pointer-events: none;
            background: linear-gradient(90deg, #80D8FF, #B69AFF);
            box-shadow: 0 0 14px rgba(128, 216, 255, 0.7);
          }
          .ev-trail {
            position: fixed; z-index: 70; pointer-events: none; font-size: 14px; line-height: 1;
            text-shadow: 0 0 12px currentColor;
            animation: evTrail 0.95s ease-out forwards;
          }
          @keyframes evTrail {
            from { opacity: 0.9; transform: translate(-50%, -50%) scale(1); }
            to { opacity: 0; transform: translate(calc(-50% + var(--tx)), calc(-50% + 50px)) rotate(160deg) scale(0.2); }
          }
          .ev-glass {
            border: 1px solid rgba(255, 255, 255, 0.16);
            background: rgba(5, 8, 17, 0.66);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
          }
          .ev-legible { text-shadow: 0 1px 2px rgba(5, 8, 17, 0.95), 0 2px 16px rgba(5, 8, 17, 0.9); }
          .ev-enter { animation: evEnter 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
          @keyframes evEnter { from { opacity: 0; transform: translateY(18px); } }
          .ev-float { animation: eventFloat 6s ease-in-out infinite; }
          .ev-bob { animation: eventFloat 5s ease-in-out infinite; }
          .ev-par {
            translate: calc(var(--px, 0) * var(--d, 0) * 1px) calc(var(--py, 0) * var(--d, 0) * 1px);
            transition: translate 0.45s cubic-bezier(0.2, 0.8, 0.2, 1);
          }
          .ev-orbit-a { animation: evSpin 42s linear infinite; }
          .ev-orbit-b { animation: evSpin 32s linear infinite reverse; }
          @keyframes evSpin { to { transform: rotate(360deg); } }
          .ev-ticker { animation: evTicker 34s linear infinite; }
          .ev-ticker:hover { animation-play-state: paused; }
          @keyframes evTicker { to { transform: translateX(-50%); } }
          .ev-poster {
            transform: perspective(1000px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
            transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
            cursor: zoom-in;
          }
          .ev-poster:hover { transition: transform 80ms linear; }
          .ev-glare {
            background: radial-gradient(circle at var(--gx, 50%) var(--gy, 50%), rgba(255, 255, 255, 0.22), transparent 45%);
            opacity: 0; transition: opacity 0.3s;
          }
          .ev-poster:hover .ev-glare { opacity: 1; }
          .ev-spark {
            position: absolute; z-index: 30; pointer-events: none; line-height: 1;
            text-shadow: 0 0 14px currentColor;
            animation: evBurst 0.95s cubic-bezier(0.15, 0.8, 0.3, 1) forwards;
          }
          @keyframes evBurst {
            0% { opacity: 0; transform: translate(-50%, -50%) scale(0.3); }
            15% { opacity: 1; }
            100% { opacity: 0; transform: translate(-50%, -50%) translate(var(--dx), var(--dy)) scale(1) rotate(var(--sp)); }
          }

          /* Headline letters */
          .hero-letter {
          display: inline-block;
          padding: 0 0.06em 0.16em;
          margin: 0 -0.06em -0.16em;
          opacity: 0;
          animation: evLetter 0.8s cubic-bezier(.2,.9,.3,1.3) both;
          animation-delay: calc(var(--d, 0ms) + 350ms);
        }

        .hero-letter-in {
          display: inline-block;
          transition:
            transform 0.25s cubic-bezier(.2,.9,.3,1.6),
            color 0.25s;
          cursor: default;
        }

        .hero-letter-in:hover {
          transform: translateY(-10px) rotate(-8deg) scale(1.12);
        }

        .hero-letter-plain {
          color: #ffffff;
        }

        .hero-letter-plain .hero-letter-in:hover {
          color: #80D8FF;
        }

        .hero-letter-gradient {
          background-image: linear-gradient(90deg, #B69AFF 0%, #80D8FF 100%);
          background-repeat: no-repeat;
          background-size: calc(var(--gn, 1) * 100%) 100%;
          background-position: calc(var(--gi, 0) / (var(--gn, 2) - 1) * 100%) 0;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          -webkit-text-fill-color: transparent;
        }

        .hero-letter-dot {
          color: #80D8FF;
          text-shadow: 0 0 22px rgba(128, 216, 255, 0.45);
        }

        @keyframes evLetter {
          from {
            opacity: 0;
            transform: translateY(40px) rotate(6deg);
          }
          to {
            opacity: 1;
            transform: none;
          }
        }

          /* Detail cards: cursor tilt plus a spotlight that follows the pointer */
          .event-info:hover {
            transform: perspective(900px) translateY(-7px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
            transition: transform 0.15s ease-out, box-shadow 0.4s ease;
          }
          .event-info::before {
            content: ""; position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity 0.3s;
            background: radial-gradient(260px circle at var(--gx, 50%) var(--gy, 50%), rgba(128, 216, 255, 0.14), transparent 60%);
          }
          .event-info:hover::before { opacity: 1; }
          .event-info:hover .event-info-icon { color: var(--c, #80D8FF); filter: drop-shadow(0 0 10px var(--c, #80D8FF)); }

          @media (prefers-reduced-motion: reduce) {
            .ev-poster, .event-info:hover { transform: none !important; }
            .ev-ticker { animation: none !important; }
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

        <EventFX />

        <div className="relative z-10">
          <EventHero
            title={event.title}
            category={event.category}
            status={status}
            statusLabel={statusLabel}
            tagline={tagline}
            posterUrl={event.poster_url}
            registrationOpen={registrationOpen}
            location={event.location}
            day={day}
            month={month}
            weekday={weekday}
            startsAt={startsAt}
            calendarUrl={calendarUrl}
          />

          {/* Moving line */}
          <div className="event-clear-bar relative overflow-hidden py-4" aria-hidden="true">
            <div className="ev-ticker flex w-max items-center whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.24em] text-white/90">
              {[0, 1].map((copy) => (
                <span key={copy} className="flex items-center gap-8 pr-8">
                  {tickerItems.map((item, i) => (
                    <span key={i} className="flex items-center gap-8">
                      <span>{item}</span>
                      <span style={{ color: tickerColors[i] }}>{tickerSymbols[i]}</span>
                    </span>
                  ))}
                </span>
              ))}
            </div>
          </div>

          {/* Event introduction */}
          <section className="mx-auto grid max-w-7xl gap-10 px-5 py-24 sm:px-8 sm:py-32 md:grid-cols-[.8fr_1.2fr] lg:px-12">
            <div data-reveal className="event-reveal">
              <p className="event-kicker text-xs font-medium uppercase tracking-[0.24em]">
                01 / The experience
              </p>

              <h2 className="ev-legible mt-6 max-w-md text-3xl font-medium leading-tight tracking-[-0.05em] sm:text-5xl">
                More than just an event<span className="text-[#80D8FF]">.</span>
              </h2>
            </div>

            <div data-reveal className="event-reveal event-reveal-delay-1 self-end">
              <div className="event-info rounded-[2rem] p-7 sm:p-10">
                <span aria-hidden="true" className="pointer-events-none absolute -right-6 -top-8 text-[9rem] leading-none text-[#80D8FF]/10">
                  ✳
                </span>
                <p className="relative whitespace-pre-line text-base leading-8 text-white/80 sm:text-lg sm:leading-9">
                  {event.description ||
                    "More information about this event will be announced soon."}
                </p>
              </div>
            </div>
          </section>

          {/* Event details */}
          <section className="border-y border-white/10 bg-[#050811]/55 px-5 py-20 backdrop-blur-md sm:px-8 sm:py-28 lg:px-12">
            <div className="mx-auto max-w-7xl">
              <div data-reveal className="event-reveal mb-12">
                <p className="event-kicker text-xs font-medium uppercase tracking-[0.24em]">
                  02 / Make a note
                </p>

                <h2 className="mt-5 text-3xl font-medium tracking-[-0.05em] sm:text-5xl">
                  The important details<span className="text-[#80D8FF]">.</span>
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {details.map((detail) => (
                  <div
                    key={detail.number}
                    data-reveal
                    data-tilt
                    style={{ "--c": detail.color } as CSSProperties}
                    className="event-reveal event-info rounded-2xl p-6 sm:p-7"
                  >
                    <div className="relative flex items-center justify-between">
                      <span className="text-[10px] tracking-[0.2em] text-white/60">{detail.number}</span>
                      <span className="event-info-icon text-3xl" style={{ color: detail.color }}>
                        {detail.symbol}
                      </span>
                    </div>

                    <p className="relative mt-9 text-[10px] font-medium uppercase tracking-[0.2em] text-white/70">
                      {detail.label}
                    </p>

                    <p className="relative mt-3 flex items-center gap-2 text-lg font-medium leading-7 text-white">
                      {detail.label === "Registration" && registrationOpen && (
                        <span className="relative flex h-2 w-2 shrink-0">
                          <span className="absolute h-full w-full animate-ping rounded-full bg-[#80D8FF] opacity-60" />
                          <span className="relative h-2 w-2 rounded-full bg-[#80D8FF]" />
                        </span>
                      )}
                      <span style={detail.label === "Registration" && registrationOpen ? { color: "#80D8FF" } : undefined}>
                        {detail.value}
                      </span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Rules */}
          {ruleLines.length > 0 && (
            <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
              <div className="grid gap-10 md:grid-cols-[.8fr_1.2fr]">
                <div data-reveal className="event-reveal">
                  <p className="event-kicker text-xs font-medium uppercase tracking-[0.24em]">
                    03 / Before you begin
                  </p>

                  <h2 className="ev-legible mt-5 max-w-sm text-3xl font-medium leading-tight tracking-[-0.05em] sm:text-5xl">
                    A few things to keep in mind<span className="text-[#80D8FF]">.</span>
                  </h2>
                </div>

                <div data-reveal className="event-reveal event-reveal-delay-1">
                  <details className="group ev-glass overflow-hidden rounded-2xl transition-all duration-300 hover:!border-[#80D8FF]/50">
                    <summary className="event-rules-summary flex cursor-pointer items-center justify-between gap-5 px-5 py-5 sm:px-7 sm:py-6">
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#80D8FF]">
                          Event guidelines · {ruleLines.length} {ruleLines.length === 1 ? "rule" : "rules"}
                        </p>

                        <p className="mt-2 text-base font-medium tracking-tight text-white transition-colors group-hover:text-[#80D8FF] sm:text-lg">
                          Read the event rules
                        </p>
                      </div>

                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#80D8FF]/40 bg-[#80D8FF]/10 text-lg text-[#80D8FF] transition-all duration-300 group-hover:border-[#80D8FF]/70 group-hover:bg-[#80D8FF]/20 group-open:rotate-180">
                        ↓
                      </span>
                    </summary>

                    <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 group-open:grid-rows-[1fr]">
                      <div className="overflow-hidden">
                        <ol className="mx-5 space-y-4 border-t border-white/15 pt-6 pb-7 sm:mx-7">
                          {ruleLines.map((line, index) => (
                            <li key={index} className="flex gap-4">
                              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#80D8FF]/40 bg-[#80D8FF]/10 text-[11px] font-semibold text-[#80D8FF]">
                                {index + 1}
                              </span>
                              <span className="text-sm leading-7 text-white/85 sm:text-base">{line}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  </details>
                </div>
              </div>
            </section>
          )}

          {/* Past event memories */}
          {isPastEvent && (
            <section id="memories" className="scroll-mt-24 border-t border-white/10 bg-[#050811]/55 px-5 py-24 backdrop-blur-md sm:px-8 sm:py-32 lg:px-12">
              <div className="mx-auto max-w-7xl">
                <div data-reveal className="event-reveal mb-12">
                  <p className="event-kicker text-xs font-medium uppercase tracking-[0.24em]">
                    {event.rules?.trim() ? "04" : "03"} / The memories
                  </p>

                  <h2 className="mt-5 text-3xl font-medium tracking-[-0.05em] sm:text-5xl">
                    Moments from this event<span className="text-[#80D8FF]">.</span>
                  </h2>

                  <p className="ev-legible mt-5 max-w-xl text-sm leading-8 text-white/75">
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
              className="relative scroll-mt-24 overflow-hidden border-t border-white/10 px-5 py-24 sm:px-8 sm:py-32 lg:px-12"
            >
              <div className="pointer-events-none absolute left-1/2 top-1/2 h-[35rem] w-[35rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#80D8FF]/[0.09] blur-[110px]" />

              <div className="relative mx-auto max-w-3xl">
                <div data-reveal className="event-reveal text-center">
                  <p className="event-kicker text-xs font-medium uppercase tracking-[0.24em]">
                    The next step
                  </p>

                  <h2 className="ev-legible mt-6 text-4xl font-medium leading-tight tracking-[-0.05em] sm:text-6xl">
                    Be part of the experience<span className="text-[#80D8FF]">.</span>
                  </h2>

                  <p className="ev-legible mx-auto mt-6 max-w-lg text-sm leading-8 text-white/75">
                    Fill in your details below to register for {event.title}.
                    We look forward to seeing you there.
                  </p>
                </div>

                <div
                  data-reveal
                  className="event-reveal event-reveal-delay-1 ev-glass mt-14 rounded-[2rem] !bg-[#0B101B]/95 p-6 sm:p-10"
                >
                  <div className="relative">
                    <EventRegistrationForm
                      eventSlug={event.slug}
                      eventTitle={event.title}
                    />
                  </div>
                </div>
              </div>
            </section>
          )}

          {isUpcoming && !registrationOpen && (
            <section className="border-t border-white/10 px-5 py-20 text-center sm:px-8">
              <div className="ev-glass mx-auto max-w-xl rounded-[2rem] px-6 py-10">
                <p className="text-xs uppercase tracking-[0.2em] text-[#80D8FF]">
                  Registration update
                </p>

                <h2 className="mt-4 text-2xl font-medium">
                  Registration is currently closed.
                </h2>
              </div>
            </section>
          )}

          {/* Footer */}
          <footer className="ev-glass !border-x-0 !border-b-0 px-5 py-8 sm:px-8 lg:px-12">
            <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <Link href="/" className="text-sm font-medium tracking-wide">
                IET Clubs
              </Link>

              <p className="text-xs text-white/70">
                Different passions. One community.
              </p>

              <Link
                href="/events"
                className="event-outline-link inline-flex w-fit items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-xs text-white/90"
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
