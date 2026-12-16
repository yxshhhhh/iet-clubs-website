"use client";

import { useEffect, useRef, useState } from "react";
import { MotionConfig, animate, motion, useMotionValue, useTransform } from "motion/react";

/* ───────── Headline letters: each one springs up under the cursor.
   The gradient is sliced per letter (every letter paints its own slice of one
   shared gradient), so background-clip:text keeps working on transformed elements. ───────── */
const GRADIENT = "linear-gradient(100deg,#80D8FF 0%,#C5A3FF 45%,#FF8EAA 75%,#80D8FF 100%)";

function SpringLetters({
  text,
  gradient = false,
  delay = 0,
  inView = false,
  hover = "#80D8FF",
}: {
  text: string;
  gradient?: boolean;
  delay?: number;
  inView?: boolean;
  hover?: string;
}) {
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

  let n = 0;
  const lift = { y: "-0.16em", rotate: -6, scale: 1.12 };

  return (
    <span ref={wrap} aria-hidden style={{ position: "relative", display: gradient ? "inline-block" : "inline" }}>
      {text.split(" ").map((word, wi) => (
        <span key={wi}>
          {wi > 0 && " "}
          <span style={{ display: "inline-block", whiteSpace: "nowrap" }}>
            {word.split("").map((ch) => {
              const i = n++;
              const enter = inView
                ? { whileInView: { opacity: 1, y: 0 }, viewport: { once: true } }
                : { animate: { opacity: 1, y: 0 } };
              return (
                <motion.span
                  key={i}
                  style={{ display: "inline-block" }}
                  initial={{ opacity: 0, y: "0.35em" }}
                  {...enter}
                  transition={{ delay: delay + Math.min(i, 14) * 0.04, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  <motion.span
                    data-l
                    whileHover={gradient ? lift : { ...lift, color: hover }}
                    whileTap={lift}
                    transition={{ type: "spring", stiffness: 520, damping: 11 }}
                    style={{
                      display: "inline-block",
                      transformOrigin: "50% 100%",
                      padding: "0 0.02em 0.14em",
                      margin: "0 -0.02em -0.14em",
                      ...(gradient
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
                        : {}),
                    }}
                  >
                    {ch}
                  </motion.span>
                </motion.span>
              );
            })}
          </span>
        </span>
      ))}
    </span>
  );
}

function CountUp({ value, pad = 2 }: { value: number; pad?: number }) {
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => String(Math.round(v)).padStart(pad, "0"));
  useEffect(() => {
    const controls = animate(mv, value, { duration: 1.2, ease: "easeOut" });
    return () => controls.stop();
  }, [value, mv]);
  return <motion.span>{text}</motion.span>;
}

// A quick camera flash, drawn with the Web Animations API (no React state, no CSS)
function snap() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = document.createElement("div");
  el.style.cssText =
    "position:fixed;inset:0;z-index:95;pointer-events:none;background:radial-gradient(circle at 50% 40%,rgba(255,255,255,0.85),rgba(255,255,255,0) 70%)";
  document.body.appendChild(el);
  const flash = el.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 0 }], { duration: 700, easing: "ease-out" });
  flash.onfinish = () => el.remove();
}

/* ───────── Compact page header (no hero) ───────── */
export function GalleryHeader() {
  return (
    <MotionConfig reducedMotion="user">
      <header className="mb-10 flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-8">
        <div className="min-w-0">
          <p className="mb-5 flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-[#80D8FF]">
            <span className="h-px w-8 bg-[#80D8FF]" />
            IET / Gallery
          </p>
          <h1 aria-label="Life in frames." className="font-display text-[clamp(3rem,7vw,5.5rem)] font-medium leading-[0.92] tracking-[-0.07em]">
            <SpringLetters text="Life in" /> <SpringLetters text="frames." gradient delay={0.35} />
          </h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-white/70">Every event, every moment, all in one place. Jump to a collection or just start scrolling.</p>
        </div>
        <button
          type="button"
          onClick={snap}
          className="inline-flex items-center gap-2 rounded-full border border-[#80D8FF]/40 px-6 py-3 text-sm font-medium text-[#80D8FF] transition hover:bg-[#80D8FF] hover:text-[#050811]"
        >
          <span aria-hidden>◉</span> Snap a photo
        </button>
      </header>
    </MotionConfig>
  );
}

/* ───────── Sticky jump bar with scroll-spy ───────── */
export function CollectionNav({ items, total }: { items: { id: string; label: string; count: number; accent: string }[]; total: number }) {
  const [active, setActive] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-30% 0px -60% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="sticky top-[88px] z-30 mb-14 flex justify-center">
        <nav aria-label="Jump to a collection" className="flex max-w-full items-center gap-2 rounded-full border border-white/10 bg-[#050811]/60 p-1.5 backdrop-blur-xl sm:pl-5">
          <span className="hidden shrink-0 items-baseline gap-2 pr-2 sm:flex">
            <span className="font-display text-xl text-[#80D8FF]"><CountUp value={total} pad={2} /></span>
            <span className="text-[9px] uppercase tracking-[0.2em] text-white/60">photos</span>
          </span>
          <div className="flex min-w-0 gap-1 overflow-x-auto [scrollbar-width:none]">
            {items.map((it) => {
              const on = active === it.id;
              return (
                <motion.button
                  key={it.id}
                  type="button"
                  aria-current={on ? "true" : undefined}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => {
                    setActive(it.id);
                    document.getElementById(it.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className="relative shrink-0 rounded-full px-4 py-2 text-xs font-semibold"
                >
                  {on && <motion.span layoutId="gallery-pill" className="absolute inset-0 rounded-full" style={{ background: it.accent }} />}
                  <span className="relative flex items-center gap-2" style={{ color: on ? "#050811" : "rgba(255,255,255,0.75)" }}>
                    <span className="max-w-[160px] truncate">{it.label}</span>
                    <span className="font-mono opacity-70">{it.count}</span>
                  </span>
                </motion.button>
              );
            })}
          </div>
        </nav>
      </div>
    </MotionConfig>
  );
}

/* ───────── Heading for each event collection ───────── */
export function CollectionHeader({
  index,
  eyebrow,
  title,
  dateLabel,
  count,
  accent,
}: {
  index: number;
  eyebrow: string;
  title: string;
  dateLabel?: string;
  count: number;
  accent: string;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="mb-7 sm:mb-9">
        <motion.div
          aria-hidden
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 h-px origin-left"
          style={{ background: `linear-gradient(90deg, ${accent}, transparent)` }}
        />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="mb-3 text-[10px] uppercase tracking-[0.25em]" style={{ color: accent }}>
              {eyebrow} / {String(index).padStart(2, "0")}
            </p>
            {title.trim() && (
              <h2 aria-label={title} className="[overflow-wrap:anywhere] font-display text-3xl tracking-tight sm:text-5xl">
                <SpringLetters text={title} inView hover={accent} />
              </h2>
            )}
          </div>
          <div className="flex items-center gap-3 text-xs">
            {dateLabel && (
              <span className="rounded-full border px-3 py-1.5 font-mono text-white/80" style={{ borderColor: `${accent}55` }}>
                {dateLabel}
              </span>
            )}
            <span className="font-mono text-white/70">{count} {count === 1 ? "photo" : "photos"}</span>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
