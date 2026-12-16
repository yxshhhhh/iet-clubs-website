"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from "react";
import {
  MotionConfig,
  animate,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";

export type EventItem = {
  slug: string;
  title: string;
  category: string;
  description: string;
  event_date: string | null;
  event_time: string | null;
  location: string;
  event_status: string;
  poster_url?: string | null; // optional: events without a poster still look complete
};

type Props = {
  upcomingEvents: EventItem[];
  pastEvents: EventItem[];
};

/* ───────── Theme: one colour per club ───────── */
const themeColors: Record<string, string> = {
  technical: "#80D8FF",
  technology: "#80D8FF",
  sports: "#FFB86B",
  media: "#FF8EAA",
  literature: "#C5A3FF",
  cultural: "#8DE4B0",
  default: "#80D8FF",
};

const CLUBS = [
  { key: "technical", label: "Technical", symbol: "⌘", color: "#80D8FF" },
  { key: "sports", label: "Sports", symbol: "◎", color: "#FFB86B" },
  { key: "media", label: "Media", symbol: "▧", color: "#FF8EAA" },
  { key: "literature", label: "Literature", symbol: "Aa", color: "#C5A3FF" },
  { key: "cultural", label: "Cultural", symbol: "✳", color: "#8DE4B0" },
];

const norm = (category?: string | null) => {
  const key = (category ?? "").toLowerCase().trim();
  return key === "technology" ? "technical" : key;
};

function getAccent(category?: string | null) {
  return themeColors[(category ?? "").toLowerCase().trim()] ?? themeColors.default;
}

/* ───────── Date helpers (same text on server and browser) ───────── */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parseDate(value: string | null) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? "");
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatDate(value: string | null) {
  const d = parseDate(value);
  if (!d) return "Date to be announced";
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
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

  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;

  return `${displayHour}:${String(minute).padStart(2, "0")} ${period}`;
}

