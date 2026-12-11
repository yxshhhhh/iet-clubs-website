
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Announcement = {
  id: string;
  title: string;
  content: string;
  category: "event" | "club" | "college" | "important";
  club_slug: string | null;
  event_slug: string | null;
  expires_at: string | null;
  published_at: string | null;
  created_at: string;
};

const filters = [
  { label: "All updates", value: "all" },
  { label: "Events", value: "event" },
  { label: "Clubs", value: "club" },
  { label: "College", value: "college" },
  { label: "Important", value: "important" },
] as const;

const clubNames: Record<string, string> = {
  technical: "Technical Club",
  sports: "Sports Club",
  media: "Media Club",
  literature: "Literature Club",
  cultural: "Cultural Club",
};

const categoryNames: Record<string, string> = {
  event: "Event update",
  club: "Club announcement",
  college: "College notice",
  important: "Important notice",
};

function formatDate(date: string | null) {
  if (!date) return "Recently published";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Recently published";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export default function NotificationsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadAnnouncements() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/announcements?limit=100");

        if (!response.ok) {
          throw new Error("Could not load announcements.");
        }

        const data = await response.json();

        if (!cancelled) {
          setAnnouncements(data.announcements ?? []);
        }
      } catch {
        if (!cancelled) {
          setError("We couldn't load the latest updates. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadAnnouncements();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredAnnouncements = useMemo(() => {
    if (activeFilter === "all") {
      return announcements;
    }

    return announcements.filter(
      (announcement) => announcement.category === activeFilter
    );
  }, [announcements, activeFilter]);

  return (
    <main className="relative min-h-screen overflow-hidden px-5 pb-24 pt-32 sm:px-8 lg:px-12">
      {/* Background atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-20 -z-10 h-[450px] w-[750px] -translate-x-1/2 rounded-full bg-[#80D8FF]/[0.06] blur-[130px]"
      />

      <section className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="max-w-3xl">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-[#80D8FF]">
            IET · Campus updates
          </p>

          <h1 className="font-display text-5xl font-medium tracking-tight text-white sm:text-7xl">
            Stay in the{" "}
            <span className="text-[#80D8FF]">loop.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-sm leading-8 text-white/50 sm:text-base">
            Everything happening across campus, from important college notices
            to club announcements and upcoming events.
          </p>
        </div>

        {/* Feed heading */}
        <div className="mt-16 flex flex-col justify-between gap-5 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-white/35">
              The noticeboard
            </p>

            <h2 className="mt-2 text-2xl font-medium tracking-tight text-white sm:text-3xl">
              Latest updates
            </h2>
          </div>

          <p className="text-xs text-white/35">
            {announcements.length}{" "}
            {announcements.length === 1 ? "announcement" : "announcements"}
          </p>
        </div>

        {/* Filters */}
        <div className="mt-7 -mx-1 overflow-x-auto px-1">
          <div className="flex w-max min-w-full gap-3 py-3">
            {filters.map((filter) => {
              const active = activeFilter === filter.value;

              return (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveFilter(filter.value)}
                  className={`relative shrink-0 rounded-full border px-6 py-3 text-sm font-semibold transition-all duration-300 ease-out active:scale-[0.98] ${
                    active
                      ? "border-[#80D8FF] bg-[#80D8FF] text-[#050811] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)]"
                      : "border-white/[0.12] bg-white/[0.035] text-white/60 hover:-translate-y-0.5 hover:border-[#80D8FF] hover:bg-[#80D8FF] hover:text-[#050811] hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.25)]"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Announcement feed */}
        <div className="mt-5">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="animate-pulse rounded-2xl border border-white/[0.07] bg-white/[0.025] p-7 sm:p-9"
                >
                  <div className="h-3 w-28 rounded bg-white/10" />
                  <div className="mt-6 h-6 w-2/3 rounded bg-white/10" />
                  <div className="mt-4 h-3 w-full max-w-2xl rounded bg-white/[0.07]" />
                  <div className="mt-3 h-3 w-1/2 max-w-xl rounded bg-white/[0.07]" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-400/20 bg-red-400/[0.04] p-8 text-center">
              <p className="text-sm text-red-300">{error}</p>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-5 rounded-full border border-red-300/30 px-5 py-2.5 text-xs text-red-200 transition hover:bg-red-300/10"
              >
                Try again
              </button>
            </div>
          ) : filteredAnnouncements.length === 0 ? (
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-2xl text-[#80D8FF]">
                ✳
              </div>

              <h3 className="mt-6 text-xl font-medium text-white">
                Nothing to announce. Yet.
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-white/40">
                There are no updates in this category right now. Check back
                soon for the latest campus news.
              </p>

              {activeFilter !== "all" && (
                <button
                  type="button"
                  onClick={() => setActiveFilter("all")}
                  className="mt-6 text-sm font-medium text-[#80D8FF] transition hover:text-white"
                >
                  View all updates →
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAnnouncements.map((announcement) => (
                <article
                  key={announcement.id}
                  className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 transition duration-300 hover:border-[#80D8FF]/30 hover:bg-white/[0.045] sm:p-9"
                >
                  <div className="absolute bottom-0 left-0 top-0 w-[2px] bg-[#80D8FF]/0 transition group-hover:bg-[#80D8FF]/70" />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-[#80D8FF]/20 bg-[#80D8FF]/[0.08] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#80D8FF]">
                        {categoryNames[announcement.category] ??
                          announcement.category}
                      </span>

                      {announcement.category === "important" && (
                        <span className="rounded-full border border-amber-400/20 bg-amber-400/[0.07] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                          Important
                        </span>
                      )}
                    </div>

                    <time className="text-xs text-white/35">
                      {formatDate(
                        announcement.published_at ??
                          announcement.created_at
                      )}
                    </time>
                  </div>

                  <h3 className="mt-6 max-w-3xl text-xl font-medium leading-snug tracking-tight text-white transition group-hover:text-[#80D8FF] sm:text-2xl">
                    {announcement.title}
                  </h3>

                  <p className="mt-4 max-w-3xl whitespace-pre-wrap text-sm leading-8 text-white/50">
                    {announcement.content}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-5">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-white/35">
                      {announcement.club_slug && (
                        <span>
                          {clubNames[announcement.club_slug] ??
                            announcement.club_slug}
                        </span>
                      )}

                      {announcement.category === "college" && (
                        <span>College-wide announcement</span>
                      )}
                    </div>

                    {announcement.category === "event" &&
                      announcement.event_slug && (
                        <Link
                          href={`/events/${announcement.event_slug}`}
                          className="inline-flex items-center gap-2 text-xs font-medium text-[#80D8FF] transition hover:text-white"
                        >
                          View event <span aria-hidden="true">↗</span>
                        </Link>
                      )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Events CTA */}
        <div className="relative mt-16 overflow-hidden rounded-3xl border border-[#80D8FF]/15 bg-gradient-to-br from-[#80D8FF]/[0.09] to-transparent p-7 sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-28 h-64 w-64 rounded-full bg-[#80D8FF]/10 blur-[80px]"
          />

          <div className="relative flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#80D8FF]">
                Explore campus
              </p>

              <h2 className="mt-3 text-2xl font-medium tracking-tight text-white sm:text-3xl">
                Looking for an event?
              </h2>

              <p className="mt-3 max-w-lg text-sm leading-7 text-white/45">
                Discover upcoming events, explore activities and find
                opportunities to get involved.
              </p>
            </div>

            <Link
              href="/events"
              style={{ color: "#050811" }}
              className="inline-flex shrink-0 items-center justify-center gap-3 self-start rounded-full border border-[#80D8FF]/50 bg-[#80D8FF] px-7 py-4 text-sm font-bold !text-[#050811] shadow-[0_0_18px_rgba(128,216,255,0.2)] transition-all duration-300 hover:-translate-y-1 hover:border-[#80D8FF] hover:bg-[#A8E7FF] hover:!text-[#050811] hover:shadow-[0_0_40px_rgba(128,216,255,0.65)] sm:self-auto"
            >
              Explore events
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
