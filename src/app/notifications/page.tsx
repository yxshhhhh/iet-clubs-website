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
  { label: "Everything", value: "all", color: "#80D8FF", icon: "✳" },
  { label: "Events", value: "event", color: "#FFB86B", icon: "↗" },
  { label: "Clubs", value: "club", color: "#C5A3FF", icon: "✺" },
  { label: "College", value: "college", color: "#8DE4B0", icon: "⌂" },
  { label: "Important", value: "important", color: "#FF8EAA", icon: "!" },
] as const;

const clubNames: Record<string, string> = {
  technical: "Technical Club",
  sports: "Sports Club",
  media: "Media Club",
  literature: "Literature Club",
  cultural: "Cultural Club",
};

const categoryNames: Record<string, string> = {
  event: "Event transmission",
  club: "Club signal",
  college: "Campus bulletin",
  important: "Priority alert",
};

const categoryStyles: Record<string, { color: string; soft: string; glow: string; icon: string }> = {
  event: { color: "#FFB86B", soft: "rgba(255,184,107,.11)", glow: "rgba(255,184,107,.16)", icon: "↗" },
  club: { color: "#C5A3FF", soft: "rgba(197,163,255,.11)", glow: "rgba(197,163,255,.16)", icon: "✺" },
  college: { color: "#8DE4B0", soft: "rgba(141,228,176,.11)", glow: "rgba(141,228,176,.16)", icon: "⌂" },
  important: { color: "#FF8EAA", soft: "rgba(255,142,170,.11)", glow: "rgba(255,142,170,.18)", icon: "!" },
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

function getTimestamp(item: Announcement) {
  const parsed = new Date(item.published_at ?? item.created_at).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

export default function NotificationsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  async function loadAnnouncements(isRefresh = false) {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError("");
      const response = await fetch("/api/announcements?limit=100", { cache: "no-store" });
      if (!response.ok) throw new Error("Could not load announcements.");
      const data = await response.json();
      setAnnouncements(Array.isArray(data.announcements) ? data.announcements : []);
    } catch {
      setError("We couldn't tune into the latest updates. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    async function initialLoad() {
      try {
        const response = await fetch("/api/announcements?limit=100", { cache: "no-store" });
        if (!response.ok) throw new Error("Could not load announcements.");
        const data = await response.json();
        if (!cancelled) setAnnouncements(Array.isArray(data.announcements) ? data.announcements : []);
      } catch {
        if (!cancelled) setError("We couldn't tune into the latest updates. Please try again.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    initialLoad();
    return () => { cancelled = true; };
  }, []);

  const counts = useMemo(() => announcements.reduce<Record<string, number>>((result, item) => {
    result[item.category] = (result[item.category] ?? 0) + 1;
    return result;
  }, {}), [announcements]);

  const sortedAnnouncements = useMemo(
    () => [...announcements].sort((a, b) => getTimestamp(b) - getTimestamp(a)),
    [announcements]
  );

  const featured = useMemo(
    () => sortedAnnouncements.find((item) => item.category === "important") ?? null,
    [sortedAnnouncements]
  );

  const filteredAnnouncements = useMemo(() => {
    const query = search.trim().toLowerCase();
    return sortedAnnouncements.filter((item) => {
      const matchesCategory = activeFilter === "all" || item.category === activeFilter;
      const club = item.club_slug ? (clubNames[item.club_slug] ?? item.club_slug).toLowerCase() : "";
      const matchesSearch = !query || item.title.toLowerCase().includes(query) ||
        item.content.toLowerCase().includes(query) || club.includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [sortedAnnouncements, activeFilter, search]);

  const showFeatured = activeFilter === "all" && !search.trim() && featured !== null;
  const feedItems = showFeatured
    ? filteredAnnouncements.filter((item) => item.id !== featured?.id)
    : filteredAnnouncements;

  return (
    <main className="signal-page relative min-h-screen overflow-hidden px-5 pb-24 pt-28 sm:px-8 sm:pt-32 lg:px-12">
      <div aria-hidden="true" className="signal-grid pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="signal-orb signal-orb-one pointer-events-none absolute" />
      <div aria-hidden="true" className="signal-orb signal-orb-two pointer-events-none absolute" />
      <div aria-hidden="true" className="signal-orb signal-orb-three pointer-events-none absolute" />

      <section className="relative mx-auto max-w-6xl">
        <div className="signal-hero relative overflow-hidden rounded-[2rem] border border-white/[0.09] bg-[#080F1C]/80 px-6 py-10 shadow-[0_30px_100px_rgba(0,0,0,.24)] sm:px-10 sm:py-14 lg:px-14 lg:py-16">
          <div aria-hidden="true" className="signal-scan absolute inset-0 pointer-events-none" />
          <div aria-hidden="true" className="absolute -right-16 -top-24 h-72 w-72 rounded-full border border-[#80D8FF]/10" />
          <div aria-hidden="true" className="absolute -right-4 -top-12 h-48 w-48 rounded-full border border-dashed border-[#80D8FF]/15 signal-orbit" />
          <div aria-hidden="true" className="absolute right-16 top-16 h-3 w-3 rounded-full bg-[#80D8FF] shadow-[0_0_24px_8px_rgba(128,216,255,.45)]" />

          <div className="relative z-10 max-w-3xl">
            <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-[#80D8FF]/20 bg-[#80D8FF]/[0.07] px-4 py-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#80D8FF] opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#80D8FF]" />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#A9E7FF]">IET campus signal network</span>
              <span className="h-3 w-px bg-white/15" />
              <span className="text-[10px] uppercase tracking-wider text-white/40">Transmission feed</span>
            </div>

            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.32em] text-white/35">Your campus. In the know.</p>
            <h1 className="font-display text-[3.3rem] font-medium leading-[.98] tracking-[-0.065em] text-white sm:text-7xl lg:text-[6.4rem]">
              Tune into
              <br />
              <span className="signal-gradient-text">what&apos;s happening.</span>
            </h1>
            <p className="mt-7 max-w-xl text-sm leading-8 text-white/50 sm:text-base">
              The latest happenings, opportunities and important messages from across IET — all on one frequency.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a href="#transmissions" className="group inline-flex items-center gap-3 rounded-full bg-[#80D8FF] px-6 py-3.5 text-sm font-bold text-[#06101B] shadow-[0_0_28px_rgba(128,216,255,.18)] transition duration-300 hover:-translate-y-1 hover:bg-[#B5ECFF] hover:shadow-[0_0_42px_rgba(128,216,255,.35)]">
                Explore transmissions <span className="transition-transform duration-300 group-hover:translate-y-1">↓</span>
              </a>
              <button type="button" onClick={() => loadAnnouncements(true)} disabled={refreshing} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.035] px-5 py-3.5 text-sm font-medium text-white/65 transition hover:border-[#80D8FF]/40 hover:bg-[#80D8FF]/[0.07] hover:text-white disabled:opacity-50">
                <span className={refreshing ? "animate-spin" : ""}>↻</span>
                {refreshing ? "Refreshing" : "Refresh feed"}
              </button>
            </div>
          </div>

          <div className="relative z-10 mt-12 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="signal-stat rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-white/35">All signals</p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-white tabular-nums">{loading ? "—" : announcements.length}</p>
            </div>
            <div className="signal-stat rounded-2xl border border-[#FF8EAA]/15 bg-[#FF8EAA]/[0.045] p-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#FF8EAA]/70">Priority</p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-[#FFB4C5] tabular-nums">{loading ? "—" : counts.important ?? 0}</p>
            </div>
            <div className="signal-stat rounded-2xl border border-[#FFB86B]/15 bg-[#FFB86B]/[0.045] p-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#FFB86B]/70">Events</p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-[#FFD1A0] tabular-nums">{loading ? "—" : counts.event ?? 0}</p>
            </div>
            <div className="signal-stat rounded-2xl border border-[#C5A3FF]/15 bg-[#C5A3FF]/[0.045] p-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#C5A3FF]/70">Club news</p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-[#D9C5FF] tabular-nums">{loading ? "—" : counts.club ?? 0}</p>
            </div>
          </div>
          <div aria-hidden="true" className="absolute bottom-9 right-10 hidden items-center gap-2 font-mono text-[9px] tracking-[0.2em] text-white/20 lg:flex">
            <span className="h-px w-8 bg-[#80D8FF]/40" /> IET / SIGNAL 001
          </div>
        </div>

        {showFeatured && featured && (
          <section className="signal-featured relative mt-10 overflow-hidden rounded-[1.8rem] border border-[#FF8EAA]/20 bg-[#140F1B] p-6 sm:p-9">
            <div aria-hidden="true" className="absolute -right-16 -top-20 h-72 w-72 rounded-full bg-[#FF8EAA]/[0.12] blur-[85px]" />
            <div aria-hidden="true" className="absolute bottom-0 right-0 h-px w-2/3 bg-gradient-to-l from-[#FF8EAA]/60 to-transparent" />
            <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <div className="max-w-3xl">
                <div className="mb-5 flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#FF8EAA]/25 bg-[#FF8EAA]/[0.1] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#FFAAC0]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF8EAA]" /> Priority transmission
                  </span>
                  <span className="text-xs text-white/35">{formatDate(featured.published_at ?? featured.created_at)}</span>
                </div>
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#FF8EAA]/65">Please take a moment to read</p>
                <h2 className="text-2xl font-medium leading-tight tracking-tight text-white sm:text-3xl">{featured.title}</h2>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-8 text-white/55">{featured.content}</p>
              </div>
              <div className="flex h-20 w-20 shrink-0 items-center justify-center self-start rounded-2xl border border-[#FF8EAA]/20 bg-[#FF8EAA]/[0.07] text-4xl text-[#FF8EAA] md:self-end">!</div>
            </div>
          </section>
        )}

        <section id="transmissions" className="scroll-mt-28 pt-16">
          <div className="flex flex-col justify-between gap-5 border-b border-white/[0.09] pb-7 sm:flex-row sm:items-end">
            <div>
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.28em] text-[#80D8FF]/70">Frequency directory / 01</p>
              <h2 className="text-3xl font-medium tracking-tight text-white sm:text-4xl">The transmissions<span className="text-[#80D8FF]">.</span></h2>
              <p className="mt-2 text-sm text-white/40">Find the signal you&apos;re looking for.</p>
            </div>
            <p className="text-xs text-white/35">{loading ? "Scanning for updates…" : filteredAnnouncements.length + (filteredAnnouncements.length === 1 ? " transmission found" : " transmissions found")}</p>
          </div>

          <div className="mt-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex gap-2 overflow-x-auto pb-2">
              {filters.map((filter) => {
                const active = activeFilter === filter.value;
                const count = filter.value === "all" ? announcements.length : counts[filter.value] ?? 0;
                return (
                  <button
                    key={filter.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveFilter(filter.value)}
                    style={active ? { borderColor: filter.color, backgroundColor: filter.color, color: "#07111B" } : { borderColor: "rgba(255,255,255,.11)" }}
                    className={"group inline-flex shrink-0 items-center gap-2.5 rounded-full border px-4 py-3 text-xs font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/[0.045] hover:text-white " + (active ? "shadow-[0_0_24px_rgba(128,216,255,.12)]" : "bg-white/[0.025] text-white/55")}
                  >
                    <span className="text-sm">{filter.icon}</span>{filter.label}
                    <span className={"rounded-full px-2 py-0.5 text-[10px] tabular-nums " + (active ? "bg-black/10" : "bg-white/[0.07] text-white/35")}>{count}</span>
                  </button>
                );
              })}
            </div>

            <label className="group flex w-full items-center gap-3 rounded-full border border-white/[0.11] bg-white/[0.025] px-4 py-3 transition focus-within:border-[#80D8FF]/50 focus-within:bg-[#80D8FF]/[0.045] lg:max-w-xs">
              <span className="text-lg text-white/35 transition group-focus-within:text-[#80D8FF]">⌕</span>
              <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search transmissions…" aria-label="Search announcements" className="min-w-0 flex-1 bg-transparent text-xs text-white outline-none placeholder:text-white/30" />
              {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search" className="text-xs text-white/40 transition hover:text-white">✕</button>}
            </label>
          </div>

          <div className="mt-7">
            {loading ? (
              <div className="grid gap-4 md:grid-cols-2">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="animate-pulse rounded-[1.5rem] border border-white/[0.07] bg-white/[0.025] p-7">
                    <div className="h-3 w-28 rounded bg-white/10" />
                    <div className="mt-7 h-6 w-3/4 rounded bg-white/10" />
                    <div className="mt-4 h-3 w-full rounded bg-white/[0.07]" />
                    <div className="mt-3 h-3 w-2/3 rounded bg-white/[0.07]" />
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="rounded-[1.5rem] border border-red-400/20 bg-red-400/[0.045] px-6 py-14 text-center">
                <div className="text-3xl text-red-300">⌁</div>
                <p className="mt-4 text-sm text-red-200">{error}</p>
                <button type="button" onClick={() => loadAnnouncements()} className="mt-6 rounded-full border border-red-300/30 px-5 py-2.5 text-xs font-semibold text-red-100 transition hover:bg-red-300/10">Try again</button>
              </div>
            ) : feedItems.length === 0 ? (
              <div className="rounded-[1.5rem] border border-white/[0.08] bg-white/[0.02] px-6 py-16 text-center">
                <div className="signal-empty-orbit mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[#80D8FF]/20 bg-[#80D8FF]/[0.045] text-3xl text-[#80D8FF]">⌁</div>
                <h3 className="mt-7 text-xl font-medium text-white">{search ? "No matching signals." : "Quiet on this frequency."}</h3>
                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-white/40">{search ? "Try another keyword or clear your search to see all updates." : "Nothing has been published here just yet. Check another channel or tune in again soon."}</p>
                {(search || activeFilter !== "all") && (
                  <button type="button" onClick={() => { setSearch(""); setActiveFilter("all"); }} className="mt-6 text-sm font-semibold text-[#80D8FF] transition hover:text-white">Reset filters <span aria-hidden="true">↗</span></button>
                )}
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {feedItems.map((announcement, index) => {
                  const style = categoryStyles[announcement.category] ?? categoryStyles.club;
                  return (
                    <article
                      key={announcement.id}
                      style={{ "--card-color": style.color, "--card-soft": style.soft, "--card-glow": style.glow, animationDelay: (Math.min(index, 8) * 65) + "ms" } as React.CSSProperties}
                      className="signal-card group relative flex min-h-[270px] flex-col overflow-hidden rounded-[1.5rem] border border-white/[0.085] bg-[#0A111E]/85 p-6 transition duration-500 hover:-translate-y-1.5 hover:bg-[#0D1726] hover:shadow-[0_20px_55px_rgba(0,0,0,.22)] sm:p-7"
                    >
                      <div aria-hidden="true" className="absolute -right-14 -top-16 h-44 w-44 rounded-full opacity-0 blur-3xl transition duration-700 group-hover:opacity-100" style={{ backgroundColor: style.glow }} />
                      <div aria-hidden="true" className="absolute bottom-0 left-0 h-[2px] w-0 transition-all duration-700 group-hover:w-full" style={{ backgroundColor: style.color }} />
                      <div className="relative flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.17em]" style={{ borderColor: style.color + "40", color: style.color, backgroundColor: style.soft }}>
                          <span>{style.icon}</span>{categoryNames[announcement.category] ?? announcement.category}
                        </span>
                        <time className="text-[10px] text-white/30">{formatDate(announcement.published_at ?? announcement.created_at)}</time>
                      </div>
                      <h3 className="relative mt-7 text-xl font-medium leading-snug tracking-tight text-white transition duration-300 group-hover:text-[var(--card-color)] sm:text-2xl">{announcement.title}</h3>
                      <p className="relative mt-4 line-clamp-5 whitespace-pre-wrap text-sm leading-7 text-white/50">{announcement.content}</p>
                      <div className="relative mt-auto mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-5">
                        <div className="flex flex-wrap items-center gap-2 text-[10px] text-white/35">
                          {announcement.club_slug && <span className="rounded-full bg-white/[0.045] px-3 py-1.5">{clubNames[announcement.club_slug] ?? announcement.club_slug}</span>}
                          {announcement.category === "college" && <span>College-wide announcement</span>}
                          {announcement.category === "important" && <span className="text-[#FF8EAA]">Priority message</span>}
                        </div>
                        {announcement.category === "event" && announcement.event_slug && (
                          <Link href={"/events/" + announcement.event_slug} className="inline-flex items-center gap-2 text-xs font-semibold transition hover:gap-3" style={{ color: style.color }}>
                            View event <span aria-hidden="true">↗</span>
                          </Link>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <div className="signal-cta relative mt-16 overflow-hidden rounded-[1.8rem] border border-[#80D8FF]/15 bg-gradient-to-br from-[#80D8FF]/[0.09] via-[#80D8FF]/[0.025] to-transparent p-7 sm:p-10">
          <div aria-hidden="true" className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[#80D8FF]/[0.1] blur-[80px]" />
          <div className="relative flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#80D8FF]">Keep exploring</p>
              <h2 className="mt-3 text-2xl font-medium tracking-tight text-white sm:text-3xl">Your next campus story starts here.</h2>
              <p className="mt-3 max-w-lg text-sm leading-7 text-white/45">Discover upcoming events, meet the clubs and find your next reason to get involved.</p>
            </div>
            <Link href="/events" className="group inline-flex shrink-0 items-center justify-center gap-3 self-start rounded-full border border-[#80D8FF]/50 bg-[#80D8FF] px-7 py-4 text-sm font-bold text-[#050811] shadow-[0_0_22px_rgba(128,216,255,.18)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#B5ECFF] hover:shadow-[0_0_40px_rgba(128,216,255,.35)] sm:self-auto">
              Explore events <span className="transition-transform duration-300 group-hover:translate-x-1">↗</span>
            </Link>
          </div>
        </div>
      </section>

      <style jsx>{\`
        .signal-page { isolation: isolate; background: #050811; }
        .signal-grid { opacity: .22; background-image: linear-gradient(rgba(128,216,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(128,216,255,.045) 1px, transparent 1px); background-size: 58px 58px; mask-image: linear-gradient(to bottom, black, transparent 78%); }
        .signal-orb { z-index: -1; border-radius: 9999px; pointer-events: none; }
        .signal-orb-one { width: 32rem; height: 32rem; top: 3rem; left: -16rem; background: radial-gradient(circle, rgba(128,216,255,.12), transparent 68%); animation: signal-drift 18s ease-in-out infinite alternate; }
        .signal-orb-two { width: 34rem; height: 34rem; top: 42rem; right: -19rem; background: radial-gradient(circle, rgba(197,163,255,.09), transparent 68%); animation: signal-drift 22s ease-in-out infinite alternate-reverse; }
        .signal-orb-three { width: 30rem; height: 30rem; bottom: 2rem; left: 15%; background: radial-gradient(circle, rgba(141,228,176,.055), transparent 68%); }
        .signal-hero { background-image: radial-gradient(ellipse at 85% 15%, rgba(128,216,255,.09), transparent 36%), linear-gradient(125deg, rgba(9,18,32,.98), rgba(5,10,20,.96)); }
        .signal-scan { opacity: .35; background: linear-gradient(115deg, transparent 25%, rgba(128,216,255,.045) 48%, transparent 70%); transform: translateX(-100%); animation: signal-scan 9s ease-in-out infinite; }
        .signal-orbit { animation: signal-spin 32s linear infinite; }
        .signal-gradient-text { color: #80D8FF; background: linear-gradient(100deg, #80D8FF 5%, #B5ECFF 35%, #C5A3FF 72%, #80D8FF 100%); background-size: 220% auto; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; animation: signal-gradient 8s linear infinite; }
        .signal-stat { transition: transform .35s ease, border-color .35s ease, background .35s ease; }
        .signal-stat:hover { transform: translateY(-4px); border-color: rgba(128,216,255,.25); background-color: rgba(255,255,255,.055); }
        .signal-card { animation: signal-enter .55s both; }
        .signal-empty-orbit { animation: signal-breathe 4s ease-in-out infinite; }
        @keyframes signal-drift { from { transform: translate3d(0,0,0) scale(1); } to { transform: translate3d(35px,25px,0) scale(1.08); } }
        @keyframes signal-scan { 0%, 35% { transform: translateX(-100%); } 75%, 100% { transform: translateX(100%); } }
        @keyframes signal-spin { to { transform: rotate(360deg); } }
        @keyframes signal-gradient { to { background-position: 220% center; } }
        @keyframes signal-enter { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes signal-breathe { 0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(128,216,255,0); } 50% { transform: scale(1.06); box-shadow: 0 0 35px 2px rgba(128,216,255,.12); } }
        @media (prefers-reduced-motion: reduce) {
          .signal-orb, .signal-scan, .signal-orbit, .signal-gradient-text, .signal-card, .signal-empty-orbit { animation: none !important; }
          .signal-stat, .signal-card, .signal-cta, .signal-featured { transition: none !important; }
        }
      \`}</style>
    </main>
  );
}