function calendarUrl(event: EventItem) {
  const d = parseDate(event.event_date);
  if (!d) return null;
  const pad = (n: number) => String(n).padStart(2, "0");
  const ymd = (x: Date) => `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}`;
  const t = /^(\d{1,2}):(\d{2})/.exec(event.event_time ?? "");
  let dates: string;
  if (t) {
    const start = new Date(d);
    start.setHours(Number(t[1]), Number(t[2]));
    const end = new Date(start.getTime() + 3600000);
    const f = (x: Date) => `${ymd(x)}T${pad(x.getHours())}${pad(x.getMinutes())}00`;
    dates = `${f(start)}/${f(end)}`;
  } else {
    const next = new Date(d);
    next.setDate(d.getDate() + 1);
    dates = `${ymd(d)}/${ymd(next)}`;
  }
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title || "Campus event",
    dates,
    details: (event.description ?? "").slice(0, 500),
    location: event.location ?? "",
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

// Calculated in the browser so server and client markup match
function useCountdown(date: string | null, active: boolean) {
  const [label, setLabel] = useState("");
  useEffect(() => {
    const d = parseDate(date);
    if (!active || !d) return setLabel("");
    const days = Math.round((d.getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000);
    setLabel(days < 0 ? "" : days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`);
  }, [date, active]);
  return label;
}

/* ───────── Headline letters: each one springs up under the cursor.
   The gradient is sliced per letter (every letter paints its own slice of one
   shared gradient), so background-clip:text keeps working on transformed elements. ───────── */
const GRADIENT = "linear-gradient(100deg,#80D8FF 0%,#C5A3FF 45%,#FF8EAA 75%,#80D8FF 100%)";

function SpringLetters({ text, gradient = false, delay = 0 }: { text: string; gradient?: boolean; delay?: number }) {
  const wrap = useRef<HTMLSpanElement>(null);
  const [slice, setSlice] = useState<{ w: number; x: number[] } | null>(null);

  useEffect(() => {
    if (!gradient) return;
    const measure = () => {
      const el = wrap.current;
      if (!el) return;
      setSlice({
        w: el.offsetWidth,
        x: Array.from(el.querySelectorAll<HTMLElement>("[data-l]")).map((n) => n.offsetLeft),
      });
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [gradient, text]);

  return (
    <span ref={wrap} aria-hidden style={{ position: "relative", display: "inline-block", whiteSpace: "nowrap" }}>
      {text.split("").map((ch, i) => {
        const paint: CSSProperties = gradient
          ? {
              backgroundImage: GRADIENT,
              backgroundSize: slice ? `${slice.w}px 100%` : "100% 100%",
              backgroundPosition: slice ? `-${slice.x[i] ?? 0}px 0` : "0 0",
              backgroundRepeat: "no-repeat",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              WebkitTextFillColor: "transparent",
              color: "transparent",
            }
          : {};
        const lift = { y: "-0.16em", rotate: -6, scale: 1.12 };
        return (
          <motion.span
            key={i}
            style={{ display: "inline-block" }}
            initial={{ opacity: 0, y: "0.35em" }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: delay + i * 0.04, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <motion.span
              data-l
              whileHover={lift}
              whileTap={lift}
              transition={{ type: "spring", stiffness: 520, damping: 11 }}
              style={{ display: "inline-block", transformOrigin: "50% 100%", padding: "0 0.02em 0.14em", margin: "0 -0.02em -0.14em", ...paint }}
              className={gradient ? "" : "transition-colors duration-200 hover:text-[#80D8FF]"}
            >
              {ch === " " ? "\u00A0" : ch}
            </motion.span>
          </motion.span>
        );
      })}
    </span>
  );
}

/* ───────── Small helpers ───────── */
function CountUp({ value }: { value: number }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => String(Math.round(v)).padStart(2, "0"));
  useEffect(() => {
    const controls = animate(mv, value, { duration: 1.2, ease: "easeOut" });
    return () => controls.stop();
  }, [value, mv]);
  return <motion.span>{text}</motion.span>;
}

// Sparks are plain DOM nodes, so the page never re-renders while you move the mouse
const SPARKS = ["✦", "✧", "✳", "◈"];
const SPARK_COLORS = ["#80D8FF", "#C5A3FF", "#8DE4B0", "#FF8EAA"];

function spawnSparks(box: HTMLElement, x: number, y: number, count: number, burst: boolean) {
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    const angle = burst ? (Math.PI * 2 * i) / count + Math.random() * 0.6 : -Math.PI / 2 + (Math.random() - 0.5) * 1.2;
    const dist = burst ? 45 + Math.random() * 75 : 14 + Math.random() * 24;
    el.className = "event-spark";
    el.textContent = SPARKS[Math.floor(Math.random() * SPARKS.length)];
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.color = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];
    el.style.fontSize = `${burst ? 12 + Math.random() * 12 : 9 + Math.random() * 6}px`;
    el.style.setProperty("--spark-x", `${Math.cos(angle) * dist}px`);
    el.style.setProperty("--spark-y", `${Math.sin(angle) * dist}px`);
    el.style.setProperty("--spark-spin", `${(Math.random() - 0.5) * 260}deg`);
    box.appendChild(el);
    window.setTimeout(() => el.remove(), 1100);
  }
  while (box.childElementCount > 45) box.firstElementChild?.remove();
}

function Meta({ event, accent }: { event: EventItem; accent: string }) {
  const items = [
    `◷ ${formatDate(event.event_date)}`,
    event.event_time && `◴ ${formatTime(event.event_time)}`,
    event.location && `⌖ ${event.location}`,
  ].filter(Boolean) as string[];
  return (
    <div className="mt-5 flex flex-wrap gap-2 font-mono text-[11px] text-white/70">
      {items.map((m, i) => (
        <span key={i} className="max-w-full [overflow-wrap:anywhere] rounded-md border px-3 py-1" style={{ borderColor: `${accent}30` }}>
          {m}
        </span>
      ))}
    </div>
  );
}

/* ───────── Cinematic atmosphere for the featured event when it has no poster ───────── */
function Atmosphere({ accent }: { accent: string }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse at 76% 36%, ${accent}24, transparent 45%), radial-gradient(ellipse at 20% 0%, ${accent}14, transparent 50%)` }} />
      <motion.div className="absolute right-[12%] top-[12%] h-44 w-44 rounded-full sm:h-64 sm:w-64" style={{ background: `radial-gradient(circle, ${accent}55, ${accent}20 32%, transparent 70%)` }} animate={{ scale: [0.9, 1.12, 0.9], opacity: [0.65, 1, 0.65] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }} />
      {[0, 1].map((i) => (
        <motion.div key={i} className="absolute rounded-full border" style={{ right: i ? "14%" : "8%", top: i ? "-10%" : "-22%", width: i ? 300 : 390, height: i ? 300 : 390, borderColor: `${accent}${i ? "45" : "30"}`, scaleY: 0.55 }} animate={{ rotate: i ? [35, -325] : [-24, 336] }} transition={{ duration: i ? 42 : 55, repeat: Infinity, ease: "linear" }} />
      ))}
      <motion.div className="absolute right-[-12%] top-[38%] h-px w-[85%] origin-right rotate-[-24deg]" style={{ background: `linear-gradient(90deg, transparent, ${accent}85, transparent)`, boxShadow: `0 0 18px ${accent}70` }} animate={{ opacity: [0.3, 0.9, 0.3] }} transition={{ duration: 6, repeat: Infinity }} />
      {Array.from({ length: 12 }, (_, i) => (
        <motion.span key={i} className="absolute rounded-full" style={{ left: `${(i * 37 + 13) % 100}%`, top: `${(i * 61 + 17) % 85}%`, width: i % 4 === 0 ? 3 : 2, height: i % 4 === 0 ? 3 : 2, backgroundColor: accent, boxShadow: `0 0 9px 2px ${accent}70` }} animate={{ y: [0, -12, 0], opacity: [0.2, 0.9, 0.2] }} transition={{ duration: 3 + (i % 5), delay: i * 0.23, repeat: Infinity }} />
      ))}
    </div>
  );
}

/* ───────── Featured (next up) event ───────── */
function FeaturedCard({ event }: { event: EventItem }) {
  const accent = getAccent(event.category);
  const [failed, setFailed] = useState(false);
  const poster = event.poster_url && !failed ? event.poster_url : null;
  const date = parseDate(event.event_date);
  const countdown = useCountdown(event.event_date, true);
  const cal = calendarUrl(event);

  return (
    <motion.article
      initial={{ opacity: 0, y: 35 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65 }}
      className="group relative overflow-hidden rounded-3xl border border-white/[0.09] bg-[#0A1220]/95"
      style={{ boxShadow: `0 0 80px -34px ${accent}` }}
    >
      {!poster && <Atmosphere accent={accent} />}
      <div className="relative grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="flex min-w-0 flex-col justify-center p-6 sm:p-10 lg:p-12">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.18em]" style={{ color: accent, borderColor: `${accent}45`, backgroundColor: `${accent}0D` }}>
              {event.category || "Campus event"}
            </span>
            <span className="font-mono text-[10px] tracking-[0.2em] text-white/60">● NEXT UP</span>
            {countdown && <span className="rounded-full px-3 py-1 text-[10px] font-bold text-[#07101c]" style={{ background: accent }}>{countdown}</span>}
          </div>
          <h3 className="mt-5 [overflow-wrap:anywhere] font-display text-4xl font-medium leading-[1.02] tracking-tight transition-colors duration-300 group-hover:text-[color:var(--c)] sm:text-6xl" style={{ "--c": accent } as CSSProperties}>
            {event.title}
          </h3>
          {event.description && <p className="mt-4 line-clamp-3 max-w-xl [overflow-wrap:anywhere] text-sm leading-7 text-white/75 sm:text-base">{event.description}</p>}
          <Meta event={event} accent={accent} />
          <div className="mt-8" style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Link href={`/events/${event.slug}`} className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-[#07101c] transition hover:scale-105" style={{ background: accent, boxShadow: `0 0 30px ${accent}55` }}>
              Explore event <span aria-hidden>↗</span>
            </Link>
            {cal && (
              <a href={cal} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border px-6 py-3.5 text-sm font-medium transition hover:bg-white/10" style={{ borderColor: `${accent}70`, color: accent }}>
                ＋ Add to calendar
              </a>
            )}
          </div>
        </div>

        {poster ? (
          <div className="relative min-h-[280px] overflow-hidden lg:min-h-[440px]">
            <img src={poster} onError={() => setFailed(true)} alt={`${event.title} poster`} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
            <div aria-hidden className="absolute -inset-px lg:hidden" style={{ background: "linear-gradient(to top, #0A1220 0%, rgba(10,18,32,0) 45%)" }} />
            <div aria-hidden className="absolute -inset-px hidden lg:block" style={{ background: "linear-gradient(to right, #0A1220 0%, rgba(10,18,32,0.5) 12%, rgba(10,18,32,0) 40%)" }} />
          </div>
        ) : (
          <div aria-hidden className="hidden items-center justify-center lg:flex">
            <div className="text-center font-display" style={{ color: accent }}>
              <p className="text-[11rem] leading-none tracking-tighter opacity-80 transition duration-500 group-hover:scale-105">{date ? date.getDate() : "✦"}</p>
              <p className="text-xl uppercase tracking-[0.4em] opacity-80">{date ? `${MONTHS[date.getMonth()]} ${date.getFullYear()}` : "TBA"}</p>
            </div>
          </div>
        )}
      </div>
    </motion.article>
  );
}

/* ───────── Regular card: poster on top when there is one, big date art when there is not ───────── */
function EventCard({ event, index, past = false }: { event: EventItem; index: number; past?: boolean }) {
  const accent = getAccent(event.category);
  const [failed, setFailed] = useState(false);
  const poster = event.poster_url && !failed ? event.poster_url : null;
  const date = parseDate(event.event_date);
  const countdown = useCountdown(event.event_date, !past);
  const cal = past ? null : calendarUrl(event);

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const gx = useMotionValue(-999);
  const gy = useMotionValue(-999);
  const rotateX = useSpring(rx, { stiffness: 180, damping: 22 });
  const rotateY = useSpring(ry, { stiffness: 180, damping: 22 });

  return (
    <motion.article
      initial={{ opacity: 0, y: 35 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay: Math.min(index, 6) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const box = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - box.left;
        const y = e.clientY - box.top;
        ry.set((x / box.width - 0.5) * 7);
        rx.set((0.5 - y / box.height) * 7);
        gx.set(x - 144);
        gy.set(y - 144);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
        gx.set(-999);
      }}
      style={{ rotateX, rotateY, transformPerspective: 1000, breakInside: "avoid", marginBottom: 16 }}
      className="group relative min-w-0 overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0A1220]/95"
    >
      <motion.div aria-hidden className="pointer-events-none absolute left-0 top-0 h-72 w-72 rounded-full opacity-0 transition-opacity duration-500 will-change-transform group-hover:opacity-100" style={{ x: gx, y: gy, background: `radial-gradient(circle, ${accent}30, transparent 70%)` }} />
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-2xl border opacity-0 transition duration-500 group-hover:opacity-60" style={{ borderColor: accent }} />

      {poster ? (
        <div className="relative aspect-[4/3] overflow-hidden">
          <img src={poster} onError={() => setFailed(true)} alt={`${event.title} poster`} loading="lazy" className={`h-full w-full object-cover transition duration-700 group-hover:scale-110 ${past ? "saturate-[0.7] brightness-95 group-hover:brightness-100 group-hover:saturate-100" : ""}`} />
          <div aria-hidden className="absolute -inset-px" style={{ background: "linear-gradient(to top, #0A1220 0%, rgba(10,18,32,0) 38%)" }} />
          {date && (
            <div className="absolute right-4 top-4 rounded-xl bg-[#07101c]/85 px-3 py-2 text-center font-mono">
              <p className="text-xl font-bold leading-none" style={{ color: accent }}>{date.getDate()}</p>
              <p className="mt-1 text-[9px] uppercase tracking-widest text-white/60">{MONTHS[date.getMonth()]}</p>
            </div>
          )}
          {countdown && <span className="absolute bottom-3 left-4 rounded-full px-3 py-1 text-[10px] font-bold text-[#07101c]" style={{ background: accent }}>{countdown}</span>}
        </div>
      ) : (
        <>
          {date && (
            <span aria-hidden className="pointer-events-none absolute -right-1 top-0 select-none font-display text-[8.5rem] leading-none tracking-tighter opacity-[0.08] transition-opacity duration-500 group-hover:opacity-[0.17]" style={{ color: accent }}>
              {date.getDate()}
            </span>
          )}
          <motion.div aria-hidden className="pointer-events-none absolute right-7 top-16 h-16 w-16 rounded-full border opacity-25 group-hover:opacity-60" style={{ borderColor: accent }} animate={{ rotate: 360 }} transition={{ duration: 24, repeat: Infinity, ease: "linear" }}>
            <span className="absolute -left-1 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full" style={{ backgroundColor: accent }} />
          </motion.div>
        </>
      )}

      <div className="relative p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <span className="rounded-full border px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.18em]" style={{ color: accent, borderColor: `${accent}45`, backgroundColor: `${accent}0D` }}>
            {event.category || "Campus event"}
          </span>
          <span className="font-mono text-[10px] text-white/55">{past ? "ARCHIVE" : `EVENT / ${String(index + 2).padStart(2, "0")}`}</span>
        </div>

        {!poster && (
          <p className="mt-6 flex items-center gap-2 text-[10px] uppercase tracking-[0.17em] text-white/70">
            <motion.span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accent }} animate={{ opacity: [0.5, 1, 0.5], scale: [0.85, 1.2, 0.85] }} transition={{ duration: 2, repeat: Infinity }} />
            {formatDate(event.event_date)}
            {!past && ` · ${formatTime(event.event_time)}`}
            {countdown && <span className="ml-1 rounded-full px-2 py-0.5 text-[9px] font-bold text-[#07101c]" style={{ background: accent }}>{countdown}</span>}
          </p>
        )}

        <h3 className={`[overflow-wrap:anywhere] font-display font-medium leading-[1.08] tracking-tight transition-colors duration-300 group-hover:text-[color:var(--c)] ${poster ? "mt-4 text-2xl" : "mt-3 text-3xl"}`} style={{ "--c": accent } as CSSProperties}>
          {event.title}
        </h3>
        {event.description && <p className={`mt-3 [overflow-wrap:anywhere] text-sm leading-6 text-white/70 ${poster ? "line-clamp-2" : "line-clamp-4"}`}>{event.description}</p>}
        {poster && <Meta event={event} accent={accent} />}

        <div className="mt-5 border-t border-white/[0.08] pt-4" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <span className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs text-white/70">⌖ {event.location || "Location to be announced"}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {cal && (
              <a href={cal} target="_blank" rel="noopener noreferrer" aria-label={`Add ${event.title} to calendar`} className="relative z-10 rounded-full border px-3 py-1.5 text-[11px] font-medium transition hover:bg-white/10" style={{ borderColor: `${accent}60`, color: accent }}>
                ＋ Calendar
              </a>
            )}
            <span className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: accent }}>
              Explore <span aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-1">↗</span>
            </span>
          </span>
        </div>
      </div>

      {/* Whole-card link; the calendar button sits above it */}
      <Link href={`/events/${event.slug}`} aria-label={`Explore ${event.title}`} className="absolute inset-0 z-[5] rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-white/60" />
    </motion.article>
  );
}

