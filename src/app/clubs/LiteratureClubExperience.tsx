"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import type { ClubExperienceProps } from "@/lib/clubs";

type EventT = ClubExperienceProps["upcomingEvents"][number];

const BG = "#07050f";
const primary = "inline-flex items-center gap-2 rounded-full bg-[#C4A3FF] px-8 py-4 font-semibold text-[#150d29] shadow-[0_0_30px_#C4A3FF55] transition hover:scale-105 hover:bg-white";
const ghost = "inline-flex items-center gap-2 rounded-full border border-[#C4A3FF]/50 px-7 py-3.5 font-medium text-[#C4A3FF] transition hover:bg-[#C4A3FF] hover:text-[#150d29]";
const PREVIEW = 6;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function getPhotoUrl(path: string | null) {
  if (!path) return null;

  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!baseUrl) return null;

  return `${baseUrl.replace(/\/$/, "")}/storage/v1/object/public/gallery/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

function parseDate(value?: string | null) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? "");
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
const spring = { stiffness: 150, damping: 18, mass: 0.4 };

/* ───────── Living background: words drift upward and drift away from the cursor ───────── */
const WORDS = ["once", "verse", "ink", "dream", "chapter", "whisper", "stanza", "tale", "muse", "quill", "prose", "ballad", "hush", "epilogue", "wander", "story", "rhyme", "page", "poet", "echo"];

function WordField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: -999, y: -999 };
    let w = 0;
    let h = 0;
    let raf = 0;
    let ps: { t: string; x: number; y: number; s: number; v: number; sway: number; ph: number; a: number }[] = [];

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      ps = Array.from({ length: Math.min(44, Math.floor(w / 30)) }, () => ({
        t: WORDS[Math.floor(Math.random() * WORDS.length)],
        x: Math.random() * w,
        y: Math.random() * h,
        s: 13 + Math.random() * 28,
        v: 0.15 + Math.random() * 0.45,
        sway: 10 + Math.random() * 30,
        ph: Math.random() * 6.28,
        a: 0.07 + Math.random() * 0.2,
      }));
    };

    const draw = (time: number) => {
      if (!still) raf = requestAnimationFrame(draw);
      if (document.hidden) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        if (!still) {
          p.y -= p.v;
          if (p.y < -40) {
            p.y = h + 40;
            p.x = Math.random() * w;
          }
        }
        let x = p.x + Math.sin(time / 2000 + p.ph) * p.sway;
        let y = p.y;
        const dx = x - mouse.x;
        const dy = y - mouse.y;
        const d = Math.hypot(dx, dy);
        if (d < 150 && d > 0) {
          x += (dx / d) * (150 - d) * 0.6;
          y += (dy / d) * (150 - d) * 0.6;
        }
        ctx.font = `italic ${p.s}px Georgia, serif`;
        ctx.fillStyle = `rgba(196,163,255,${p.a})`;
        ctx.fillText(p.t, x, y);
      }
    };

    const move = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    resize();
    draw(0);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return <canvas ref={ref} aria-hidden style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }} />;
}

/* ───────── Reusable pieces ───────── */
function Tilt({ children, className = "", strength = 8 }: { children: ReactNode; className?: string; strength?: number }) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const gx = useMotionValue(-999);
  const gy = useMotionValue(-999);
  const rotateX = useSpring(rx, spring);
  const rotateY = useSpring(ry, spring);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const box = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - box.left;
        const y = e.clientY - box.top;
        ry.set((x / box.width - 0.5) * strength * 2);
        rx.set((0.5 - y / box.height) * strength * 2);
        gx.set(x - 128);
        gy.set(y - 128);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
        gx.set(-999);
      }}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className={`group relative overflow-hidden ${className}`}
    >
      <motion.div aria-hidden className="pointer-events-none absolute left-0 top-0 h-64 w-64 rounded-full bg-[radial-gradient(circle,#C4A3FF30,transparent_70%)] will-change-transform" style={{ x: gx, y: gy }} />
      <div className="relative">{children}</div>
    </motion.div>
  );
}

// Letters appear as if being written; hover the title to write it again
function InkTitle({ text }: { text: string }) {
  const [run, setRun] = useState(0);
  let n = 0;
  return (
    <span aria-label={text} onPointerEnter={() => setRun((r) => r + 1)} className="cursor-default">
      {text.split(" ").map((word, wi) => (
        <span key={wi} aria-hidden style={{ display: "inline-block", whiteSpace: "nowrap", marginRight: "0.25em" }}>
          {word.split("").map((c) => (
            <motion.span key={`${run}-${n}`} style={{ display: "inline-block" }} initial={{ opacity: 0, y: 24, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ delay: n++ * 0.05, duration: 0.5 }}>
              {c}
            </motion.span>
          ))}
        </span>
      ))}
    </span>
  );
}

function SectionHeading({ number, title }: { number: string; title: string }) {
  return (
    <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
      <p className="font-serif text-lg italic text-[#C4A3FF]">Chapter {number}</p>
      <h2 className="mt-2 [overflow-wrap:anywhere] font-display text-4xl font-medium tracking-tight sm:text-5xl">{title}</h2>
    </motion.div>
  );
}

/* ───────── Hero: a 3D book you can write on with draggable word tiles ───────── */
const POOL = ["moon", "whisper", "and", "the", "slow", "ink", "remembers", "every", "quiet", "river", "we", "dream", "in", "paper", "light", "of", "stories", "a", "wild", "heart", "is", "like", "into", "night", "begin", "again", "beneath", "words", "soft", "storm", "tell", "me", "golden", "silence", "as", "home"];

function Hero({ club, ribbons, joinHref }: { club: ClubExperienceProps["club"]; ribbons: { id: string; label: string }[]; joinHref: string }) {
  const [deal, setDeal] = useState(0);
  const pageRef = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const gx = useMotionValue(-600);
  const gy = useMotionValue(-600);
  const sx = useSpring(px, { stiffness: 90, damping: 20, mass: 0.5 });
  const sy = useSpring(py, { stiffness: 90, damping: 20, mass: 0.5 });
  const rotateY = useTransform(sx, [-1, 1], [-9, 9]);
  const rotateX = useTransform(sy, [-1, 1], [7, -7]);
  const words = Array.from({ length: 14 }, (_, i) => POOL[(i * 5 + deal * 7) % POOL.length]);
  const page = { background: "repeating-linear-gradient(transparent 0 31px, rgba(196,163,255,0.12) 31px 32px), linear-gradient(135deg,#221846,#140e28)" };

  return (
    <section
      className="relative px-6 pb-20 pt-28 sm:px-10 lg:px-16"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const box = e.currentTarget.getBoundingClientRect();
        px.set(((e.clientX - box.left) / box.width - 0.5) * 2);
        py.set(((e.clientY - box.top) / box.height - 0.5) * 2);
        gx.set(e.clientX - box.left - 300);
        gy.set(e.clientY - box.top - 300);
      }}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div className="absolute left-0 top-0 h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,#C4A3FF22,transparent_65%)] will-change-transform" style={{ x: gx, y: gy }} />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
          <Link href="/clubs" className="text-sm text-white/50 hover:text-white">← All clubs</Link>
          <p className="mt-10 text-sm uppercase tracking-[0.35em] text-white/60">IET · Club {club.number}</p>
          <h1 className="mt-5 [overflow-wrap:anywhere] font-display text-6xl font-medium leading-none tracking-tighter sm:text-8xl">
            <InkTitle text={club.name} />.
            <span className="mt-4 block font-serif text-3xl font-normal italic tracking-normal text-[#C4A3FF] sm:text-4xl">{club.tagline}</span>
          </h1>
          <p className="mt-7 max-w-xl [overflow-wrap:anywhere] leading-8 text-white/65">{club.description}</p>
          <div className="mt-9" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16 }}>
            <Link href={joinHref} className={primary}>Join this club →</Link>
            <button type="button" onClick={() => go(ribbons[0]?.id ?? "events")} className={ghost}>Start reading ↓</button>
          </div>
        </motion.div>

        <div className="mt-10 lg:mt-0">
          <div className="relative mx-auto h-[460px] w-full max-w-[560px]">
            <motion.div className="absolute inset-0" style={{ transformStyle: "preserve-3d", transformPerspective: 1200, rotateX, rotateY }}>
              <div aria-hidden className="absolute inset-0 rounded-[28px] border border-[#C4A3FF]/30 bg-[#1a1233]" style={{ transform: "translateZ(-40px)", boxShadow: "0 40px 80px #00000066, 0 0 60px #C4A3FF22" }} />
              <div aria-hidden className="absolute bottom-6 top-6 rounded-l-md rounded-r-2xl border border-[#C4A3FF]/20" style={{ ...page, left: 16, width: "calc(50% - 18px)", transformOrigin: "right center", transform: "rotateY(7deg)" }} />
              <div aria-hidden className="absolute bottom-6 top-6 rounded-l-2xl rounded-r-md border border-[#C4A3FF]/20" style={{ ...page, right: 16, width: "calc(50% - 18px)", transformOrigin: "left center", transform: "rotateY(-7deg)" }} />
              <div aria-hidden className="absolute bottom-6 top-6 w-[2px] bg-[#C4A3FF]/50 shadow-[0_0_20px_#C4A3FF]" style={{ left: "calc(50% - 1px)", transform: "translateZ(2px)" }} />
              <p aria-hidden className="absolute left-12 top-10 font-serif text-sm italic text-[#C4A3FF]/60" style={{ transform: "translateZ(6px)" }}>drag the words, write a line…</p>
              <p aria-hidden className="absolute bottom-10 right-12 font-serif text-sm text-white/30" style={{ transform: "translateZ(6px)" }}>— 1 —</p>
            </motion.div>

            {/* Flat layer: tiles and bookmarks stay easy to grab and click */}
            <div ref={pageRef} className="absolute inset-6">
              {words.map((w, i) => (
                <motion.div
                  key={`${deal}-${i}`}
                  drag
                  dragConstraints={pageRef}
                  dragMomentum={false}
                  dragElastic={0.1}
                  initial={{ scale: 0, rotate: 0 }}
                  animate={{ scale: 1, rotate: ((i * 7) % 9) - 4 }}
                  transition={{ delay: i * 0.04, type: "spring" }}
                  whileDrag={{ scale: 1.12, rotate: 0, zIndex: 30 }}
                  style={{ position: "absolute", left: `${5 + ((i * 37 + deal * 17) % 62)}%`, top: `${12 + ((i * 23 + deal * 29) % 74)}%`, zIndex: 1, touchAction: "none" }}
                  className="cursor-grab select-none rounded-md bg-[#F3E6C8] px-3 py-1.5 font-serif text-base font-semibold text-[#1a1233] shadow-[0_6px_14px_#00000055] active:cursor-grabbing"
                >
                  {w}
                </motion.div>
              ))}
            </div>
            <div className="absolute inset-x-0 -top-5" style={{ display: "flex", justifyContent: "center", gap: 14, pointerEvents: "none" }}>
              {ribbons.map((r) => (
                <motion.button
                  key={r.id}
                  type="button"
                  whileHover={{ y: 12 }}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => go(r.id)}
                  style={{ clipPath: "polygon(0 0,100% 0,100% 100%,50% 84%,0 100%)", pointerEvents: "auto" }}
                  className="bg-[#C4A3FF] px-4 pb-8 pt-3 text-xs font-bold text-[#150d29] shadow-lg"
                >
                  {r.label}
                </motion.button>
              ))}
            </div>
          </div>
          <button type="button" onClick={() => setDeal(deal + 1)} className={`${ghost} mx-auto mt-6 flex w-fit`}>↻ New words</button>
        </div>
      </div>
    </section>
  );
}

/* ───────── 01 About: chapters of a book, turn the page to read on ───────── */
function ChapterBook({ items }: { items: { label: string; text: string }[] }) {
  const [tab, setTab] = useState(0);
  const i = Math.min(tab, items.length - 1);
  const cur = items[i];
  const roman = ["I", "II", "III"];

  return (
    <div className="mt-10 grid gap-8 md:grid-cols-[260px_minmax(0,1fr)]">
      <div className="flex flex-wrap gap-3 md:flex-col">
        {items.map((item, n) => (
          <button key={item.label} type="button" aria-pressed={i === n} onClick={() => setTab(n)} className={`rounded-2xl border px-5 py-4 text-left font-serif text-lg transition ${i === n ? "border-[#C4A3FF] bg-[#C4A3FF]/15 text-[#C4A3FF] md:translate-x-3" : "border-white/10 text-white/60 hover:text-white"}`}>
            <span className="mr-2 text-sm italic opacity-70">{roman[n]}.</span>
            {item.label}
          </button>
        ))}
      </div>
      <div style={{ perspective: 1400 }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={i}
            initial={{ rotateY: 75, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: -75, opacity: 0 }}
            transition={{ duration: 0.35 }}
            style={{ transformOrigin: "left center", background: "repeating-linear-gradient(transparent 0 39px, rgba(196,163,255,0.08) 39px 40px), linear-gradient(135deg,#1c1536,#120d24)" }}
            className="flex min-h-[340px] flex-col justify-between rounded-l-md rounded-r-3xl border border-[#C4A3FF]/25 p-8 shadow-[inset_14px_0_24px_-12px_#000,0_0_60px_#C4A3FF14] sm:p-12"
          >
            <div>
              <p className="font-serif text-sm uppercase tracking-[0.3em] text-[#C4A3FF]">Chapter {roman[i]} · {cur.label}</p>
              <p className="mt-6 whitespace-pre-line font-serif text-lg leading-9 text-white/80 [overflow-wrap:anywhere]">
                <span className="font-serif text-[#C4A3FF]" style={{ float: "left", fontSize: "4.5rem", lineHeight: 0.8, paddingRight: 12, paddingTop: 6 }}>{cur.text.charAt(0)}</span>
                {cur.text.slice(1)}
              </p>
            </div>
            <div className="mt-8 flex items-center justify-between font-serif text-sm text-white/40">
              <span>— {i + 1} —</span>
              {items.length > 1 && (
                <button type="button" onClick={() => setTab((i + 1) % items.length)} className="text-[#C4A3FF] transition hover:translate-x-1">
                  {i + 1 < items.length ? "Turn the page →" : "Back to the start ↺"}
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ───────── 02 People: author cards with an arched portrait and a flip-side note ───────── */
function AuthorCard({ person }: { person: { role: string; name?: string | null; designation?: string | null; bio?: string | null; photo?: string | null } }) {
  const [flipped, setFlipped] = useState(false);
  const [broken, setBroken] = useState(false);
  const url = broken ? null : getPhotoUrl(person.photo ?? null);

  return (
    <Tilt strength={6} className="rounded-3xl border border-[#C4A3FF]/25 bg-[#120d22]/90 p-6 hover:border-[#C4A3FF]/60 sm:p-8">
      <span className="inline-block -rotate-3 border-2 border-[#C4A3FF] px-3 py-1 font-serif text-xs font-bold uppercase tracking-[0.25em] text-[#C4A3FF]">{person.role}</span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={flipped ? "back" : "front"} initial={{ rotateY: 90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} exit={{ rotateY: -90, opacity: 0 }} transition={{ duration: 0.2 }} className="mt-6 flex h-[340px] justify-center">
          {flipped ? (
            <div className="h-full w-full overflow-y-auto rounded-2xl border border-[#C4A3FF]/20 bg-[#0c0818] p-6 font-serif text-lg italic leading-8 text-white/75">
              <span className="text-5xl leading-none text-[#C4A3FF]">“</span>
              <p className="whitespace-pre-line [overflow-wrap:anywhere]">{person.bio}</p>
            </div>
          ) : (
            <div className="relative h-full w-[250px] max-w-full">
              <div aria-hidden className="absolute -inset-3 rounded-t-[130px] rounded-b-3xl bg-[#C4A3FF]/20 blur-xl" />
              <div className="relative flex h-full items-center justify-center overflow-hidden rounded-t-[125px] rounded-b-2xl border border-[#C4A3FF]/50 bg-[#0c0818] text-7xl text-[#C4A3FF]">
                {url ? <img src={url} onError={() => setBroken(true)} alt={person.name ? `${person.name} portrait` : person.role} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : "✒"}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      {person.name && <h3 className="mt-6 [overflow-wrap:anywhere] font-serif text-3xl">{person.name}</h3>}
      {person.designation && <p className="mt-1 [overflow-wrap:anywhere] text-sm text-white/50">{person.designation}</p>}
      {person.bio && (
        <button type="button" aria-pressed={flipped} onClick={() => setFlipped(!flipped)} className={`${ghost} mt-5 w-full justify-center`}>
          {flipped ? "← Back to portrait" : "Read their note →"}
        </button>
      )}
    </Tilt>
  );
}

/* ───────── 03 Events: ticket stubs ───────── */
function Ticket({ event, index }: { event: EventT; index: number }) {
  const [countdown, setCountdown] = useState("");
  const [posterFailed, setPosterFailed] = useState(false);
  const title = event.title || "Untitled event";
  const date = parseDate(event.event_date);
  const poster = event.poster_url && !posterFailed ? event.poster_url : null;

  // Calculated in the browser so server and client markup match
  useEffect(() => {
    const d = parseDate(event.event_date);
    if (event.event_status !== "upcoming" || !d) return setCountdown("");
    const days = Math.round((d.getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000);
    setCountdown(days < 0 ? "" : days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`);
  }, [event.event_date, event.event_status]);

  const formatted = date ? `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}` : "Date to be announced";
  const meta = [`◷ ${formatted}`, event.event_time && `◴ ${event.event_time}`, event.location && `⌖ ${event.location}`].filter(Boolean);

  return (
    <motion.article initial={{ opacity: 0, x: index % 2 ? 60 : -60 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-60px" }} whileHover={{ y: -6 }} className="group">
      <div className={`grid overflow-hidden rounded-3xl border border-[#C4A3FF]/25 bg-[#120d22]/90 transition group-hover:border-[#C4A3FF]/60 group-hover:shadow-[0_0_50px_#C4A3FF22] ${poster ? "md:grid-cols-[150px_minmax(0,1fr)_240px]" : "md:grid-cols-[150px_minmax(0,1fr)]"}`}>
        <div className="flex flex-col items-center justify-center border-b-2 border-dashed border-[#C4A3FF]/30 bg-[#C4A3FF]/10 p-6 text-center md:border-b-0 md:border-r-2">
          <span className="font-serif text-6xl font-bold leading-none text-[#C4A3FF]">{date ? date.getDate() : "—"}</span>
          <span className="mt-2 text-xs uppercase tracking-[0.3em] text-white/60">{date ? `${MONTHS[date.getMonth()].slice(0, 3)} ${date.getFullYear()}` : "TBA"}</span>
          {countdown && <span className="mt-4 rounded-full bg-[#C4A3FF] px-3 py-1 text-xs font-bold text-[#150d29]">{countdown}</span>}
        </div>
        <div className="min-w-0 p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3 text-xs">
            {event.category ? <span className="truncate rounded-full bg-[#C4A3FF]/10 px-3 py-1 text-[#C4A3FF]">{event.category}</span> : <span />}
            <span className="shrink-0 text-white/40">{event.event_status === "upcoming" ? "● Upcoming" : "✓ Completed"}</span>
          </div>
          <h3 className="mt-4 [overflow-wrap:anywhere] font-serif text-2xl transition group-hover:text-[#C4A3FF] sm:text-3xl">{title}</h3>
          {event.description && <p className="mt-3 line-clamp-3 [overflow-wrap:anywhere] text-sm leading-7 text-white/55">{event.description}</p>}
          <div className="mt-5 flex flex-wrap gap-2 text-xs text-white/60">
            {meta.map((m, n) => <span key={n} className="max-w-full [overflow-wrap:anywhere] rounded-md border border-white/10 px-3 py-1">{m}</span>)}
          </div>
          {event.slug && (
            <Link href={`/events/${event.slug}`} className="mt-6 inline-flex gap-2 text-sm font-medium text-[#C4A3FF] transition-all hover:gap-4">
              Explore event <span aria-hidden>→</span>
            </Link>
          )}
        </div>
        {poster && (
          <div className="relative min-h-[180px] overflow-hidden">
            <img src={poster} onError={() => setPosterFailed(true)} alt={`${title} poster`} className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-110" />
          </div>
        )}
      </div>
    </motion.article>
  );
}

/* ───────── 04 Gallery: pressed photographs ───────── */
function PhotoTile({ url, caption, index, onOpen }: { url: string; caption: string | null; index: number; onOpen: () => void }) {
  const [broken, setBroken] = useState(false);
  const tilt = [-3, 2, -1.5, 3, -2.5, 1.5][index % 6];

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-label={`View photo ${index + 1}`}
      initial={{ opacity: 0, y: 40, rotate: tilt * 2 }}
      whileInView={{ opacity: 1, y: 0, rotate: tilt }}
      viewport={{ once: true, margin: "-40px" }}
      whileHover={{ rotate: 0, y: -10, scale: 1.04, zIndex: 5 }}
      whileTap={{ scale: 0.97 }}
      style={{ position: "relative" }}
      className="bg-[#EFE6D4] p-3 pb-4 text-left shadow-[0_18px_40px_#00000066]"
    >
      <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-3 bg-[#C4A3FF]/70" />
      {broken ? (
        <span className="flex aspect-[4/5] w-full items-center justify-center bg-[#d9cdb6] text-5xl text-[#7a5fb0]">✒</span>
      ) : (
        <img src={url} loading="lazy" onError={() => setBroken(true)} alt={caption || `Photograph ${index + 1}`} className="aspect-[4/5] w-full object-cover" />
      )}
      <span className="mt-3 line-clamp-2 block min-h-[2.5rem] font-serif text-sm italic text-[#2a2140] [overflow-wrap:anywhere]">{caption || `Page ${String(index + 1).padStart(2, "0")}`}</span>
    </motion.button>
  );
}

/* ───────── Closing: a story-starter and a magnetic join button ───────── */
const OPENINGS = [
  "The last bus had gone, but the library was still glowing.",
  "Every book in the room held its breath when she walked in.",
  "He wrote the ending first, then spent a year finding the story.",
  "At midnight the poem finally decided to rhyme.",
  "Nobody remembers who left the letter on the shelf, but everyone remembers what it said.",
];

function StoryCta({ joinHref }: { joinHref: string }) {
  const [line, setLine] = useState(0);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mx = useSpring(x, { stiffness: 200, damping: 15 });
  const my = useSpring(y, { stiffness: 200, damping: 15 });

  return (
    <section className="relative overflow-hidden px-6 py-28 text-center">
      {[
        { t: "“", pos: { left: "6%", top: "10%" }, d: 7 },
        { t: "¶", pos: { right: "8%", top: "18%" }, d: 9 },
        { t: "Aa", pos: { bottom: "12%", left: "12%" }, d: 8 },
        { t: "❦", pos: { bottom: "16%", right: "10%" }, d: 10 },
      ].map(({ t, pos, d }) => (
        <motion.span key={t} aria-hidden animate={{ y: [0, -24, 0], rotate: [-6, 6, -6] }} transition={{ duration: d, repeat: Infinity }} style={{ position: "absolute", pointerEvents: "none", fontFamily: "Georgia, serif", fontStyle: "italic", fontSize: "clamp(3.5rem, 8vw, 6rem)", color: "rgba(196,163,255,0.12)", ...pos }}>
          {t}
        </motion.span>
      ))}
      <p className="relative text-sm uppercase tracking-[0.35em] text-white/60">Words that stay with you</p>
      <h2 className="relative mt-5 font-display text-4xl font-medium tracking-tighter sm:text-7xl">
        Ready to turn the page? <span className="block text-white/45 sm:inline">Write with us.</span>
      </h2>

      <div className="relative mx-auto mt-10 max-w-2xl rounded-2xl border border-[#C4A3FF]/30 bg-[#120d22]/90 p-6 sm:p-8">
        <p className="font-serif text-sm italic text-white/40">Need a way to begin?</p>
        <div className="mt-4 min-h-[96px]" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={line} initial={{ opacity: 0, y: 16, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -16, filter: "blur(6px)" }} transition={{ duration: 0.3 }} className="font-serif text-xl italic leading-9 text-[#C4A3FF] [overflow-wrap:anywhere] sm:text-2xl">
              “{OPENINGS[line]}”
            </motion.p>
          </AnimatePresence>
        </div>
        <button type="button" onClick={() => setLine((line + 1 + Math.floor(Math.random() * (OPENINGS.length - 1))) % OPENINGS.length)} className={`${ghost} mt-5`}>
          ✒ Give me an opening line
        </button>
      </div>

      {/* The outer box stays still and listens; only the inner button moves toward the cursor */}
      <div
        className="relative mt-6 inline-block p-8"
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const box = e.currentTarget.getBoundingClientRect();
          x.set((e.clientX - (box.left + box.width / 2)) * 0.3);
          y.set((e.clientY - (box.top + box.height / 2)) * 0.3);
        }}
        onPointerLeave={() => {
          x.set(0);
          y.set(0);
        }}
      >
        <motion.div style={{ x: mx, y: my }}>
          <Link href={joinHref} className={primary}>Apply to join →</Link>
        </motion.div>
      </div>
    </section>
  );
}

