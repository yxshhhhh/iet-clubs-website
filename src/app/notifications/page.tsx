"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  CSSProperties,
  MouseEvent as ReactMouseEvent,
  PointerEvent,
} from "react";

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
  { label: "Important", value: "important", symbol: "✦" },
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
  {
    label: string;
    symbol: string;
    color: string;
    border: string;
    surface: string;
    glow: string;
    dot: string;
    orb: string;
  }
> = {
  event: {
    label: "Event",
    symbol: "↗",
    color: "text-[#80D8FF]",
    border: "border-[#80D8FF]/25",
    surface: "bg-[#80D8FF]/[0.08]",
    glow: "group-hover:shadow-[0_20px_65px_rgba(128,216,255,0.10)]",
    dot: "bg-[#80D8FF]",
    orb: "bg-[#80D8FF]/20",
  },
  club: {
    label: "Club",
    symbol: "◈",
    color: "text-violet-300",
    border: "border-violet-300/25",
    surface: "bg-violet-300/[0.08]",
    glow: "group-hover:shadow-[0_20px_65px_rgba(167,139,250,0.10)]",
    dot: "bg-violet-300",
    orb: "bg-violet-300/20",
  },
  college: {
    label: "College",
    symbol: "⌂",
    color: "text-emerald-300",
    border: "border-emerald-300/25",
    surface: "bg-emerald-300/[0.08]",
    glow: "group-hover:shadow-[0_20px_65px_rgba(110,231,183,0.10)]",
    dot: "bg-emerald-300",
    orb: "bg-emerald-300/20",
  },
  important: {
    label: "Important",
    symbol: "✦",
    color: "text-amber-300",
    border: "border-amber-300/25",
    surface: "bg-amber-300/[0.08]",
    glow: "group-hover:shadow-[0_20px_65px_rgba(252,211,77,0.10)]",
    dot: "bg-amber-300",
    orb: "bg-amber-300/20",
  },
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

function getTimestamp(announcement: Announcement) {
  const date = new Date(
    announcement.published_at ?? announcement.created_at
  ).getTime();

  return Number.isNaN(date) ? 0 : date;
}

function getRelativeDate(date: string | null) {
  if (!date) return "Just posted";

  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) return "Recently posted";

  const difference = Date.now() - timestamp;
  const minutes = Math.floor(difference / 60000);
  const hours = Math.floor(difference / 3600000);
  const days = Math.floor(difference / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return formatDate(date);
}

/* -------------------------------------------------------
   Announcement card
------------------------------------------------------- */

function AnnouncementCard({
  announcement,
  index,
}: {
  announcement: Announcement;
  index: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [pointer, setPointer] = useState({ x: 50, y: 50 });
  const [hovering, setHovering] = useState(false);

  const meta = categoryMeta[announcement.category];

  const source = announcement.club_slug
    ? clubNames[announcement.club_slug] ?? announcement.club_slug
    : announcement.category === "college"
      ? "College-wide announcement"
      : "IET Campus";

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    setTilt({
      x: (0.5 - y / rect.height) * 7,
      y: (x / rect.width - 0.5) * 7,
    });

    setPointer({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
    });

    setHovering(true);
  }

  function handlePointerLeave() {
    setTilt({ x: 0, y: 0 });
    setHovering(false);
  }

  return (
    <article
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: hovering
          ? `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(-5px)`
          : "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)",
        transition: hovering
          ? "transform 80ms linear"
          : "transform 500ms cubic-bezier(0.2, 0.8, 0.2, 1)",
        backgroundImage: `radial-gradient(circle at ${pointer.x}% ${pointer.y}%, rgba(128,216,255,0.09), transparent 38%)`,
      }}
      className={`reveal-on-scroll group relative flex min-h-[300px] flex-col overflow-hidden rounded-[1.7rem] border border-white/[0.08] bg-[#0A1220]/90 p-6 opacity-0 translate-y-8 transition-[border-color,background-color,box-shadow,opacity] duration-700 hover:border-white/25 hover:bg-[#0D1929] sm:p-7 ${meta.glow}`}
    >
      <div
        className={`pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full opacity-0 blur-[75px] transition duration-700 group-hover:opacity-100 ${meta.orb}`}
      />

      <div
        className={`absolute inset-x-0 top-0 h-px opacity-40 transition duration-500 group-hover:opacity-100 ${meta.dot}`}
      />

      <div className="relative flex items-center justify-between gap-3">
        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em] ${meta.color} ${meta.border} ${meta.surface}`}
        >
          <span>{meta.symbol}</span>
          {meta.label}
        </span>

        <span className="text-[10px] text-white/30">
          {getRelativeDate(
            announcement.published_at ?? announcement.created_at
          )}
        </span>
      </div>

      <div className="relative mt-8 flex-1">
        <h3 className="text-xl font-semibold leading-snug tracking-[-0.03em] text-white transition duration-300 group-hover:text-[#80D8FF] sm:text-2xl">
          {announcement.title}
        </h3>

        <p
          className={`mt-4 whitespace-pre-wrap text-sm leading-7 text-white/45 ${
            expanded ? "" : "line-clamp-3"
          }`}
        >
          {announcement.content}
        </p>

        {announcement.content.length > 150 && (
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#80D8FF] transition hover:gap-3 hover:text-white"
          >
            {expanded ? "Show less" : "Read full update"}
            <span
              className={`transition-transform duration-300 ${
                expanded ? "rotate-180" : ""
              }`}
            >
              ↓
            </span>
          </button>
        )}
      </div>

      <div className="relative mt-8 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-5">
        <div className="flex min-w-0 items-center gap-2 text-[10px] text-white/35">
          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dot}`} />
          <span className="truncate">{source}</span>
        </div>

        {announcement.category === "event" && announcement.event_slug ? (
          <Link
            href={`/events/${announcement.event_slug}`}
            className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold text-[#80D8FF] transition duration-300 hover:gap-3 hover:text-white"
          >
            Explore event <span>↗</span>
          </Link>
        ) : (
          <span className="text-[9px] tabular-nums tracking-[0.2em] text-white/20">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
      </div>

      <span className="pointer-events-none absolute bottom-4 right-6 text-[8px] font-bold uppercase tracking-[0.2em] text-white/0 transition duration-300 group-hover:text-white/20">
        IET / SIGNAL
      </span>
    </article>
  );
}

/* -------------------------------------------------------
   Interactive hero
------------------------------------------------------- */

type HeroFilter = "club" | "event" | "important";

type HeroCounts = {
  all: number;
  event: number;
  club: number;
  college: number;
  important: number;
};

type Spark = {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  spin: number;
  size: number;
  symbol: string;
  color: string;
  kind: "burst" | "trail";
};

const sparkSymbols = ["✦", "✧", "✳", "◈"];
const sparkColors = ["#80D8FF", "#C4B5FD", "#6EE7B7", "#FCD34D"];

/* The three floating words around the signal. Each one lights up its
   matching orbit dot on hover and filters the feed on click. */
const signalNodes = [
  {
    key: "club",
    eyebrow: "Discover",
    title: "Club stories",
    symbol: "◈",
    position: "left-[1%] top-[14%] text-left",
    chipSide: "left-2",
    eyebrowColor: "text-violet-200/65",
    symbolColor: "text-violet-300",
    motion: "signal-label-one",
    unit: ["club post", "club posts"],
  },
  {
    key: "event",
    eyebrow: "Experience",
    title: "Upcoming events",
    symbol: "↗",
    position: "right-[0%] top-[43%] text-right",
    chipSide: "right-2",
    eyebrowColor: "text-[#80D8FF]/65",
    symbolColor: "text-[#80D8FF]",
    motion: "signal-label-two",
    unit: ["event", "events"],
  },
  {
    key: "important",
    eyebrow: "Keep in mind",
    title: "Campus updates",
    symbol: "✦",
    position: "bottom-[10%] left-[10%] text-left",
    chipSide: "left-2",
    eyebrowColor: "text-amber-200/65",
    symbolColor: "text-amber-300",
    motion: "signal-label-three",
    unit: ["alert", "alerts"],
  },
] as const;

function depth(value: number) {
  return { "--depth": value } as CSSProperties;
}

function useCountUp(target: number, enabled: boolean, reduced: boolean) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!enabled) return;

    if (reduced || target === 0) {
      setValue(target);
      return;
    }

    let frame = 0;
    const start = performance.now();
    const duration = 900;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      setValue(Math.round(target * eased));

      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [target, enabled, reduced]);

  return value;
}