/* ───────── Hero orbit: five club worlds that double as filters ───────── */
function Orbit({ counts, cat, setCat }: { counts: Record<string, number>; cat: string; setCat: (c: string) => void }) {
  const pos = CLUBS.map((_, i) => {
    const a = ((-90 + i * 72) * Math.PI) / 180;
    return { x: 50 + 34 * Math.cos(a), y: 50 + 34 * Math.sin(a) };
  });

  return (
    <div className="pointer-events-none absolute right-0 top-[46%] hidden h-[440px] w-[440px] -translate-y-1/2 xl:block">
      <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 h-full w-full">
        <polygon points={pos.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="0.25" strokeDasharray="1.2 1.8" />
      </svg>
      <motion.div aria-hidden className="absolute inset-[6%] rounded-full border border-dashed border-white/10" animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: "linear" }} />
      <motion.div aria-hidden className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: "radial-gradient(circle, rgba(128,216,255,0.35), rgba(197,163,255,0.12) 55%, transparent 70%)" }} animate={{ scale: [0.9, 1.15, 0.9] }} transition={{ duration: 5, repeat: Infinity }} />
      <p aria-hidden className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-mono text-xs tracking-[0.3em] text-white/70">IET</p>
      {CLUBS.map((c, i) => {
        const selected = cat === c.key;
        const dim = cat !== "all" && !selected;
        return (
          <div key={c.key} className="pointer-events-auto absolute" style={{ left: `${pos[i].x}%`, top: `${pos[i].y}%`, transform: "translate(-50%,-50%)" }}>
            <motion.button
              type="button"
              aria-pressed={selected}
              aria-label={`Show ${c.label} events`}
              onClick={() => setCat(selected ? "all" : c.key)}
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 3 + i * 0.6, repeat: Infinity, ease: "easeInOut" }}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.92 }}
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border text-xl font-semibold"
              style={{ color: c.color, borderColor: selected ? c.color : `${c.color}55`, background: selected ? `${c.color}30` : "#0A1220cc", boxShadow: selected ? `0 0 40px ${c.color}77` : `0 0 22px ${c.color}22`, opacity: dim ? 0.5 : 1 }}
            >
              {c.symbol}
            </motion.button>
            <p className="mt-2 whitespace-nowrap text-center text-[10px] uppercase tracking-[0.18em]" style={{ color: c.color }}>
              {c.label} · {counts[c.key] ?? 0}
            </p>
          </div>
        );
      })}
    </div>
  );
}

