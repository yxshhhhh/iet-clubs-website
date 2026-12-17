"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent, PointerEvent } from "react";
import { motion } from "motion/react";
import { createPortal } from "react-dom";

const COLORS = ["#80D8FF", "#B69AFF", "#579BFF", "#FFFFFF"];
const SYMBOLS = ["✦", "✧", "✳", "◈"];
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const dep = (n: number) => ({ "--d": n }) as CSSProperties;

const BTN_PRIMARY =
  "inline-flex min-h-[52px] items-center justify-center gap-3 rounded-full bg-[#80D8FF] px-8 py-3.5 text-sm font-bold !text-[#050811] transition-all duration-300 hover:-translate-y-1 hover:bg-[#B1E9FF] hover:shadow-[0_0_40px_rgba(128,216,255,0.35)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80D8FF]";
const BTN_GHOST =
  "ev-glass inline-flex min-h-[52px] items-center justify-center gap-3 rounded-full px-7 py-3.5 text-sm font-semibold text-white shadow-[0_8px_30px_rgba(5,8,17,0.6)] transition-all duration-300 hover:-translate-y-1 hover:!border-[#80D8FF]/70 hover:!bg-[#0B2538]/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80D8FF]";

/* -------------------------------------------------------
   Page-wide effects: scroll progress, sparkle trail and
   cursor tilt on any element marked data-tilt
------------------------------------------------------- */
export function EventFX() {
  useEffect(() => {
    const bar = document.getElementById("ev-progress");
    const still = calm();
    let lastX = 0;
    let lastY = 0;
    let tilted: HTMLElement | null = null;

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };

    const onMove = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== "mouse" || still) return;

      const hit = (e.target as HTMLElement).closest<HTMLElement>("[data-tilt]");
      if (tilted && tilted !== hit) {
        tilted.style.setProperty("--rx", "0deg");
        tilted.style.setProperty("--ry", "0deg");
      }
      tilted = hit;

      if (hit) {
        const r = hit.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        hit.style.setProperty("--ry", `${(x - 0.5) * 10}deg`);
        hit.style.setProperty("--rx", `${(0.5 - y) * 10}deg`);
        hit.style.setProperty("--gx", `${x * 100}%`);
        hit.style.setProperty("--gy", `${y * 100}%`);
      }

      if (Math.hypot(e.clientX - lastX, e.clientY - lastY) > 46) {
        lastX = e.clientX;
        lastY = e.clientY;
        const sp = document.createElement("span");
        sp.className = "ev-trail";
        sp.textContent = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
        sp.style.left = `${e.clientX}px`;
        sp.style.top = `${e.clientY}px`;
        sp.style.color = COLORS[Math.floor(Math.random() * COLORS.length)];
        sp.style.setProperty("--tx", `${Math.round((Math.random() - 0.5) * 36)}px`);
        sp.setAttribute("aria-hidden", "true");
        sp.addEventListener("animationend", () => sp.remove());
        document.body.appendChild(sp);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <div id="ev-progress" className="ev-progress" aria-hidden="true" />;
}

/* Splits a headline into individual letters so each one can spring up
   when the cursor passes over it. The gradient is sliced per letter so
   background-clip:text keeps working on transformed elements. */

function SpringLetters({
  text,
  gradient,
  delay = 0,
  reducedMotion = false,
}: {
  text: string;
  gradient?: string;
  delay?: number;
  reducedMotion?: boolean;
}) {
  const wrap = useRef<HTMLSpanElement>(null);
  const [slice, setSlice] = useState<{ w: number; x: number[] } | null>(
    null
  );

  useEffect(() => {
    if (!gradient) return;

    const measure = () => {
      const el = wrap.current;
      if (!el) return;

      setSlice({
        w: el.offsetWidth,
        x: Array.from(
          el.querySelectorAll<HTMLElement>("[data-l]")
        ).map((n) => n.offsetLeft),
      });
    };

    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);

    return () => window.removeEventListener("resize", measure);
  }, [gradient, text]);

  return (
    <span
      ref={wrap}
      aria-hidden
      style={{
        position: "relative",
        display: "inline-block",
        whiteSpace: "nowrap",
      }}
    >
      {text.split("").map((ch, i) => {
        const paint: CSSProperties = gradient
          ? {
              backgroundImage: gradient,
              backgroundSize: slice
                ? `${slice.w}px 100%`
                : "100% 100%",
              backgroundPosition: slice
                ? `-${slice.x[i] ?? 0}px 0`
                : "0 0",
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
            initial={
              reducedMotion
                ? false
                : { opacity: 0, y: "0.35em" }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: reducedMotion ? 0 : delay + i * 0.04,
              duration: reducedMotion ? 0 : 0.6,
              ease: [0.2, 0.8, 0.2, 1],
            }}
          >
            <motion.span
              data-l
              whileHover={reducedMotion ? undefined : lift}
              whileTap={reducedMotion ? undefined : lift}
              transition={{
                type: "spring",
                stiffness: 520,
                damping: 11,
              }}
              style={{
                display: "inline-block",
                transformOrigin: "50% 100%",
                padding: "0 0.02em 0.14em",
                margin: "0 -0.02em -0.14em",
                ...paint,
              }}
              className={
                gradient
                  ? ""
                  : "transition-colors duration-200 hover:text-[#80D8FF]"
              }
            >
              {ch === " " ? "\u00A0" : ch}
            </motion.span>
          </motion.span>
        );
      })}
    </span>
  );
}