/* Splits a headline into individual letters so each one can spring up
   when the cursor passes over it. The gradient is sliced per letter so
   background-clip:text keeps working on transformed elements. */
function HeadlineLetters({
  text,
  offset = 0,
  gradient = false,
}: {
  text: string;
  offset?: number;
  gradient?: boolean;
}) {
  const letters = Array.from(text);

  return (
    <>
      {letters.map((letter, index) => {
        if (letter === " ") return " ";

        return (
          <span
            key={index}
            aria-hidden="true"
            className={`hero-letter ${
              gradient ? "hero-letter-gradient" : "hero-letter-plain"
            }`}
            style={
              {
                "--d": `${(offset + index) * 38}ms`,
                "--gi": index,
                "--gn": letters.length,
              } as CSSProperties
            }
          >
            {letter}
          </span>
        );
      })}
    </>
  );
}

function CampusHero({
  loading,
  counts,
  reducedMotion,
  onPick,
}: {
  loading: boolean;
  counts: HeroCounts;
  reducedMotion: boolean;
  onPick: (filter: HeroFilter) => void;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const ctaAnchorRef = useRef<HTMLSpanElement>(null);
  const ctaRef = useRef<HTMLSpanElement>(null);
  const sparkId = useRef(0);
  const lastTrail = useRef({ x: 0, y: 0 });

  const [sparks, setSparks] = useState<Spark[]>([]);
  const [activeNode, setActiveNode] = useState<HeroFilter | null>(null);
  const [spin, setSpin] = useState(0);
  const [pokes, setPokes] = useState(0);
  const [ring, setRing] = useState(0);

  const updatesCount = useCountUp(counts.all, !loading, reducedMotion);
  const importantCount = useCountUp(counts.important, !loading, reducedMotion);

  const addSparks = useCallback(
    (x: number, y: number, count: number, kind: "burst" | "trail") => {
      const created: Spark[] = Array.from({ length: count }, (_, index) => {
        sparkId.current += 1;

        const angle =
          kind === "burst"
            ? (Math.PI * 2 * index) / count + Math.random() * 0.6
            : -Math.PI / 2 + (Math.random() - 0.5) * 1.2;

        const distance =
          kind === "burst"
            ? 60 + Math.random() * 80
            : 16 + Math.random() * 22;

        return {
          id: sparkId.current,
          x,
          y,
          dx: Math.cos(angle) * distance,
          dy: Math.sin(angle) * distance,
          spin: (Math.random() - 0.5) * 260,
          size: kind === "burst" ? 12 + Math.random() * 12 : 9 + Math.random() * 6,
          symbol: sparkSymbols[Math.floor(Math.random() * sparkSymbols.length)],
          color: sparkColors[Math.floor(Math.random() * sparkColors.length)],
          kind,
        };
      });

      const ids = new Set(created.map((spark) => spark.id));

      setSparks((previous) => [...previous, ...created].slice(-48));

      window.setTimeout(
        () => setSparks((previous) => previous.filter((spark) => !ids.has(spark.id))),
        kind === "burst" ? 1000 : 1150
      );
    },
    []
  );

  function resetPointer() {
    const root = rootRef.current;

    if (root) {
      root.style.setProperty("--px", "0");
      root.style.setProperty("--py", "0");
    }

    if (ctaRef.current) ctaRef.current.style.translate = "0px 0px";
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || reducedMotion) return;

    const root = rootRef.current;
    if (!root) return;

    const rect = root.getBoundingClientRect();

    /* Parallax: -1 … 1 across the hero */
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;

    root.style.setProperty("--px", nx.toFixed(3));
    root.style.setProperty("--py", ny.toFixed(3));

    /* Magnetic button */
    const anchor = ctaAnchorRef.current;
    const cta = ctaRef.current;

    if (anchor && cta) {
      const box = anchor.getBoundingClientRect();
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      const distance = Math.hypot(dx, dy);
      const reach = 160;

      if (distance < reach) {
        const pull = (1 - distance / reach) * 0.32;
        cta.style.translate = `${dx * pull}px ${dy * pull}px`;
      } else {
        cta.style.translate = "0px 0px";
      }
    }

    /* Sparkle trail */
    const moved = Math.hypot(
      event.clientX - lastTrail.current.x,
      event.clientY - lastTrail.current.y
    );

    if (moved > 44) {
      lastTrail.current = { x: event.clientX, y: event.clientY };
      addSparks(event.clientX - rect.left, event.clientY - rect.top, 1, "trail");
    }
  }

  function handleClick(event: ReactMouseEvent<HTMLElement>) {
    if (reducedMotion) return;
    if ((event.target as HTMLElement).closest("a, button")) return;

    const root = rootRef.current;
    if (!root) return;

    const rect = root.getBoundingClientRect();

    addSparks(event.clientX - rect.left, event.clientY - rect.top, 9, "burst");
  }

  function pokeSignal(event: ReactMouseEvent<HTMLButtonElement>) {
    const next = pokes + 1;

    setPokes(next);
    setSpin((value) => value + 360);
    setRing((value) => value + 1);

    if (reducedMotion) return;

    const root = rootRef.current;
    if (!root) return;

    const rootRect = root.getBoundingClientRect();
    const rect = event.currentTarget.getBoundingClientRect();

    addSparks(
      rect.left + rect.width / 2 - rootRect.left,
      rect.top + rect.height / 2 - rootRect.top,
      next % 5 === 0 ? 24 : 12,
      "burst"
    );
  }

  const hint =
    pokes === 0
      ? "Tap the signal ✳"
      : pokes < 5
        ? `Signal boosted ×${pokes}`
        : pokes < 10
          ? "The campus is buzzing ✦"
          : "Okay, you found us ◈";

  return (
    <>
      <section
        ref={rootRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointer}
        onClick={handleClick}
        className="relative min-h-[620px] pt-2 pb-10 sm:pt-3 sm:pb-14 lg:min-h-[680px] lg:pt-4 lg:pb-16"
      >
        {/* Soft colour atmosphere */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-44 top-12 -z-10 h-[34rem] w-[34rem] rounded-full bg-[#1686B8]/[0.13] blur-[130px]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-36 top-0 -z-10 h-[30rem] w-[30rem] rounded-full bg-violet-500/[0.10] blur-[130px]"
        />

        <div className="relative grid min-h-[520px] min-w-0 items-center gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
          {/* Left: typography and actions */}
          <div className="relative z-10">
            <div className="hero-enter flex flex-wrap items-center gap-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#80D8FF]">
                IET / The campus network
              </span>

              <span className="h-px w-8 bg-white/20" />

              <span className="inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.17em] text-emerald-200">
                <span className="relative flex h-2 w-2">
                  <span className="absolute h-full w-full animate-ping rounded-full bg-emerald-300 opacity-50" />
                  <span className="relative h-2 w-2 rounded-full bg-emerald-300" />
                </span>
                Campus online
              </span>
            </div>

            <h1
              aria-label="Something is happening."
              className="hero-title mt-9 w-full max-w-full text-[clamp(3.1rem,7.1vw,5.4rem)] font-semibold leading-[1.02] tracking-[-0.04em] [word-spacing:0.12em]"
            >
              <span
                className="hero-title-line parallax block whitespace-nowrap"
                style={depth(-5)}
              >
                <HeadlineLetters text="Something" />
              </span>

              <span
                className="hero-title-line parallax block whitespace-nowrap"
                style={depth(5)}
              >
                <HeadlineLetters text="is happening" offset={9} gradient />
                <span
                  aria-hidden="true"
                  className="hero-letter hero-letter-dot"
                  style={{ "--d": `${21 * 38}ms` } as CSSProperties}
                >
                  .
                </span>
              </span>
            </h1>

            <p className="hero-enter mt-8 max-w-xl text-sm leading-7 text-white/50 sm:text-base sm:leading-8">
              New ideas are taking shape. New people are finding their
              circles. Discover the events, stories and moments moving life
              at IET.
            </p>

            <div className="hero-enter mt-9 flex flex-wrap items-center gap-4">
              <span ref={ctaAnchorRef} className="inline-flex">
                <span ref={ctaRef} className="magnetic inline-flex">
                  <Link
                    href="/clubs"
                    className="group relative z-20 inline-flex min-h-[56px] items-center justify-center gap-3 rounded-full border border-white/15 bg-white/[0.025] px-8 py-4 text-sm font-semibold text-white/75 transition-all duration-300 hover:-translate-y-1 hover:border-[#80D8FF]/50 hover:bg-[#80D8FF]/10 hover:!text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80D8FF]"
                  >
                    <span>Find your community</span>
                    <span className="text-[#80D8FF] transition-transform duration-300 group-hover:translate-x-1">
                      ↗
                    </span>
                  </Link>
                </span>
              </span>
            </div>

            {/* Live numbers */}
            <div className="hero-enter mt-12 flex flex-wrap items-center gap-6 sm:gap-8">
              <div className="flex items-center gap-3">
                <span className="text-3xl font-semibold tabular-nums text-white">
                  {loading ? "—" : updatesCount}
                </span>
                <span className="max-w-[70px] text-[9px] font-semibold uppercase leading-4 tracking-[0.17em] text-white/35">
                  Campus updates
                </span>
              </div>

              <span className="h-9 w-px bg-white/10" />

              <div className="flex items-center gap-3">
                <span className="text-3xl font-semibold tabular-nums text-amber-300">
                  {loading ? "—" : importantCount}
                </span>
                <span className="max-w-[70px] text-[9px] font-semibold uppercase leading-4 tracking-[0.17em] text-white/35">
                  Priority alerts
                </span>
              </div>
            </div>
          </div>

          {/* Right: living signal composition */}
          <div className="signal-stage relative mx-auto flex h-[390px] w-full max-w-[520px] items-center justify-center sm:h-[470px] lg:h-[530px]">
            <div className="signal-tilt absolute inset-0 flex items-center justify-center">
              {/* Large atmospheric glow */}
              <div
                className="signal-aura parallax absolute h-[290px] w-[290px] rounded-full bg-[#80D8FF]/[0.08] blur-[75px] sm:h-[370px] sm:w-[370px]"
                style={depth(-10)}
              />

              {/* Orbit paths */}
              <div
                className="signal-orbit signal-orbit-a parallax absolute h-[280px] w-[280px] rounded-full border border-[#80D8FF]/20 sm:h-[370px] sm:w-[370px]"
                style={depth(6)}
              />

              <div
                className="signal-orbit signal-orbit-b parallax absolute h-[220px] w-[220px] rounded-full border border-dashed border-violet-300/25 sm:h-[290px] sm:w-[290px]"
                style={depth(11)}
              />

              <div
                className="signal-orbit signal-orbit-c parallax absolute h-[145px] w-[145px] rounded-full border border-white/10 sm:h-[195px] sm:w-[195px]"
                style={depth(16)}
              />

              {/* Orbiting points — they swell when their label is hovered */}
              <span
                data-active={activeNode === "club" ? "true" : undefined}
                style={depth(24)}
                className="orbit-point orbit-point-a parallax absolute left-[18%] top-[22%] h-2 w-2 rounded-full bg-violet-300 shadow-[0_0_18px_#C4B5FD]"
              />

              <span
                data-active={activeNode === "event" ? "true" : undefined}
                style={depth(24)}
                className="orbit-point orbit-point-b parallax absolute right-[15%] top-[30%] h-2.5 w-2.5 rounded-full bg-[#80D8FF] shadow-[0_0_18px_#80D8FF]"
              />

              <span
                style={depth(24)}
                className="orbit-point orbit-point-c parallax absolute bottom-[18%] left-[25%] h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_18px_#6EE7B7]"
              />

              <span
                data-active={activeNode === "important" ? "true" : undefined}
                style={depth(24)}
                className="orbit-point orbit-point-d parallax absolute bottom-[25%] right-[22%] h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_15px_#FCD34D]"
              />

              {/* Centre symbol — tap it */}
              <button
                type="button"
                onClick={pokeSignal}
                aria-label="Boost the campus signal"
                style={depth(14)}
                className="signal-centre parallax group relative z-10 flex h-28 w-28 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80D8FF] sm:h-36 sm:w-36"
              >
                <div className="absolute inset-0 rounded-full border border-[#80D8FF]/25 transition-colors duration-300 group-hover:border-[#80D8FF]/70" />
                <div className="absolute inset-3 rounded-full border border-dashed border-violet-300/25 transition-colors duration-300 group-hover:border-violet-300/60" />
                <div className="absolute inset-6 rounded-full bg-[#80D8FF]/[0.06] shadow-[0_0_55px_rgba(128,216,255,0.12)] transition-colors duration-300 group-hover:bg-[#80D8FF]/[0.12]" />

                {ring > 0 && !reducedMotion && (
                  <span
                    key={ring}
                    aria-hidden="true"
                    className="signal-ring pointer-events-none absolute inset-0 rounded-full border border-[#80D8FF]/60"
                  />
                )}

                <span
                  className="signal-star relative text-6xl font-light text-[#A9E7FF] drop-shadow-[0_0_24px_rgba(128,216,255,0.75)] sm:text-7xl"
                  style={{ "--spin": `${spin}deg` } as CSSProperties}
                >
                  ✳
                </span>
              </button>

              {/* Floating words — each one filters the feed */}
              {signalNodes.map((node) => {
                const count = counts[node.key];

                return (
                  <button
                    key={node.key}
                    type="button"
                    onClick={() => onPick(node.key)}
                    onPointerEnter={() => setActiveNode(node.key)}
                    onPointerLeave={() => setActiveNode(null)}
                    onFocus={() => setActiveNode(node.key)}
                    onBlur={() => setActiveNode(null)}
                    style={depth(32)}
                    className={`signal-label ${node.motion} parallax group/node absolute -m-2 cursor-pointer rounded-xl p-2 outline-none focus-visible:ring-2 focus-visible:ring-[#80D8FF]/60 ${node.position}`}
                  >
                    <span
                      className={`block text-[8px] font-bold uppercase tracking-[0.25em] ${node.eyebrowColor}`}
                    >
                      {node.eyebrow}
                    </span>
                    <span className="mt-1 block text-sm font-semibold text-white/85 transition-colors duration-300 group-hover/node:text-white sm:text-base">
                      {node.title}{" "}
                      <span className={node.symbolColor}>{node.symbol}</span>
                    </span>

                    <span
                      className={`pointer-events-none absolute top-full whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.16em] text-white/45 opacity-0 transition-opacity duration-300 group-hover/node:opacity-100 group-focus-visible/node:opacity-100 ${node.chipSide}`}
                    >
                      {loading
                        ? "Loading…"
                        : `${count} ${count === 1 ? node.unit[0] : node.unit[1]} · explore ↗`}
                    </span>
                  </button>
                );
              })}

              {/* Decorative tiny sparks */}
              <span
                style={depth(40)}
                className="signal-spark parallax absolute left-[48%] top-[5%] text-lg text-[#80D8FF]"
              >
                ✧
              </span>
              <span
                style={depth(40)}
                className="signal-spark signal-spark-two parallax absolute right-[9%] bottom-[16%] text-xl text-violet-300"
              >
                ✦
              </span>
              <span
                style={depth(40)}
                className="signal-spark signal-spark-three parallax absolute bottom-[29%] left-[5%] text-sm text-emerald-300"
              >
                ✧
              </span>
            </div>

            <p
              aria-live="polite"
              className="pointer-events-none absolute inset-x-0 bottom-0 text-center text-[9px] font-semibold uppercase tracking-[0.22em] text-white/30"
            >
              {hint}
            </p>
          </div>
        </div>

        {/* Hero footer */}
        <div className="relative mt-7 flex items-center justify-between border-t border-white/[0.08] pt-5 text-[9px] font-semibold uppercase tracking-[0.22em] text-white/30">
          <span>
            <span className="mr-3 text-[#80D8FF]">01</span>
            The campus bulletin
          </span>
          <span>IET · Udaipur</span>
        </div>

        {/* Sparkle trail and click bursts */}
        {sparks.map((spark) => (
          <span
            key={spark.id}
            aria-hidden="true"
            className={`hero-spark ${
              spark.kind === "trail" ? "hero-spark-trail" : ""
            }`}
            style={
              {
                left: spark.x,
                top: spark.y,
                color: spark.color,
                fontSize: spark.size,
                "--dx": `${spark.dx}px`,
                "--dy": `${spark.dy}px`,
                "--spin": `${spark.spin}deg`,
              } as CSSProperties
            }
          >
            {spark.symbol}
          </span>
        ))}
      </section>

      {/* Global on purpose: HeadlineLetters renders outside this scope */}
      <style jsx global>{`
        .hero-enter {
          animation: hero-enter 900ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
        }

        @keyframes hero-enter {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Cursor depth: every .parallax element moves by --depth px */
        .parallax {
          translate: calc(var(--px, 0) * var(--depth, 0) * 1px)
            calc(var(--py, 0) * var(--depth, 0) * 1px);
          transition:
            translate 450ms cubic-bezier(0.2, 0.8, 0.2, 1),
            scale 350ms cubic-bezier(0.2, 0.8, 0.2, 1);
        }

        .signal-tilt {
          transform-style: preserve-3d;
          transform: rotateX(calc(var(--py, 0) * -6deg))
            rotateY(calc(var(--px, 0) * 8deg));
          transition: transform 450ms cubic-bezier(0.2, 0.8, 0.2, 1);
        }

        .magnetic {
          transition: translate 250ms cubic-bezier(0.2, 0.8, 0.2, 1);
        }

        /* Headline letters */
        .hero-letter {
          display: inline-block;
          /* padding keeps descenders and side overhang inside the
             background-clip:text box; negative margin cancels it out */
          padding: 0 0.06em 0.16em;
          margin: 0 -0.06em -0.16em;
          animation: letter-in 850ms var(--d, 0ms) cubic-bezier(0.2, 0.8, 0.2, 1)
            both;
          transition:
            translate 500ms cubic-bezier(0.34, 1.56, 0.64, 1),
            rotate 500ms cubic-bezier(0.34, 1.56, 0.64, 1),
            color 250ms ease;
        }

        .hero-letter:hover {
          translate: 0 -0.11em;
          rotate: -5deg;
        }

        .hero-letter-plain:hover {
          color: #80d8ff;
        }

        .hero-letter-gradient {
          background-image: linear-gradient(90deg, #a78bfa 0%, #80d8ff 100%);
          background-repeat: no-repeat;
          /* each letter shows its own slice of one shared gradient */
          background-size: calc(var(--gn, 1) * 100%) 100%;
          background-position: calc(var(--gi, 0) / (var(--gn, 2) - 1) * 100%) 0;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          -webkit-text-fill-color: transparent;
        }

        .hero-letter-dot {
          color: #80d8ff;
        }

        @keyframes letter-in {
          from {
            opacity: 0;
            transform: translateY(0.45em) rotate(6deg);
            filter: blur(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0) rotate(0deg);
            filter: blur(0);
          }
        }

        /* Signal visual */
        .signal-stage {
          perspective: 1000px;
        }

        .signal-aura {
          animation: aura-breathe 7s ease-in-out infinite;
        }

        .signal-orbit {
          pointer-events: none;
          transform-style: preserve-3d;
        }

        .signal-orbit-a {
          animation: orbit-spin 42s linear infinite;
          box-shadow: 0 0 55px rgba(128, 216, 255, 0.025);
        }

        .signal-orbit-b {
          animation: orbit-spin 32s linear infinite reverse;
        }

        .signal-orbit-c {
          animation: orbit-breathe 6s ease-in-out infinite;
        }

        .signal-centre {
          animation: centre-float 5s ease-in-out infinite;
        }

        .signal-star {
          transform: rotate(var(--spin, 0deg));
          transition: transform 900ms cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .signal-ring {
          animation: ring-out 900ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }

        .orbit-point {
          animation: point-pulse 3.5s ease-in-out infinite;
        }

        .orbit-point[data-active="true"] {
          scale: 2.6;
          filter: brightness(1.35);
        }

        .orbit-point-b {
          animation-delay: -1s;
        }

        .orbit-point-c {
          animation-delay: -2s;
        }

        .orbit-point-d {
          animation-delay: -2.7s;
        }

        .signal-label {
          z-index: 5;
          animation: label-float 6s ease-in-out infinite;
          text-shadow: 0 2px 20px rgba(5, 8, 17, 0.9);
        }

        .signal-label:hover,
        .signal-label:focus-visible {
          scale: 1.07;
        }

        .signal-label-two {
          animation-delay: -2s;
        }

        .signal-label-three {
          animation-delay: -4s;
        }

        .signal-spark {
          animation: spark-float 4s ease-in-out infinite;
          text-shadow: 0 0 16px currentColor;
        }

        .signal-spark-two {
          animation-delay: -1.5s;
        }

        .signal-spark-three {
          animation-delay: -2.5s;
        }

        /* Sparkle trail and click bursts */
        .hero-spark {
          position: absolute;
          z-index: 30;
          pointer-events: none;
          line-height: 1;
          text-shadow: 0 0 14px currentColor;
          animation: spark-burst 950ms cubic-bezier(0.15, 0.8, 0.3, 1) forwards;
        }

        .hero-spark-trail {
          animation-name: spark-trail;
          animation-duration: 1100ms;
          animation-timing-function: ease-out;
        }

        @keyframes spark-burst {
          0% {
            opacity: 0;
            transform: translate(-50%, -50%) translate(0, 0) scale(0.3)
              rotate(0deg);
          }
          15% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%) translate(var(--dx), var(--dy))
              scale(1) rotate(var(--spin));
          }
        }

        @keyframes spark-trail {
          0% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.4);
          }
          20% {
            opacity: 0.8;
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%) translate(var(--dx), var(--dy))
              scale(0.9) rotate(var(--spin));
          }
        }

        @keyframes ring-out {
          from {
            opacity: 0.7;
            transform: scale(0.6);
          }
          to {
            opacity: 0;
            transform: scale(2.6);
          }
        }

        @keyframes orbit-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes orbit-breathe {
          0%,
          100% {
            transform: scale(0.94);
            opacity: 0.45;
          }
          50% {
            transform: scale(1.06);
            opacity: 1;
          }
        }

        @keyframes centre-float {
          0%,
          100% {
            transform: translateY(0) rotate(-3deg);
          }
          50% {
            transform: translateY(-9px) rotate(3deg);
          }
        }

        @keyframes point-pulse {
          0%,
          100% {
            opacity: 0.5;
            transform: scale(0.8);
          }
          50% {
            opacity: 1;
            transform: scale(1.3);
          }
        }

        @keyframes label-float {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-9px);
          }
        }

        @keyframes spark-float {
          0%,
          100% {
            transform: translateY(0) rotate(0deg);
            opacity: 0.55;
          }
          50% {
            transform: translateY(-12px) rotate(25deg);
            opacity: 1;
          }
        }

        @keyframes aura-breathe {
          0%,
          100% {
            opacity: 0.55;
            transform: scale(0.92);
          }
          50% {
            opacity: 1;
            transform: scale(1.12);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .hero-enter,
          .hero-letter,
          .signal-aura,
          .signal-orbit-a,
          .signal-orbit-b,
          .signal-orbit-c,
          .signal-centre,
          .orbit-point,
          .signal-label,
          .signal-spark {
            animation: none !important;
          }

          .parallax,
          .hero-letter,
          .signal-star,
          .magnetic {
            transition: none !important;
            translate: none !important;
          }

          .signal-tilt {
            transform: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </>
  );
}

/* -------------------------------------------------------
   Main page
------------------------------------------------------- */

export default function NotificationsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cursor, setCursor] = useState({ x: 50, y: 20 });
  const [cursorActive, setCursorActive] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const loadAnnouncements = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/announcements?limit=100");

      if (!response.ok) {
        throw new Error("Could not load announcements.");
      }

      const data = await response.json();
      setAnnouncements(data.announcements ?? []);
    } catch {
      setError("We couldn't load the latest updates. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnnouncements();
  }, [loadAnnouncements]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => setReducedMotion(media.matches);

    update();
    media.addEventListener("change", update);

    return () => media.removeEventListener("change", update);
  }, []);

  /* Scroll reveal */
  useEffect(() => {
    const elements = document.querySelectorAll(".reveal-on-scroll");

    if (reducedMotion || !("IntersectionObserver" in window)) {
      elements.forEach((element) => {
        element.classList.remove("opacity-0", "translate-y-8");
        element.classList.add("opacity-100", "translate-y-0");
      });

      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("opacity-0", "translate-y-8");
            entry.target.classList.add("opacity-100", "translate-y-0");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [
    loading,
    activeFilter,
    searchQuery,
    announcements,
    reducedMotion,
  ]);

  const counts = useMemo(() => {
    return {
      all: announcements.length,
      event: announcements.filter((item) => item.category === "event").length,
      club: announcements.filter((item) => item.category === "club").length,
      college: announcements.filter((item) => item.category === "college")
        .length,
      important: announcements.filter(
        (item) => item.category === "important"
      ).length,
    };
  }, [announcements]);

  const feedRef = useRef<HTMLElement>(null);

  const handleHeroPick = useCallback(
    (filter: HeroFilter) => {
      setActiveFilter(filter);
      setSearchQuery("");

      feedRef.current?.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    },
    [reducedMotion]
  );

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
    ? matchingAnnouncements.filter(
        (item) => item.id !== featuredAnnouncement.id
      )
    : matchingAnnouncements;

  return (
    <main
      className="relative min-h-screen overflow-x-clip bg-[#050811] px-5 pb-28 pt-20 text-white sm:px-8 sm:pt-24 lg:px-12"
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || reducedMotion) return;

        setCursor({
          x: (event.clientX / window.innerWidth) * 100,
          y: (event.clientY / window.innerHeight) * 100,
        });

        setCursorActive(true);
      }}
      onPointerLeave={() => setCursorActive(false)}
    >
      {/* FIXED BACKGROUND DOT FIELD */}
      <div className="starfield" aria-hidden="true">
        {Array.from({ length: 65 }, (_, index) => {
          const size = 1.5 + (index % 4) * 0.7;
          const driftDuration = 18 + (index % 9) * 4;
          const twinkleDuration = 2.8 + (index % 7) * 0.65;

          return (
            <span
              key={index}
              className="star"
              style={{
                left: `${(index * 37 + 11) % 100}%`,
                top: `${(index * 61 + 7) % 100}%`,
                width: `${size}px`,
                height: `${size}px`,
                animationDelay: `${(index % 11) * -2.3}s, ${(index % 8) * -0.8}s`,
                animationDuration: `${driftDuration}s, ${twinkleDuration}s`,
              }}
            />
          );
        })}
      </div>

      {/* Cursor atmosphere — no hero panel or rectangular spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[2] transition-opacity duration-500"
        style={{
          opacity: cursorActive && !reducedMotion ? 1 : 0,
          background: `radial-gradient(450px circle at ${cursor.x}% ${cursor.y}%, rgba(74,160,210,0.065), transparent 72%)`,
        }}
      />

      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[850px] bg-[radial-gradient(ellipse_at_50%_0%,rgba(42,111,160,0.19),transparent_65%)]" />

      <div className="pointer-events-none absolute -left-56 top-[50rem] z-0 h-[35rem] w-[35rem] rounded-full bg-violet-500/[0.07] blur-[130px]" />

      <div className="pointer-events-none absolute -right-56 top-[85rem] z-0 h-[35rem] w-[35rem] rounded-full bg-[#80D8FF]/[0.06] blur-[130px]" />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* ------------------------------------------------
            NEW HERO — THE CAMPUS SIGNAL (interactive)
        ------------------------------------------------- */}
        <CampusHero
          loading={loading}
          counts={counts}
          reducedMotion={reducedMotion}
          onPick={handleHeroPick}
        />

        {/* TICKER */}
        <div className="relative mt-8 overflow-hidden border-y border-white/[0.07] py-4">
          <div className="flex w-max animate-[ticker_32s_linear_infinite] items-center gap-8 whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.24em] text-white/30">
            {Array.from({ length: 2 }).map((_, index) => (
              <span key={index} className="flex items-center gap-8">
                <span>Ideas become experiences</span>
                <span className="text-[#80D8FF]">✳</span>
                <span>Something is happening at IET</span>
                <span className="text-violet-300">✦</span>
                <span>Find your next thing</span>
                <span className="text-emerald-300">◈</span>
                <span>Stay curious. Stay connected.</span>
                <span className="text-amber-300">✧</span>
              </span>
            ))}
          </div>
        </div>

        {/* FEED INTRO */}
        <section ref={feedRef} className="mt-20 scroll-mt-28">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#80D8FF]">
                Fresh from campus
              </p>

              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-5xl">
                The latest buzz<span className="text-[#80D8FF]">.</span>
              </h2>

              <p className="mt-3 text-sm text-white/40">
                {loading
                  ? "Gathering the latest campus updates..."
                  : `${matchingAnnouncements.length} ${
                      matchingAnnouncements.length === 1
                        ? "update"
                        : "updates"
                    } waiting for you`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadAnnouncements()}
              disabled={loading}
              className="group inline-flex w-fit items-center gap-3 rounded-full border border-white/10 bg-white/[0.035] px-5 py-3 text-xs font-semibold text-white/60 transition duration-300 hover:-translate-y-0.5 hover:border-[#80D8FF]/40 hover:bg-[#80D8FF]/[0.06] hover:text-[#80D8FF] disabled:cursor-wait disabled:opacity-40"
            >
              <span
                className={`text-lg transition-transform duration-500 ${
                  loading ? "animate-spin" : "group-hover:rotate-180"
                }`}
              >
                ↻
              </span>
              Refresh updates
            </button>
          </div>

          {/* FILTERS */}
          <div className="mt-9 flex flex-wrap gap-2">
            {filters.map((filter) => {
              const active = activeFilter === filter.value;
              const count = counts[filter.value as keyof typeof counts];

              return (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveFilter(filter.value)}
                  className={`group relative inline-flex items-center gap-3 overflow-hidden rounded-full border px-5 py-3 text-xs font-semibold transition-all duration-300 hover:-translate-y-1 ${
                    active
                      ? "border-[#80D8FF]/40 bg-[#80D8FF]/[0.12] text-[#80D8FF] shadow-[0_0_25px_rgba(128,216,255,0.08)]"
                      : "border-white/[0.08] bg-white/[0.025] text-white/45 hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  {active && (
                    <span className="absolute inset-0 bg-gradient-to-r from-[#80D8FF]/[0.08] to-transparent" />
                  )}

                  <span className="relative text-base transition duration-300 group-hover:rotate-12 group-hover:scale-125">
                    {filter.symbol}
                  </span>

                  <span className="relative">{filter.label}</span>

                  <span className="relative text-[10px] tabular-nums opacity-50">
                    {loading ? "—" : count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* SEARCH */}
          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#0A1220]/80 px-5 transition duration-300 focus-within:border-[#80D8FF]/40 focus-within:shadow-[0_0_30px_rgba(128,216,255,0.06)]">
            <span className="text-xl text-[#80D8FF]">⌕</span>

            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Find something... events, clubs, announcements"
              aria-label="Search announcements"
              className="min-w-0 flex-1 bg-transparent py-4 text-sm text-white outline-none placeholder:text-white/25"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="rounded-full px-3 py-2 text-xs text-white/40 transition hover:bg-white/[0.06] hover:text-white"
              >
                Clear ×
              </button>
            )}
          </div>
        </section>

        {/* ANNOUNCEMENTS */}
        <section className="relative mt-12">
          {loading ? (
            <div className="grid gap-5 md:grid-cols-2">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="animate-pulse rounded-3xl border border-white/[0.07] bg-white/[0.025] p-7"
                >
                  <div className="h-3 w-24 rounded bg-white/10" />
                  <div className="mt-8 h-6 w-3/4 rounded bg-white/10" />
                  <div className="mt-5 h-3 w-full rounded bg-white/[0.07]" />
                  <div className="mt-3 h-3 w-2/3 rounded bg-white/[0.07]" />
                  <div className="mt-10 h-px bg-white/[0.07]" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-red-400/20 bg-red-400/[0.04] px-6 py-16 text-center">
              <span className="text-4xl text-red-300">!</span>
              <p className="mt-5 text-sm text-red-200">{error}</p>

              <button
                type="button"
                onClick={() => void loadAnnouncements()}
                className="mt-6 rounded-full border border-red-300/30 px-6 py-3 text-xs font-semibold text-red-200 transition hover:bg-red-300/10"
              >
                Try again ↗
              </button>
            </div>
          ) : matchingAnnouncements.length === 0 ? (
            <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0A1220]/70 px-6 py-20 text-center">
              <div className="pointer-events-none absolute left-1/2 top-0 h-48 w-48 -translate-x-1/2 rounded-full bg-[#80D8FF]/[0.07] blur-[70px]" />

              <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-[#80D8FF]/20 bg-[#80D8FF]/[0.06] text-4xl text-[#80D8FF]">
                ◌
              </div>

              <h3 className="relative mt-7 text-2xl font-semibold tracking-tight">
                It's quiet out here.
              </h3>

              <p className="relative mx-auto mt-3 max-w-md text-sm leading-7 text-white/40">
                {searchQuery
                  ? "No updates matched that search. Try another keyword and explore again."
                  : "No announcements have landed in this category yet. The next campus update could be just around the corner."}
              </p>

              {(activeFilter !== "all" || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveFilter("all");
                    setSearchQuery("");
                  }}
                  className="relative mt-7 rounded-full border border-[#80D8FF]/25 px-6 py-3 text-xs font-semibold text-[#80D8FF] transition hover:bg-[#80D8FF]/10"
                >
                  Show everything ↗
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-7">
              {/* FEATURED ANNOUNCEMENT */}
              {featuredAnnouncement && (
                <article className="reveal-on-scroll group relative overflow-hidden rounded-[2rem] border border-amber-300/20 bg-[#111321] p-7 opacity-0 translate-y-8 transition-[opacity,transform,border-color] duration-700 hover:border-amber-300/40 sm:p-10">
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_100%_0%,rgba(251,191,36,0.12),transparent_55%)]" />

                  <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border border-amber-200/[0.09] transition duration-700 group-hover:scale-110" />

                  <div className="pointer-events-none absolute -right-5 -top-14 h-52 w-52 rounded-full border border-dashed border-amber-200/[0.13] transition duration-700 group-hover:rotate-12" />

                  <div className="relative">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/[0.10] px-4 py-2 text-[9px] font-bold uppercase tracking-[0.2em] text-amber-200">
                        <span className="animate-pulse">✦</span>
                        Something important
                      </span>

                      <time className="text-xs text-white/35">
                        {formatDate(
                          featuredAnnouncement.published_at ??
                            featuredAnnouncement.created_at
                        )}
                      </time>
                    </div>

                    <div className="mt-9 grid gap-7 lg:grid-cols-[1fr_auto] lg:items-end">
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-amber-300/65">
                          A message for everyone
                        </p>

                        <h3 className="mt-4 max-w-3xl text-2xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">
                          {featuredAnnouncement.title}
                        </h3>

                        <p className="mt-5 max-w-3xl whitespace-pre-wrap text-sm leading-8 text-white/55">
                          {featuredAnnouncement.content}
                        </p>
                      </div>

                      <div className="hidden h-20 w-20 items-center justify-center rounded-3xl border border-amber-300/20 bg-amber-300/[0.06] text-4xl text-amber-300 transition duration-500 group-hover:rotate-12 group-hover:scale-110 lg:flex">
                        ✦
                      </div>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/[0.08] pt-5 text-[10px] uppercase tracking-[0.16em] text-white/35">
                      <span>Priority announcement</span>

                      {featuredAnnouncement.club_slug && (
                        <>
                          <span className="text-white/15">/</span>
                          <span>
                            {clubNames[featuredAnnouncement.club_slug] ??
                              featuredAnnouncement.club_slug}
                          </span>
                        </>
                      )}

                      <span className="ml-auto text-amber-300/70">
                        Don't miss this
                      </span>
                    </div>
                  </div>
                </article>
              )}

              <div className="flex items-center gap-4 pt-4">
                <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/35">
                  {featuredAnnouncement ? "More from campus" : "Campus feed"}
                </span>

                <span className="h-px flex-1 bg-white/[0.08]" />

                <span className="text-[10px] tabular-nums text-white/25">
                  {feedAnnouncements.length.toString().padStart(2, "0")} POSTS
                </span>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {feedAnnouncements.map((announcement, index) => (
                  <AnnouncementCard
                    key={announcement.id}
                    announcement={announcement}
                    index={index}
                  />
                ))}
              </div>
            </div>
          )}
        </section>

        {/* EXPLORE MORE */}
        <section className="reveal-on-scroll group relative mt-24 overflow-hidden rounded-[2rem] border border-[#80D8FF]/15 bg-[#091321] p-8 opacity-0 translate-y-8 transition-[opacity,transform,border-color] duration-700 hover:border-[#80D8FF]/35 sm:p-12">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_90%_50%,rgba(128,216,255,0.12),transparent_55%)]" />

          <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-[#80D8FF]/10 transition duration-700 group-hover:scale-110 group-hover:rotate-12" />

          <div className="relative flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#80D8FF]">
                There's more beyond the feed
              </p>

              <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.045em] sm:text-4xl">
                Don't just watch
                <br />
                <span className="bg-gradient-to-r from-[#80D8FF] to-violet-300 bg-clip-text text-transparent">
                  campus happen.
                </span>
              </h2>

              <p className="mt-4 max-w-lg text-sm leading-7 text-white/45">
                Find your people, discover upcoming events and make something
                happen at IET.
              </p>
            </div>

            <Link
              href="/events"
              className="group/cta relative z-20 inline-flex shrink-0 items-center justify-center gap-3 self-start rounded-full bg-[#80D8FF] px-7 py-4 text-sm font-bold !text-[#050811] transition-all duration-300 hover:-translate-y-1 hover:bg-[#B1E9FF] hover:!text-[#050811] hover:shadow-[0_0_40px_rgba(128,216,255,0.3)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80D8FF] sm:self-auto"
            >
              <span className="relative z-10 !text-[#050811]">Explore events</span>
              <span className="relative z-10 !text-[#050811] transition-transform duration-300 group-hover/cta:translate-x-1">
                ↗
              </span>
            </Link>
          </div>
        </section>
      </div>

      {/* ANIMATIONS */}
      <style jsx>{`
        @keyframes ticker {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-50%);
          }
        }

        @keyframes gradient-text {
          from {
            background-position: 0% center;
          }
          to {
            background-position: 200% center;
          }
        }

        .animate-gradient-text {
          animation: gradient-text 6s ease-in-out infinite alternate;
        }

        /* Fixed dots: independent of page scrolling */
        .starfield {
          position: fixed;
          inset: 0;
          z-index: 1;
          overflow: hidden;
          pointer-events: none;
        }

        .star {
          position: absolute;
          display: block;
          border-radius: 9999px;
          background: rgba(205, 230, 255, 0.9);
          box-shadow: 0 0 7px rgba(128, 216, 255, 0.65);
          opacity: 0.25;
          animation-name: star-drift, star-twinkle;
          animation-timing-function: ease-in-out, ease-in-out;
          animation-iteration-count: infinite, infinite;
          animation-direction: alternate, alternate;
          will-change: transform, opacity;
        }

        .star:nth-child(4n) {
          background: #80d8ff;
          box-shadow: 0 0 9px rgba(128, 216, 255, 0.8);
        }

        .star:nth-child(4n + 1) {
          background: #c4b5fd;
          box-shadow: 0 0 9px rgba(196, 181, 253, 0.7);
        }

        .star:nth-child(4n + 2) {
          background: #a7f3d0;
          box-shadow: 0 0 8px rgba(167, 243, 208, 0.7);
        }

        .star:nth-child(3n) {
          animation-name: star-drift-reverse, star-twinkle;
        }

        @keyframes star-drift {
          from {
            transform: translate3d(-7px, 9px, 0);
          }
          to {
            transform: translate3d(35px, -43px, 0);
          }
        }

        @keyframes star-drift-reverse {
          from {
            transform: translate3d(8px, -7px, 0);
          }
          to {
            transform: translate3d(-32px, 39px, 0);
          }
        }

        @keyframes star-twinkle {
          0%,
          100% {
            opacity: 0.18;
          }
          50% {
            opacity: 0.7;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .star {
            animation: none !important;
            opacity: 0.4;
          }
        }
      `}</style>
    </main>
  );
}