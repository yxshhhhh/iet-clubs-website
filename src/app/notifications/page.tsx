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
  { label: "Everything", value: "all", symbol: "✳" },
  { label: "Events", value: "event", symbol: "↗" },
  { label: "Clubs", value: "club", symbol: "◈" },
  { label: "College", value: "college", symbol: "⌂" },
  { label: "Priority", value: "important", symbol: "!" },
] as const;

const clubNames: Record<string, string> = {
  technical: "Technical Club",
  sports: "Sports Club",
  media: "Media Club",
  literature: "Literature Club",
  cultural: "Cultural Club",
};

const categoryMeta: Record<
  Announcement["category"],
  { label: string; color: string; border: string; surface: string; symbol: string }
> = {
  event: {
    label: "Event transmission",
    color: "text-[#80D8FF]",
    border: "border-[#80D8FF]/25",
    surface: "bg-[#80D8FF]/[0.08]",
    symbol: "↗",
  },
  club: {
    label: "Club signal",
    color: "text-violet-300",
    border: "border-violet-300/25",
    surface: "bg-violet-300/[0.08]",
    symbol: "◈",
  },
  college: {
    label: "Campus bulletin",
    color: "text-emerald-300",
    border: "border-emerald-300/25",
    surface: "bg-emerald-300/[0.08]",
    symbol: "⌂",
  },
  important: {
    label: "Priority alert",
    color: "text-amber-300",
    border: "border-amber-300/25",
    surface: "bg-amber-300/[0.08]",
    symbol: "!",
  },
};

function formatDate(date: string | null) {
  if (!date) return "Recently published";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Recently published";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function getTimestamp(announcement: Announcement) {
  const date = new Date(
    announcement.published_at ?? announcement.created_at
  ).getTime();

  return Number.isNaN(date) ? 0 : date;
}