function Countdown({ startsAt }: { startsAt: string }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const target = new Date(startsAt).getTime();
  if (!Number.isFinite(target)) return null;

  const diff = now === null ? null : target - now;

  if (diff !== null && diff <= 0) {
    return <p className="ev-legible text-lg font-semibold text-[#80D8FF]">It&apos;s happening now ✦</p>;
  }

  const s = diff === null ? null : Math.floor(diff / 1000);
  const parts: [string, number | null][] = [
    ["Days", s === null ? null : Math.floor(s / 86400)],
    ["Hours", s === null ? null : Math.floor((s % 86400) / 3600)],
    ["Min", s === null ? null : Math.floor((s % 3600) / 60)],
    ["Sec", s === null ? null : s % 60],
  ];

  return (
    <div className="flex flex-wrap gap-3" role="timer" aria-label="Time until the event starts">
      {parts.map(([label, value]) => (
        <div key={label} className="ev-glass min-w-[4.4rem] rounded-2xl px-3 py-3 text-center">
          <span className="block text-2xl font-semibold tabular-nums text-white sm:text-3xl">
            {value === null ? "--" : String(value).padStart(2, "0")}
          </span>
          <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.2em] text-white/75">{label}</span>
        </div>
      ))}
    </div>
  );
}

function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link", url);
    }
  }

  return (
    <button type="button" onClick={() => void share()} className={BTN_GHOST}>
      {copied ? "Link copied ✓" : "Share"}
      {!copied && <span className="text-[#80D8FF]">↗</span>}
    </button>
  );
}

type HeroProps = {
  title: string;
  category: string;
  status: "upcoming" | "completed" | "cancelled";
  statusLabel: string;
  tagline: string;
  posterUrl: string | null;
  registrationOpen: boolean;
  location: string;
  day: string | null;
  month: string | null;
  weekday: string | null;
  startsAt: string | null;
  calendarUrl: string | null;
};

type Spark = { id: number; x: number; y: number; dx: number; dy: number; sp: number; s: number; sym: string; c: string };

function jump(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });
}