/* ───────── Page ───────── */
export default function LiteratureClubExperience({
  club,
  profile,
  upcomingEvents,
  pastEvents,
  galleryImages,
}: ClubExperienceProps) {
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [eventTab, setEventTab] = useState<"upcoming" | "past">("upcoming");
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25 });

  const photos = galleryImages
    .map((image) => ({
      ...image,
      url: getPhotoUrl(image.storage_path),
    }))
    .filter(
      (image): image is typeof image & { url: string } =>
        image.url !== null
    );
  const shown = expanded ? photos : photos.slice(0, PREVIEW);

  const closeViewer = () => setActivePhotoIndex(null);

  const showPrevious = () => {
    setActivePhotoIndex((current) =>
      current === null || photos.length === 0
        ? null
        : (current - 1 + photos.length) % photos.length
    );
  };

  const showNext = () => {
    setActivePhotoIndex((current) =>
      current === null || photos.length === 0
        ? null
        : (current + 1) % photos.length
    );
  };

  useEffect(() => {
    if (activePhotoIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeViewer();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activePhotoIndex, photos.length]);

  const about = [
    { label: "Who we are", text: profile?.about },
    { label: "Our mission", text: profile?.mission },
    { label: "What we do", text: profile?.activities },
  ]
    .filter((item) => item.text)
    .map((item) => ({ label: item.label, text: String(item.text) }));

  const people = [
    { role: "Faculty Mentor", name: profile?.mentor_name, designation: profile?.mentor_designation, bio: profile?.mentor_bio, photo: profile?.mentor_photo_path },
    { role: "Club Secretary", name: profile?.secretary_name, designation: profile?.secretary_designation, bio: profile?.secretary_bio, photo: profile?.secretary_photo_path },
  ].filter((p) => p.name || p.designation || p.bio || p.photo);

  const events = eventTab === "upcoming" ? upcomingEvents : pastEvents;
  const joinHref = `/join/apply?club=${club.slug}`;
  const ribbons = [
    about.length > 0 && { id: "about", label: "About" },
    people.length > 0 && { id: "people", label: "People" },
    { id: "events", label: "Events" },
    { id: "memories", label: "Gallery" },
  ].filter(Boolean) as { id: string; label: string }[];
  const active = activePhotoIndex !== null ? photos[activePhotoIndex] : null;

  return (
    <MotionConfig reducedMotion="user">
      <main className="min-h-screen text-white" style={{ position: "relative", isolation: "isolate", overflowX: "clip", background: BG }}>
        <motion.div aria-hidden style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-[90] h-1 origin-left bg-[#C4A3FF]" />

        {/* Living background */}
        <div aria-hidden style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", background: "radial-gradient(ellipse at 12% 18%, rgba(110,70,200,0.28), transparent 50%), radial-gradient(ellipse at 88% 70%, rgba(196,163,255,0.14), transparent 50%)" }} />
        <WordField />

        <div style={{ position: "relative", zIndex: 1 }}>
          <Hero club={club} ribbons={ribbons} joinHref={joinHref} />

          <div aria-hidden className="-rotate-1 overflow-hidden border-y border-[#C4A3FF]/20 bg-[#C4A3FF]/5 py-3 font-serif text-lg italic text-[#C4A3FF]/70">
            <motion.div className="flex w-max gap-12 whitespace-nowrap" animate={{ x: ["0%", "-50%"] }} transition={{ duration: 40, repeat: Infinity, ease: "linear" }}>
              {Array.from({ length: 8 }).flatMap(() => ["Read", "Write", "Speak", "Dream", "Debate", "Imagine"]).map((t, i) => (
                <span key={i}>{t} <span className="pl-12 not-italic">❦</span></span>
              ))}
            </motion.div>
          </div>

          <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-16" style={{ display: "flex", flexDirection: "column", gap: "8rem" }}>
            {about.length > 0 && (
              <section id="about" className="scroll-mt-28">
                <SectionHeading number="01" title="About the club" />
                <ChapterBook items={about} />
              </section>
            )}

            {people.length > 0 && (
              <section id="people" className="scroll-mt-28">
                <SectionHeading number="02" title="The people behind the club" />
                <div className="mt-10 grid gap-8 md:grid-cols-[repeat(2,minmax(0,1fr))]">
                  {people.map((person) => <AuthorCard key={person.role} person={person} />)}
                </div>
              </section>
            )}

            <section id="events" className="scroll-mt-28">
              <SectionHeading number="03" title="Club events" />
              <div className="mt-8 inline-flex rounded-full border border-white/10 bg-[#120d22] p-1">
                {(["upcoming", "past"] as const).map((tab) => (
                  <button key={tab} type="button" aria-pressed={eventTab === tab} onClick={() => setEventTab(tab)} className="relative rounded-full px-5 py-3 text-sm font-semibold">
                    {eventTab === tab && <motion.span layoutId="event-pill" className="absolute inset-0 rounded-full bg-[#C4A3FF]" />}
                    <span className={`relative ${eventTab === tab ? "text-[#150d29]" : "text-white/60"}`}>
                      {tab === "upcoming" ? "Upcoming" : "Past"} ({tab === "upcoming" ? upcomingEvents.length : pastEvents.length})
                    </span>
                  </button>
                ))}
              </div>
              {events.length > 0 ? (
                <div key={eventTab} className="mt-8" style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
                  {events.map((event, i) => <Ticket key={`${event.slug}-${i}`} event={event} index={i} />)}
                </div>
              ) : (
                <p className="mt-8 rounded-3xl border border-dashed border-white/15 bg-[#120d22]/80 p-12 text-center text-white/50">
                  {eventTab === "upcoming" ? "No upcoming events have been announced yet." : "Past club events will appear here once they are completed."}
                </p>
              )}
            </section>

            <section id="memories" className="scroll-mt-28">
              <SectionHeading number="04" title="Between the pages" />
              <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
                <p className="max-w-xl font-serif text-lg italic leading-8 text-white/55">
                  A collection of books, writing, conversations, and ideas from the {club.name}.
                </p>
                <span className="rounded-full border border-white/15 px-4 py-2 text-sm text-white/60">{photos.length} {photos.length === 1 ? "photo" : "photos"}</span>
              </div>

              {photos.length > 0 ? (
                <>
                  <div className="mt-12 grid grid-cols-2 lg:grid-cols-3" style={{ gap: 28 }}>
                    {shown.map((image, index) => (
                      <PhotoTile key={image.id} url={image.url} caption={image.caption} index={index} onOpen={() => setActivePhotoIndex(index)} />
                    ))}
                  </div>
                  {photos.length > PREVIEW && (
                    <div className="mt-14" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                      <p className="font-serif italic text-white/50">Showing {shown.length} of {photos.length} photos</p>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={() => {
                          if (expanded) go("memories");
                          setExpanded(!expanded);
                        }}
                        className={primary}
                      >
                        {expanded ? "Show fewer ↑" : `Show all ${photos.length} photos ↓`}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="mt-10 rounded-3xl border border-dashed border-white/15 bg-[#120d22]/80 p-12 text-center">
                  <p className="text-lg">No photographs added yet.</p>
                  <p className="mt-2 text-sm text-white/40">Club photographs uploaded by the team will appear here.</p>
                </div>
              )}
            </section>
          </div>

          <StoryCta joinHref={joinHref} />
        </div>

        {/* Full-screen photo viewer: the photo itself becomes the blurred backdrop */}
        <AnimatePresence>
          {active && activePhotoIndex !== null && (
            <motion.div key="viewer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={closeViewer}>
              <img aria-hidden src={active.url} alt="" className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover opacity-60 blur-3xl" />
              <div aria-hidden className="absolute inset-0 bg-[#07050f]/55 backdrop-blur-2xl" />
              <button type="button" autoFocus onClick={closeViewer} aria-label="Close photo viewer" className="absolute right-5 top-5 z-20 flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-white/10 text-2xl text-white transition hover:bg-[#C4A3FF] hover:text-[#150d29]">×</button>
              {photos.length > 1 &&
                [
                  { label: "Previous photo", icon: "‹", side: "left-3 sm:left-8", fn: showPrevious },
                  { label: "Next photo", icon: "›", side: "right-3 sm:right-8", fn: showNext },
                ].map((nav) => (
                  <button key={nav.label} type="button" aria-label={nav.label} onClick={(e) => { e.stopPropagation(); nav.fn(); }} className={`absolute z-20 flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-white/10 text-3xl text-white transition hover:bg-[#C4A3FF] hover:text-[#150d29] sm:h-14 sm:w-14 ${nav.side}`}>
                    {nav.icon}
                  </button>
                ))}
              <div className="relative flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
                <AnimatePresence mode="wait">
                  <motion.img
                    key={active.id}
                    src={active.url}
                    alt={active.caption || `${club.name} photograph`}
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    drag={photos.length > 1 ? "x" : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    onDragEnd={(_, info) => {
                      if (info.offset.x > 80) showPrevious();
                      if (info.offset.x < -80) showNext();
                    }}
                    className="max-h-[76vh] max-w-[88vw] cursor-grab rounded-xl object-contain shadow-2xl"
                  />
                </AnimatePresence>
                {active.caption && <p className="mt-5 max-w-2xl text-center font-serif text-lg italic text-white/85 [overflow-wrap:anywhere]">{active.caption}</p>}
                <p className="mt-2 text-xs tracking-[0.2em] text-white/60">
                  {String(activePhotoIndex + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