export default function NotificationsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAnnouncements() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/announcements?limit=100");
      if (!response.ok) throw new Error("Could not load announcements.");

      const data = await response.json();
      setAnnouncements(data.announcements ?? []);
    } catch {
      setError("We couldn't load the latest updates. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch("/api/announcements?limit=100");
        if (!response.ok) throw new Error("Could not load announcements.");
        const data = await response.json();

        if (!cancelled) setAnnouncements(data.announcements ?? []);
      } catch {
        if (!cancelled) {
          setError("We couldn't load the latest updates. Please try again.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const counts = useMemo(() => {
    return {
      all: announcements.length,
      event: announcements.filter((item) => item.category === "event").length,
      club: announcements.filter((item) => item.category === "club").length,
      college: announcements.filter((item) => item.category === "college").length,
      important: announcements.filter((item) => item.category === "important").length,
    };
  }, [announcements]);

  const matchingAnnouncements = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return announcements
      .filter((announcement) => {
        const matchesFilter =
          activeFilter === "all" || announcement.category === activeFilter;
        const clubName = announcement.club_slug
          ? clubNames[announcement.club_slug] ?? announcement.club_slug
          : "";
        const matchesSearch =
          !query ||
          announcement.title.toLowerCase().includes(query) ||
          announcement.content.toLowerCase().includes(query) ||
          clubName.toLowerCase().includes(query);

        return matchesFilter && matchesSearch;
      })
      .sort((a, b) => getTimestamp(b) - getTimestamp(a));
  }, [announcements, activeFilter, searchQuery]);

  const featuredAnnouncement =
    activeFilter === "all" && !searchQuery.trim()
      ? matchingAnnouncements.find((item) => item.category === "important")
      : undefined;

  const feedAnnouncements = featuredAnnouncement
    ? matchingAnnouncements.filter((item) => item.id !== featuredAnnouncement.id)
    : matchingAnnouncements;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#050811] px-5 pb-24 pt-28 text-white sm:px-8 sm:pt-32 lg:px-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[760px] bg-[radial-gradient(ellipse_at_50%_0%,rgba(48,105,145,0.22),transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-12rem] top-[34rem] -z-0 h-[28rem] w-[28rem] rounded-full bg-violet-500/[0.06] blur-[110px]"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        <section className="relative overflow-hidden rounded-[2rem] border border-white/[0.09] bg-[#0A1220]/80 px-6 py-10 shadow-[0_30px_100px_rgba(0,0,0,0.25)] sm:px-10 sm:py-14 lg:px-14 lg:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full border border-[#80D8FF]/10 sm:h-96 sm:w-96"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-2 top-[-3.5rem] h-56 w-56 rounded-full border border-dashed border-[#80D8FF]/15 sm:h-80 sm:w-80"
          />
          <div className="absolute right-10 top-10 hidden items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/[0.06] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-200 sm:flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-300" />
            </span>
            Campus feed
          </div>

          <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#80D8FF] sm:text-xs">
            IET / Student information network
          </p>

          <div className="mt-8 max-w-3xl">
            <h1 className="text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-7xl lg:text-[5.5rem]">
              The campus
              <br />
              <span className="bg-gradient-to-r from-[#80D8FF] via-white to-violet-300 bg-clip-text text-transparent">
                is talking.
              </span>
            </h1>
            <p className="mt-7 max-w-xl text-sm leading-7 text-white/50 sm:text-base sm:leading-8">
              Your signal for everything happening at IET. Catch important
              notices, club updates and the next things worth showing up for.
            </p>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
              <span className="text-xl text-[#80D8FF]">◉</span>
              <div>
                <p className="text-xl font-semibold tabular-nums">
                  {loading ? "—" : announcements.length}
                </p>
                <p className="text-[9px] uppercase tracking-[0.2em] text-white/35">
                  Total updates
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
              <span className="text-xl text-amber-300">✦</span>
              <div>
                <p className="text-xl font-semibold tabular-nums">
                  {loading ? "—" : counts.important}
                </p>
                <p className="text-[9px] uppercase tracking-[0.2em] text-white/35">
                  Priority alerts
                </p>
              </div>
            </div>
            <div className="hidden items-center gap-2 pl-2 text-xs text-white/35 sm:flex">
              <span className="h-px w-8 bg-white/20" />
              Stay curious. Stay connected.
            </div>
          </div>

          <div className="mt-12 flex items-center gap-3 border-t border-white/[0.08] pt-5 text-[10px] uppercase tracking-[0.22em] text-white/30">
            <span className="text-[#80D8FF]">01</span>
            <span className="h-px w-8 bg-white/15" />
            <span>Incoming transmissions</span>
            <span className="ml-auto">IET · Udaipur</span>
          </div>
        </section>

        <section className="mt-16">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#80D8FF]">
                The noticeboard, reimagined
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                Latest transmissions<span className="text-[#80D8FF]">.</span>
              </h2>
              <p className="mt-2 text-sm text-white/40">
                {loading
                  ? "Tuning into the campus feed…"
                  : matchingAnnouncements.length +
                    (matchingAnnouncements.length === 1
                      ? " update found"
                      : " updates found")}
              </p>
            </div>

            <button
              type="button"
              onClick={loadAnnouncements}
              disabled={loading}
              className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-4 py-2.5 text-xs font-medium text-white/60 transition hover:border-[#80D8FF]/40 hover:text-[#80D8FF] disabled:cursor-wait disabled:opacity-40"
            >
              <span className={loading ? "animate-spin" : ""}>↻</span>
              Refresh feed
            </button>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {filters.map((filter) => {
              const active = activeFilter === filter.value;
              const count = counts[filter.value as keyof typeof counts];

              return (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveFilter(filter.value)}
                  className={[
                    "group flex items-center justify-between rounded-2xl border px-4 py-4 text-left transition duration-300 hover:-translate-y-1",
                    active
                      ? "border-[#80D8FF]/50 bg-[#80D8FF]/[0.10] shadow-[0_10px_35px_rgba(64,170,220,0.08)]"
                      : "border-white/[0.08] bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.05]",
                  ].join(" ")}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={[
                        "flex h-9 w-9 items-center justify-center rounded-xl text-base transition",
                        active
                          ? "bg-[#80D8FF] text-[#050811]"
                          : "bg-white/[0.06] text-white/50 group-hover:text-[#80D8FF]",
                      ].join(" ")}
                    >
                      {filter.symbol}
                    </span>
                    <span
                      className={[
                        "text-xs font-semibold",
                        active ? "text-white" : "text-white/55",
                      ].join(" ")}
                    >
                      {filter.label}
                    </span>
                  </span>
                  <span className="text-xs tabular-nums text-white/30">
                    {loading ? "—" : count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#0A1220]/75 p-3 sm:flex-row sm:items-center sm:px-5">
            <span className="pl-2 text-lg text-[#80D8FF]">⌕</span>
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search announcements, clubs or keywords…"
              aria-label="Search announcements"
              className="min-w-0 flex-1 bg-transparent px-2 py-3 text-sm text-white outline-none placeholder:text-white/25"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="rounded-full px-4 py-2 text-xs text-white/45 transition hover:bg-white/[0.06] hover:text-white"
              >
                Clear search
              </button>
            )}
            <span className="hidden rounded-lg border border-white/[0.08] px-2 py-1 text-[9px] uppercase tracking-wider text-white/25 sm:block">
              Search feed
            </span>
          </div>

          <div className="mt-8">
            {loading ? (
              <div className="grid gap-4 md:grid-cols-2">
                {[1, 2, 3, 4].map((item) => (
                  <div
                    key={item}
                    className="animate-pulse rounded-3xl border border-white/[0.07] bg-white/[0.025] p-7"
                  >
                    <div className="h-3 w-28 rounded bg-white/10" />
                    <div className="mt-7 h-6 w-3/4 rounded bg-white/10" />
                    <div className="mt-5 h-3 w-full rounded bg-white/[0.07]" />
                    <div className="mt-3 h-3 w-2/3 rounded bg-white/[0.07]" />
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="rounded-3xl border border-red-400/20 bg-red-400/[0.04] px-6 py-14 text-center">
                <span className="text-3xl text-red-300">!</span>
                <p className="mt-4 text-sm text-red-200">{error}</p>
                <button
                  type="button"
                  onClick={loadAnnouncements}
                  className="mt-6 rounded-full border border-red-300/30 px-5 py-2.5 text-xs text-red-200 transition hover:bg-red-300/10"
                >
                  Try again
                </button>
              </div>
            ) : matchingAnnouncements.length === 0 ? (
              <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.025] px-6 py-16 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#80D8FF]/20 bg-[#80D8FF]/[0.06] text-3xl text-[#80D8FF]">
                  ◌
                </div>
                <h3 className="mt-6 text-xl font-semibold">
                  No signals in this frequency.
                </h3>
                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-white/40">
                  {searchQuery
                    ? "Try another keyword or clear your search to see more campus updates."
                    : "Nothing has been posted here just yet. Check back soon for the next campus update."}
                </p>
                {(activeFilter !== "all" || searchQuery) && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFilter("all");
                      setSearchQuery("");
                    }}
                    className="mt-6 text-xs font-semibold text-[#80D8FF] transition hover:text-white"
                  >
                    Reset filters ↗
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-5">
                {featuredAnnouncement && (
                  <article className="relative overflow-hidden rounded-3xl border border-amber-300/25 bg-[linear-gradient(115deg,rgba(251,191,36,0.11),rgba(10,18,32,0.92)_58%)] p-6 sm:p-9">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-10 -top-24 h-64 w-64 rounded-full border border-amber-200/10"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-1 -top-16 h-48 w-48 rounded-full border border-dashed border-amber-200/10"
                    />
                    <div className="relative">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/[0.10] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-200">
                          <span className="animate-pulse">✦</span>
                          Priority transmission
                        </span>
                        <time className="text-xs text-white/35">
                          {formatDate(
                            featuredAnnouncement.published_at ??
                              featuredAnnouncement.created_at
                          )}
                        </time>
                      </div>
                      <h3 className="mt-7 max-w-3xl text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
                        {featuredAnnouncement.title}
                      </h3>
                      <p className="mt-4 max-w-3xl whitespace-pre-wrap text-sm leading-8 text-white/55">
                        {featuredAnnouncement.content}
                      </p>
                      <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5 text-xs text-white/40">
                        {featuredAnnouncement.club_slug && (
                          <span>
                            {clubNames[featuredAnnouncement.club_slug] ??
                              featuredAnnouncement.club_slug}
                          </span>
                        )}
                        <span>Highlighted campus notice</span>
                      </div>
                    </div>
                  </article>
                )}

                <div className="grid gap-4 md:grid-cols-2">
                  {feedAnnouncements.map((announcement, index) => {
                    const meta = categoryMeta[announcement.category];

                    return (
                      <article
                        key={announcement.id}
                        className="group relative flex min-h-[280px] flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0A1220]/75 p-6 transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-[#0D1828] sm:p-7"
                      >
                        <div
                          className={[
                            "absolute inset-x-0 top-0 h-px opacity-0 transition duration-300 group-hover:opacity-100",
                            announcement.category === "event"
                              ? "bg-[#80D8FF]"
                              : announcement.category === "club"
                                ? "bg-violet-300"
                                : announcement.category === "college"
                                  ? "bg-emerald-300"
                                  : "bg-amber-300",
                          ].join(" ")}
                        />
                        <div className="flex items-center justify-between gap-3">
                          <span
                            className={[
                              "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em]",
                              meta.color,
                              meta.border,
                              meta.surface,
                            ].join(" ")}
                          >
                            <span>{meta.symbol}</span>
                            {meta.label}
                          </span>
                          <time className="shrink-0 text-[10px] text-white/30">
                            {formatDate(
                              announcement.published_at ??
                                announcement.created_at
                            )}
                          </time>
                        </div>

                        <h3 className="mt-7 text-xl font-semibold leading-snug tracking-tight text-white transition group-hover:text-[#80D8FF]">
                          {announcement.title}
                        </h3>
                        <p className="mt-3 flex-1 whitespace-pre-wrap text-sm leading-7 text-white/45">
                          {announcement.content}
                        </p>

                        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-5">
                          <div className="text-[11px] text-white/35">
                            {announcement.club_slug
                              ? clubNames[announcement.club_slug] ??
                                announcement.club_slug
                              : announcement.category === "college"
                                ? "College-wide announcement"
                                : "IET Campus"}
                          </div>

                          {announcement.category === "event" &&
                            announcement.event_slug && (
                              <Link
                                href={"/events/" + announcement.event_slug}
                                className="inline-flex items-center gap-2 text-xs font-semibold text-[#80D8FF] transition hover:gap-3 hover:text-white"
                              >
                                Explore event <span aria-hidden="true">↗</span>
                              </Link>
                            )}
                        </div>
                        <span className="pointer-events-none absolute bottom-5 right-6 text-[9px] tabular-nums text-white/15">
                          {(index + 1).toString().padStart(2, "0")}
                        </span>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="relative mt-16 overflow-hidden rounded-[2rem] border border-[#80D8FF]/15 bg-[linear-gradient(110deg,rgba(128,216,255,0.10),rgba(128,216,255,0.025)_55%,rgba(167,139,250,0.08))] p-7 sm:p-10 lg:p-12">
          <div className="relative flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#80D8FF]">
                Your next campus chapter
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                Don&apos;t just read about it.
                <br className="hidden sm:block" /> Be part of it.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-7 text-white/45">
                Find your next experience. Explore upcoming events and discover
                what is happening across IET.
              </p>
            </div>
            <Link
              href="/events"
              className="inline-flex shrink-0 items-center justify-center gap-3 self-start rounded-full bg-[#80D8FF] px-7 py-4 text-sm font-bold text-[#050811] shadow-[0_0_25px_rgba(128,216,255,0.18)] transition duration-300 hover:-translate-y-1 hover:bg-[#A8E7FF] hover:shadow-[0_0_40px_rgba(128,216,255,0.35)] sm:self-auto"
            >
              Explore events <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