/* ───────── Events experience ───────── */
export default function EventsExperience({ upcomingEvents, pastEvents }: Props) {
  const heroRef = useRef<HTMLElement>(null);
  const sparkBox = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const lastTrail = useRef({ x: 0, y: 0 });

  const [cat, setCat] = useState("all");
  const [query, setQuery] = useState("");

  // Cursor-following ambient light, hero parallax and the magnetic scroll button
  const pointerX = useMotionValue(-500);
  const pointerY = useMotionValue(-500);
  const smoothX = useSpring(pointerX, { stiffness: 45, damping: 20 });
  const smoothY = useSpring(pointerY, { stiffness: 45, damping: 20 });
  const px = useSpring(useMotionValue(0), { stiffness: 80, damping: 20 });
  const py = useSpring(useMotionValue(0), { stiffness: 80, damping: 20 });
  const line1X = useTransform(px, [-1, 1], [-8, 8]);
  const line2X = useTransform(px, [-1, 1], [8, -8]);
  const lineY = useTransform(py, [-1, 1], [-4, 4]);
  const ctaX = useSpring(useMotionValue(0), { stiffness: 200, damping: 15 });
  const ctaY = useSpring(useMotionValue(0), { stiffness: 200, damping: 15 });

  const handleHeroPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    const root = heroRef.current;
    if (!root) return;
    const rect = root.getBoundingClientRect();
    px.set(((event.clientX - rect.left) / rect.width - 0.5) * 2);
    py.set(((event.clientY - rect.top) / rect.height - 0.5) * 2);

    const anchor = ctaRef.current;
    if (anchor) {
      const box = anchor.getBoundingClientRect();
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      const distance = Math.hypot(dx, dy);
      const pull = distance < 150 ? (1 - distance / 150) * 0.3 : 0;
      ctaX.set(dx * pull);
      ctaY.set(dy * pull);
    }

    const moved = Math.hypot(event.clientX - lastTrail.current.x, event.clientY - lastTrail.current.y);
    if (moved > 42 && sparkBox.current) {
      lastTrail.current = { x: event.clientX, y: event.clientY };
      spawnSparks(sparkBox.current, event.clientX - rect.left, event.clientY - rect.top, 1, false);
    }
  };

  const resetHeroPointer = () => {
    px.set(0);
    py.set(0);
    ctaX.set(0);
    ctaY.set(0);
  };

  const handleHeroClick = (event: MouseEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest("a, button")) return;
    const root = heroRef.current;
    if (!root || !sparkBox.current) return;
    const rect = root.getBoundingClientRect();
    spawnSparks(sparkBox.current, event.clientX - rect.left, event.clientY - rect.top, 10, true);
  };

  /* Filters */
  const all = [...upcomingEvents, ...pastEvents];
  const counts: Record<string, number> = {};
  all.forEach((e) => {
    const key = norm(e.category);
    if (key) counts[key] = (counts[key] ?? 0) + 1;
  });
  const extra = Object.keys(counts).filter((k) => !CLUBS.some((c) => c.key === k));
  const chips = [
    { key: "all", label: "All", color: "#FFFFFF", count: all.length },
    ...CLUBS.map((c) => ({ key: c.key, label: c.label, color: c.color, count: counts[c.key] ?? 0 })),
    ...extra.map((k) => ({ key: k, label: k.charAt(0).toUpperCase() + k.slice(1), color: themeColors.default, count: counts[k] })),
  ];

  const q = query.trim().toLowerCase();
  const filtering = cat !== "all" || q !== "";
  const match = (e: EventItem) =>
    (cat === "all" || norm(e.category) === cat) &&
    (!q || `${e.title} ${e.category} ${e.location} ${e.description}`.toLowerCase().includes(q));
  const up = upcomingEvents.filter(match);
  const past = pastEvents.filter(match);
  const clearFilters = () => {
    setCat("all");
    setQuery("");
  };

  const masonry = { columnGap: 16 } as CSSProperties;

  return (
    <MotionConfig reducedMotion="user">
      <main
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          pointerX.set(e.clientX - 210);
          pointerY.set(e.clientY - 210);
        }}
        className="relative isolate min-h-screen overflow-x-clip bg-transparent pb-28 pt-24 text-white"
      >
        {/* Cursor-reactive background glow */}
        <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[1] h-[420px] w-[420px] rounded-full bg-[#80D8FF]/[0.045] blur-[100px]" style={{ x: smoothX, y: smoothY }} />

        <div className="relative z-10 mx-auto max-w-[1450px] px-5 sm:px-8 lg:px-12">
          {/* Hero */}
          <section
            ref={heroRef}
            onPointerMove={handleHeroPointerMove}
            onPointerLeave={resetHeroPointer}
            onClick={handleHeroClick}
            className="relative flex min-h-[470px] flex-col justify-start border-b border-white/10 pb-14 pt-6 sm:min-h-[520px]"
          >
            <div aria-hidden className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#80D8FF]/[0.055] blur-[100px]" />
            <Orbit counts={counts} cat={cat} setCat={(c) => { setCat(c); document.getElementById("events-filter")?.scrollIntoView({ behavior: "smooth", block: "center" }); }} />
            <div ref={sparkBox} aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden" />

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="relative xl:max-w-[calc(100%-480px)]">
              <p className="mb-8 flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-[#80D8FF]">
                <span className="h-px w-8 bg-[#80D8FF]" />
                IET / Campus life / Events
              </p>

              <h1 aria-label="Where campus comes alive." className="max-w-5xl font-display text-[clamp(3.8rem,9vw,8.5rem)] font-medium leading-[0.88] tracking-[-0.075em]">
                <motion.span className="block" style={{ x: line1X, y: lineY }}>
                  <SpringLetters text="Where campus" />
                </motion.span>
                <motion.span className="event-hue block" style={{ x: line2X, y: lineY }}>
                  <SpringLetters text="comes alive." gradient delay={0.5} />
                </motion.span>
              </h1>

              <div className="mt-10 flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
                <p className="max-w-md text-sm leading-7 text-white/75 sm:text-base">
                  Ideas become experiences. People become communities. Discover what&apos;s happening across IET.
                </p>

                <div className="flex gap-8">
                  <div className="group/stat">
                    <p className="font-display text-4xl text-[#80D8FF] transition-transform duration-300 group-hover/stat:-translate-y-1"><CountUp value={upcomingEvents.length} /></p>
                    <p className="mt-1 text-[9px] uppercase tracking-[0.2em] text-white/65">Upcoming</p>
                  </div>
                  <div className="h-12 w-px bg-white/10" />
                  <div className="group/stat">
                    <p className="font-display text-4xl text-[#C5A3FF] transition-transform duration-300 group-hover/stat:-translate-y-1"><CountUp value={pastEvents.length} /></p>
                    <p className="mt-1 text-[9px] uppercase tracking-[0.2em] text-white/65">Completed</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <a ref={ctaRef} href="#upcoming" className="absolute bottom-5 right-0 hidden text-[9px] uppercase tracking-[0.2em] text-white/65 transition-colors hover:text-[#80D8FF] sm:block">
              <motion.span className="inline-flex items-center gap-3" style={{ x: ctaX, y: ctaY }}>
                Scroll to discover <span className="text-lg">↓</span>
              </motion.span>
            </a>
          </section>

          {/* Filters: category chips and search */}
          <div id="events-filter" className="scroll-mt-28 pt-12" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
            <div role="group" aria-label="Filter events by category" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {chips.map((c) => {
                const on = cat === c.key;
                return (
                  <motion.button
                    key={c.key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setCat(c.key)}
                    whileTap={{ scale: 0.92 }}
                    className="rounded-full border px-4 py-2 text-xs font-semibold transition-colors"
                    style={on ? { background: c.color, borderColor: c.color, color: "#07101c" } : { borderColor: `${c.color}55`, color: c.count || c.key === "all" ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.4)" }}
                  >
                    {c.label} <span className="ml-1 font-mono opacity-70">{c.count}</span>
                  </motion.button>
                );
              })}
            </div>
            <div className="relative w-full sm:w-72">
              <span aria-hidden className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40">⌕</span>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search events…" aria-label="Search events" className="w-full rounded-full border border-white/15 bg-white/5 py-3 pl-10 pr-10 text-sm text-white outline-none placeholder:text-white/35 focus:border-[#80D8FF]" />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white">×</button>
              )}
            </div>
          </div>

          {/* Upcoming */}
          <section id="upcoming" className="scroll-mt-24 pt-14 sm:pt-16">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.65 }} className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-3 text-[10px] uppercase tracking-[0.25em] text-[#80D8FF]">01 / What&apos;s happening</p>
                <h2 className="font-display text-4xl tracking-tight sm:text-6xl">Coming up<span className="text-[#80D8FF]">.</span></h2>
              </div>
              <p className="text-xs text-white/70">{up.length} {up.length === 1 ? "event" : "events"} to explore</p>
            </motion.div>

            {up.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] px-6 py-16 text-center">
                <p className="font-display text-2xl text-white/75">{filtering ? "No upcoming events match." : "Something exciting is on its way."}</p>
                <p className="mt-3 text-sm text-white/70">{filtering ? "Try another category or a different search." : "No upcoming events have been published yet. Check back soon."}</p>
                {filtering && <button type="button" onClick={clearFilters} className="mt-6 rounded-full border border-[#80D8FF]/60 px-6 py-3 text-sm font-medium text-[#80D8FF] transition hover:bg-[#80D8FF] hover:text-[#07101c]">Clear filters</button>}
              </div>
            ) : (
              <>
                <FeaturedCard key={up[0].slug} event={up[0]} />
                {up.length > 1 && (
                  <div className="mt-4 columns-1 md:columns-2 lg:columns-3" style={masonry}>
                    {up.slice(1).map((event, index) => <EventCard key={`${event.slug}-${index}`} event={event} index={index} />)}
                  </div>
                )}
              </>
            )}
          </section>

          {/* Past events */}
          <section id="past" className="scroll-mt-24 pt-24 sm:pt-32">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.65 }} className="mb-8 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-8">
              <div>
                <p className="mb-3 text-[10px] uppercase tracking-[0.25em] text-[#C5A3FF]">02 / Looking back</p>
                <h2 className="font-display text-4xl tracking-tight sm:text-6xl">From the archives<span className="text-[#C5A3FF]">.</span></h2>
              </div>
              <p className="text-xs text-white/70">{past.length} completed {past.length === 1 ? "event" : "events"}</p>
            </motion.div>

            {past.length === 0 ? (
              <p className="rounded-2xl border border-white/10 bg-white/[0.02] px-6 py-12 text-center text-sm text-white/70">
                {filtering ? "No completed events match your filters." : "Past event highlights will appear here."}
              </p>
            ) : (
              <div className="columns-1 md:columns-2 lg:columns-3" style={masonry}>
                {past.map((event, index) => <EventCard key={`${event.slug}-${index}`} event={event} index={index} past />)}
              </div>
            )}
          </section>

          {/* Closing detail */}
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.65 }} className="mt-24 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center">
            <p className="text-xs text-white/70">Every event is another story in the making.</p>
            <div className="flex flex-wrap items-center gap-5">
              <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="rounded-full border border-white/20 px-5 py-2 text-xs font-medium text-white/80 transition hover:border-[#80D8FF] hover:text-[#80D8FF]">Back to top ↑</button>
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#80D8FF]/85">IET · CAMPUS EXPERIENCES</p>
            </div>
          </motion.div>
        </div>

        <style jsx global>{`
          .event-hue {
            animation: event-hue 9s ease-in-out infinite;
          }

          @keyframes event-hue {
            0%,
            100% {
              filter: hue-rotate(0deg);
            }
            50% {
              filter: hue-rotate(35deg);
            }
          }

          .event-spark {
            position: absolute;
            z-index: 20;
            pointer-events: none;
            line-height: 1;
            text-shadow: 0 0 14px currentColor;
            animation: event-spark-burst 950ms cubic-bezier(0.15, 0.8, 0.3, 1) forwards;
          }

          @keyframes event-spark-burst {
            0% {
              opacity: 0;
              transform: translate(-50%, -50%) translate(0, 0) scale(0.3) rotate(0deg);
            }
            15% {
              opacity: 1;
            }
            100% {
              opacity: 0;
              transform: translate(-50%, -50%) translate(var(--spark-x), var(--spark-y)) scale(0.2) rotate(var(--spark-spin));
            }
          }

          @media (prefers-reduced-motion: reduce) {
            .event-hue {
              animation: none !important;
            }
            .event-spark {
              display: none !important;
            }
          }
        `}</style>
      </main>
    </MotionConfig>
  );
}