export function EventHero(p: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const sparkId = useRef(0);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const [pokes, setPokes] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  function aim(e: PointerEvent<HTMLElement>) {
    const root = rootRef.current;
    if (!root || e.pointerType !== "mouse" || calm()) return;
    const r = root.getBoundingClientRect();
    root.style.setProperty("--px", (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
    root.style.setProperty("--py", (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
  }

  function resetAim() {
    rootRef.current?.style.setProperty("--px", "0");
    rootRef.current?.style.setProperty("--py", "0");
  }

  function burst(e: MouseEvent<HTMLButtonElement>) {
    setPokes((n) => n + 1);
    const root = rootRef.current;
    if (!root || calm()) return;
    const rr = root.getBoundingClientRect();
    const br = e.currentTarget.getBoundingClientRect();
    const made: Spark[] = Array.from({ length: 14 }, (_, k) => {
      sparkId.current += 1;
      const a = (Math.PI * 2 * k) / 14 + Math.random() * 0.5;
      const d = 70 + Math.random() * 80;
      return {
        id: sparkId.current,
        x: br.left + br.width / 2 - rr.left,
        y: br.top + br.height / 2 - rr.top,
        dx: Math.cos(a) * d,
        dy: Math.sin(a) * d,
        sp: (Math.random() - 0.5) * 260,
        s: 12 + Math.random() * 12,
        sym: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        c: COLORS[Math.floor(Math.random() * COLORS.length)],
      };
    });
    const ids = new Set(made.map((m) => m.id));
    setSparks((prev) => [...prev, ...made].slice(-40));
    window.setTimeout(() => setSparks((prev) => prev.filter((s) => !ids.has(s.id))), 1000);
  }

  function tiltPoster(e: PointerEvent<HTMLButtonElement>) {
    if (e.pointerType !== "mouse" || calm()) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 10}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 12}deg`);
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
  }

  function resetPoster(e: PointerEvent<HTMLButtonElement>) {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  }

  const words = p.title.trim().split(/\s+/);
  const last = words.pop() ?? "";
  const plain = words.join(" ");
  const plainLen = Array.from(plain).length + (plain ? 1 : 0);
  const dot = { "--d": `${(plainLen + Array.from(last).length) * 38}ms` } as CSSProperties;

  const pulse =
    p.status === "upcoming" ? "bg-emerald-300" : p.status === "completed" ? "bg-[#80D8FF]" : "bg-red-300";
  const hint = pokes === 0 ? "Tap the date ✳" : pokes < 5 ? `Signal boosted ×${pokes}` : "The campus is buzzing ✦";

  return (
    <section
      ref={rootRef}
      onPointerMove={aim}
      onPointerLeave={resetAim}
      className="relative px-5 pb-10 pt-24 sm:px-8 sm:pt-28 lg:px-12"
    >
      <div className="relative mx-auto max-w-7xl">
        <Link
          href="/events"
          className="ev-enter event-outline-link ev-glass inline-flex w-fit items-center gap-3 rounded-full px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-white/90"
        >
          <span>←</span>
          All events
        </Link>

        <div className="mt-12 grid items-center gap-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)]">
          <div className="relative z-10 min-w-0">
            <div className="ev-enter flex flex-wrap items-center gap-3">
              <span className="event-kicker text-[11px] font-bold uppercase tracking-[0.28em]">IET / {p.category}</span>
              <span className="h-px w-8 bg-white/30" />
              <span className="ev-legible inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.17em] text-white/90">
                <span className="relative flex h-2 w-2">
                  <span className={`absolute h-full w-full animate-ping rounded-full opacity-50 ${pulse}`} />
                  <span className={`relative h-2 w-2 rounded-full ${pulse}`} />
                </span>
                {p.statusLabel}
              </span>
            </div>

            <h1
              aria-label={p.title}
              className="mt-8 w-full max-w-full text-[clamp(2.6rem,6.4vw,5.4rem)] font-semibold leading-[1.04] tracking-[-0.04em] [overflow-wrap:anywhere]"
            >
              {plain && (
              <>
                <SpringLetters
                  text={plain}
                  reducedMotion={calm()}
                />{" "}
              </>
            )}

            <SpringLetters
              text={last}
              gradient="linear-gradient(90deg, #B69AFF 0%, #80D8FF 100%)"
              delay={plainLen * 0.04}
              reducedMotion={calm()}
            />

            <span aria-hidden="true" className="hero-letter-dot">
              .
            </span>
            </h1>

            <p className="ev-enter ev-legible mt-7 max-w-xl text-sm leading-8 text-white/80 sm:text-base">{p.tagline}</p>

            {p.startsAt && (
              <div className="ev-enter mt-8">
                <p className="ev-legible mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#80D8FF]">Starts in</p>
                <Countdown startsAt={p.startsAt} />
              </div>
            )}

            <div className="ev-enter mt-9 flex flex-wrap items-center gap-3">
              {p.registrationOpen && (
                <a
                  href="#registration"
                  onClick={(e) => {
                    e.preventDefault();
                    jump("registration");
                  }}
                  className={BTN_PRIMARY}
                >
                  Register now <span>↓</span>
                </a>
              )}
              {p.status === "completed" && (
                <a
                  href="#memories"
                  onClick={(e) => {
                    e.preventDefault();
                    jump("memories");
                  }}
                  className={BTN_PRIMARY}
                >
                  See the memories <span>↓</span>
                </a>
              )}
              {p.calendarUrl && (
                <a href={p.calendarUrl} target="_blank" rel="noopener noreferrer" className={BTN_GHOST}>
                  Add to calendar <span className="text-[#80D8FF]">+</span>
                </a>
              )}
              <ShareButton title={p.title} />
            </div>
          </div>

          <div className="relative min-w-0">
            {p.posterUrl ? (
              <div className="ev-enter ev-float relative mx-auto w-full max-w-[26rem] pb-6">
                <div aria-hidden="true" className="absolute -inset-6 rounded-[2.5rem] bg-[#80D8FF]/15 blur-[60px]" />
                <div aria-hidden="true" className="absolute -inset-4 -rotate-3 rounded-[2rem] border border-dashed border-[#B69AFF]/40" />
                <button
                  type="button"
                  onClick={() => setLightbox(true)}
                  onPointerMove={tiltPoster}
                  onPointerLeave={resetPoster}
                  aria-label={`View the ${p.title} poster full size`}
                  className="ev-poster relative block w-full"
                >
                  <span className="relative mx-auto block w-fit max-w-full overflow-hidden rounded-2xl border border-white/25 bg-[#050811] shadow-[0_30px_80px_-20px_rgba(80,180,255,0.45)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.posterUrl}
                      alt={`${p.title} event poster`}
                      decoding="async"
                      className="block h-auto max-h-[68vh] w-auto max-w-full object-contain"
                    />
                    <span className="ev-glare pointer-events-none absolute inset-0" />
                  </span>
                  <span className="ev-glass absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white">
                    View full poster ⤢
                  </span>
                </button>
              </div>
            ) : (
              <div className="ev-enter relative mx-auto flex h-[20rem] w-full max-w-[28rem] items-center justify-center sm:h-[26rem]">
                <div aria-hidden="true" style={dep(6)} className="ev-par ev-orbit-a pointer-events-none absolute h-[18rem] w-[18rem] rounded-full border border-[#80D8FF]/30 sm:h-[24rem] sm:w-[24rem]" />
                <div aria-hidden="true" style={dep(11)} className="ev-par ev-orbit-b pointer-events-none absolute h-[14rem] w-[14rem] rounded-full border border-dashed border-[#B69AFF]/35 sm:h-[18rem] sm:w-[18rem]" />
                <span aria-hidden="true" style={dep(24)} className="ev-par absolute left-[16%] top-[22%] h-2.5 w-2.5 rounded-full bg-[#B69AFF] shadow-[0_0_18px_#B69AFF]" />
                <span aria-hidden="true" style={dep(24)} className="ev-par absolute right-[14%] top-[30%] h-2 w-2 rounded-full bg-[#80D8FF] shadow-[0_0_18px_#80D8FF]" />
                <span aria-hidden="true" style={dep(24)} className="ev-par absolute bottom-[20%] left-[26%] h-1.5 w-1.5 rounded-full bg-[#579BFF] shadow-[0_0_15px_#579BFF]" />

                <button
                  type="button"
                  onClick={burst}
                  aria-label="Celebrate this date"
                  style={dep(14)}
                  className="ev-par ev-bob relative z-10 flex h-40 w-40 flex-col items-center justify-center rounded-full border border-[#80D8FF]/40 bg-[#050811]/70 shadow-[0_0_60px_rgba(128,216,255,0.25)] backdrop-blur-md transition-transform duration-300 hover:scale-105 sm:h-48 sm:w-48"
                >
                  <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#80D8FF]">{p.weekday ?? "Date"}</span>
                  <span className="text-6xl font-semibold leading-none text-white sm:text-7xl">{p.day ?? "✳"}</span>
                  <span className="mt-1 text-xs font-semibold uppercase tracking-[0.25em] text-white/85">{p.month ?? "TBA"}</span>
                </button>

                <div style={dep(32)} className="ev-par ev-legible absolute left-[2%] top-[8%] text-left">
                  <span className="block text-[9px] font-bold uppercase tracking-[0.25em] text-violet-200">Category</span>
                  <span className="mt-1 block text-sm font-semibold text-white">{p.category} ◈</span>
                </div>
                <div style={dep(32)} className="ev-par ev-legible absolute bottom-[12%] right-[0%] max-w-[10rem] text-right">
                  <span className="block text-[9px] font-bold uppercase tracking-[0.25em] text-[#80D8FF]">Where</span>
                  <span className="mt-1 block text-sm font-semibold text-white">{p.location || "To be announced"} ↗</span>
                </div>

                <p aria-live="polite" className="ev-legible pointer-events-none absolute inset-x-0 bottom-0 text-center text-[10px] font-semibold uppercase tracking-[0.22em] text-white/80">
                  {hint}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="relative mt-14 flex items-center justify-between rounded-2xl bg-transparent px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/85">
          <span>
            <span className="mr-3 text-[#80D8FF]">✳</span>
            The event brief
          </span>
          <span>IET · Udaipur</span>
        </div>

        {sparks.map((s) => (
          <span
            key={s.id}
            aria-hidden="true"
            className="ev-spark"
            style={{ left: s.x, top: s.y, color: s.c, fontSize: s.s, "--dx": `${s.dx}px`, "--dy": `${s.dy}px`, "--sp": `${s.sp}deg` } as CSSProperties}
          >
            {s.sym}
          </span>
        ))}
      </div>

      {lightbox && p.posterUrl &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Event poster"
            onClick={() => setLightbox(false)}
            className="fixed inset-0 z-[2147483647] flex items-center justify-center bg-[#050811]/95 p-4 backdrop-blur-md"
          >
            <img
              src={p.posterUrl}
              alt={`${p.title} event poster`}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] max-w-full rounded-2xl object-contain shadow-[0_0_80px_rgba(80,180,255,0.25)]"
            />
          </div>,
          document.body
        )}
    </section>
  );
}
