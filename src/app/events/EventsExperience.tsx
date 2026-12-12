
"use client";

import Link from "next/link";
import {
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type MouseEvent,
} from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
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
};

type Props = {
  upcomingEvents: EventItem[];
  pastEvents: EventItem[];
};

const themeColors: Record<string, string> = {
  technical: "#80D8FF",
  technology: "#80D8FF",
  sports: "#FFB86B",
  media: "#FF8EAA",
  literature: "#C5A3FF",
  cultural: "#8DE4B0",
  default: "#80D8FF",
};

function getAccent(category: string) {
  return themeColors[category.toLowerCase().trim()] ?? themeColors.default;
}

function formatDate(value: string | null) {
  if (!value) return "Date to be announced";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "Date to be announced";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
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

  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;

  return `${displayHour}:${String(minute).padStart(2, "0")} ${period}`;
}


/* Deterministic pseudo-random values keep stars stable during hydration. */

function seededValue(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  const result = value - Math.floor(value);

  return Math.round(result * 1_000_000) / 1_000_000;
}


const stars = Array.from({ length: 180 }, (_, index) => ({
  id: index,
  left: `${seededValue(index + 1) * 100}%`,
  top: `${seededValue(index + 501) * 100}%`,
  size:
    seededValue(index + 1001) > 0.92
      ? 3
      : seededValue(index + 1501) > 0.65
        ? 2
        : 1,
  duration: 5 + seededValue(index + 2001) * 8,
  delay: seededValue(index + 2501) * -10,
  distance: 8 + seededValue(index + 3001) * 17,
}));

/* Lightweight CSS-animated starfield. */
function Starfield({
  reduceMotion,
}: {
  reduceMotion: boolean | null;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {stars.map((star) => (
        <span
          key={star.id}
          className={`event-star absolute block rounded-full bg-[#DDF5FF] ${
            reduceMotion ? "event-star-static" : ""
          }`}
          style={
            {
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              boxShadow:
                star.size === 3
                  ? "0 0 10px 2px rgba(128,216,255,0.45)"
                  : "0 0 5px rgba(128,216,255,0.35)",
              "--star-distance": `${star.distance}px`,
              "--star-duration": `${star.duration}s`,
              "--star-delay": `${star.delay}s`,
            } as CSSProperties
          }
        />
      ))}

      <motion.div
        className="absolute left-[18%] top-[18%] h-1 w-1 rounded-full bg-white"
        animate={
          reduceMotion
            ? undefined
            : {
                opacity: [0.2, 1, 0.2],
                scale: [1, 2.5, 1],
              }
        }
        transition={{ duration: 4, repeat: Infinity }}
        style={{ boxShadow: "0 0 16px 4px rgba(128,216,255,0.45)" }}
      />

      <motion.div
        className="absolute right-[22%] top-[42%] h-1 w-1 rounded-full bg-white"
        animate={
          reduceMotion
            ? undefined
            : {
                opacity: [0.15, 0.9, 0.15],
                scale: [1, 2, 1],
              }
        }
        transition={{ duration: 5.5, repeat: Infinity, delay: 1.2 }}
        style={{ boxShadow: "0 0 14px 4px rgba(197,163,255,0.5)" }}
      />

      <motion.div
        className="absolute bottom-[16%] left-[68%] h-1 w-1 rounded-full bg-white"
        animate={
          reduceMotion
            ? undefined
            : {
                opacity: [0.2, 1, 0.2],
                scale: [1, 2.2, 1],
              }
        }
        transition={{ duration: 6, repeat: Infinity, delay: 2 }}
        style={{ boxShadow: "0 0 14px 4px rgba(255,142,170,0.4)" }}
      />
    </div>
  );
}

/* Interactive headline letters. */
function InteractiveLetters({
  text,
}: {
  text: string;
}) {
  return (
    <>
      {text.split("").map((letter, index) => (
        <span
          key={`${letter}-${index}`}
          className="event-hero-letter"
          style={{ animationDelay: `${index * 35}ms` }}
        >
          {letter === " " ? "\u00A0" : letter}
        </span>
      ))}
    </>
  );
}

/* Animated gradient headline letters. */
function AliveLetters() {
  const text = "comes alive.";

  return (
    <span className="event-alive-title">
      {text.split("").map((letter, index) => (
        <span
          key={`${letter}-${index}`}
          className="event-alive-letter"
          style={
            {
              "--letter-index": index,
              animationDelay: `${index * 55}ms`,
            } as CSSProperties
          }
        >
          {letter === " " ? "\u00A0" : letter}
        </span>
      ))}
    </span>
  );
}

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
};

const sparkSymbols = ["✦", "✧", "✳", "◈"];
const sparkColors = ["#80D8FF", "#C5A3FF", "#8DE4B0", "#FF8EAA"];

/* -------------------------------------------------------
   Cinematic featured event atmosphere
------------------------------------------------------- */

function FeaturedEventAtmosphere({
  accent,
  reduceMotion,
}: {
  accent: string;
  reduceMotion: boolean | null;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Deep atmospheric gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse at 76% 36%, ${accent}24 0%, transparent 43%),
            radial-gradient(ellipse at 30% 5%, ${accent}12 0%, transparent 48%),
            linear-gradient(125deg, #0A1220 5%, #0B1728 55%, #080D19 100%)
          `,
        }}
      />

      {/* Central glowing core */}
      <motion.div
        className="absolute right-[13%] top-[12%] h-44 w-44 rounded-full blur-[2px] sm:right-[19%] sm:top-[8%] sm:h-64 sm:w-64"
        style={{
          background: `radial-gradient(circle, ${accent}55 0%, ${accent}20 32%, transparent 70%)`,
          boxShadow: `0 0 90px 25px ${accent}12`,
        }}
        animate={
          reduceMotion
            ? undefined
            : {
                scale: [0.9, 1.12, 0.9],
                opacity: [0.65, 1, 0.65],
              }
        }
        transition={{
          duration: 7,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Outer orbital ring */}
      <motion.div
        className="absolute right-[5%] top-[-13%] h-64 w-64 rounded-full border sm:right-[10%] sm:top-[-22%] sm:h-[390px] sm:w-[390px]"
        style={{
          borderColor: `${accent}30`,
          transform: "rotate(-24deg) scaleY(0.55)",
        }}
        animate={reduceMotion ? undefined : { rotate: [-24, 336] }}
        transition={{
          duration: 55,
          repeat: Infinity,
          ease: "linear",
        }}
      />

      {/* Inner orbital ring */}
      <motion.div
        className="absolute right-[11%] top-[-4%] h-48 w-48 rounded-full border sm:right-[16%] sm:top-[-12%] sm:h-[300px] sm:w-[300px]"
        style={{
          borderColor: `${accent}45`,
          transform: "rotate(35deg) scaleY(0.55)",
        }}
        animate={reduceMotion ? undefined : { rotate: [35, -325] }}
        transition={{
          duration: 42,
          repeat: Infinity,
          ease: "linear",
        }}
      />

      {/* Fine orbital path */}
      <div
        className="absolute right-[2%] top-[16%] h-36 w-72 rounded-[50%] border sm:right-[8%] sm:top-[12%] sm:h-52 sm:w-[430px]"
        style={{
          borderColor: `${accent}20`,
          transform: "rotate(-20deg)",
        }}
      />

      {/* Diagonal cinematic light beam */}
      <motion.div
        className="absolute right-[-12%] top-[36%] h-px w-[85%] origin-right rotate-[-24deg]"
        style={{
          background: `linear-gradient(90deg, transparent, ${accent}15, ${accent}85, transparent)`,
          boxShadow: `0 0 18px ${accent}70`,
        }}
        animate={
          reduceMotion
            ? undefined
            : {
                opacity: [0.3, 0.9, 0.3],
                scaleX: [0.75, 1, 0.75],
              }
        }
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Atmospheric light rays */}
      <div
        className="absolute right-[20%] top-0 h-[75%] w-px rotate-[28deg]"
        style={{
          background: `linear-gradient(to bottom, transparent, ${accent}30, transparent)`,
          filter: "blur(2px)",
        }}
      />

      <div
        className="absolute right-[34%] top-[-10%] h-[80%] w-px rotate-[28deg]"
        style={{
          background: `linear-gradient(to bottom, transparent, ${accent}18, transparent)`,
          filter: "blur(3px)",
        }}
      />

      {/* Floating light particles */}
      {Array.from({ length: 16 }, (_, particleIndex) => {
        const x = (particleIndex * 37 + 13) % 100;
        const y = (particleIndex * 61 + 17) % 75;
        const size = particleIndex % 4 === 0 ? 3 : 2;

        return (
          <motion.span
            key={particleIndex}
            className="absolute rounded-full"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: size,
              height: size,
              backgroundColor: accent,
              boxShadow: `0 0 9px 2px ${accent}70`,
            }}
            animate={
              reduceMotion
                ? undefined
                : {
                    y: [0, -12, 0],
                    opacity: [0.2, 0.9, 0.2],
                    scale: [0.8, 1.5, 0.8],
                  }
            }
            transition={{
              duration: 3 + (particleIndex % 5),
              delay: particleIndex * 0.23,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        );
      })}

      {/* Fade atmosphere into the event information */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, transparent 15%, rgba(10,18,32,0.12) 38%, rgba(10,18,32,0.88) 76%, #0A1220 100%)",
        }}
      />

      {/* Subtle cinematic frame */}
      <div
        className="absolute inset-x-0 bottom-0 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, ${accent}45, transparent)`,
        }}
      />
    </div>
  );
}

/* -------------------------------------------------------
   Interactive event card
------------------------------------------------------- */

function EventTile({
  event,
  index,
  featured = false,
  past = false,
}: {
  event: EventItem;
  index: number;
  featured?: boolean;
  past?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const accent = getAccent(event.category);

  const rotateXValue = useMotionValue(0);
  const rotateYValue = useMotionValue(0);

  const rotateX = useSpring(rotateXValue, {
    stiffness: 180,
    damping: 22,
  });

  const rotateY = useSpring(rotateYValue, {
    stiffness: 180,
    damping: 22,
  });

  const cardRef = useRef<HTMLAnchorElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") return;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const pointerX = (x / rect.width) * 100;
    const pointerY = (y / rect.height) * 100;

    rotateXValue.set((0.5 - y / rect.height) * 8);
    rotateYValue.set((x / rect.width - 0.5) * 8);

    if (cardRef.current) {
      cardRef.current.style.backgroundImage =
        `radial-gradient(circle at ${pointerX}% ${pointerY}%, ${accent}16, transparent 42%)`;
    }

    if (glowRef.current) {
      glowRef.current.style.left = `${pointerX}%`;
      glowRef.current.style.top = `${pointerY}%`;
    }
  };

  const resetPointer = () => {
    rotateXValue.set(0);
    rotateYValue.set(0);

    if (cardRef.current) {
      cardRef.current.style.backgroundImage = "";
    }
  };

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 35 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={
        reduceMotion
          ? undefined
          : {
              y: -7,
              scale: 1.012,
            }
      }
      whileTap={reduceMotion ? undefined : { scale: 0.99 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.65,
        delay: index * 0.07,
        ease: [0.22, 1, 0.36, 1],
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      style={
        {
          "--event-accent": accent,
          rotateX: reduceMotion ? 0 : rotateX,
          rotateY: reduceMotion ? 0 : rotateY,
          transformPerspective: 1000,
        } as CSSProperties
      }
      className={`group relative min-w-0 ${
        featured ? "md:col-span-2 md:row-span-2" : ""
      }`}
    >
      <Link
        ref={cardRef}
        href={`/events/${event.slug}`}
        className="relative flex h-full min-h-[270px] flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0A1220]/95 p-5 outline-none transition-[border-color,background-color,box-shadow] duration-500 hover:border-[var(--event-accent)]/60 hover:bg-[#0D1929] focus-visible:ring-2 focus-visible:ring-[var(--event-accent)] sm:min-h-[300px] sm:p-7"
        aria-label={`Explore ${event.title}`}
      >
        {/* Cinematic featured atmosphere */}
        {featured && (
          <FeaturedEventAtmosphere
            accent={accent}
            reduceMotion={reduceMotion}
          />
        )}

        {/* Cursor-following glow */}
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute z-[1] h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
          style={{
            left: "50%",
            top: "50%",
            backgroundColor: `${accent}30`,
          }}
        />

        {/* Ambient colour */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 z-[1] h-64 w-64 rounded-full blur-[75px]"
          style={{ backgroundColor: accent }}
          initial={{ opacity: 0.07, scale: 0.85 }}
          whileHover={{
            opacity: 0.24,
            scale: 1.3,
          }}
          transition={{ duration: 0.6 }}
        />

        {/* Animated top accent */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-px"
          style={{
            background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
            transformOrigin: "center",
          }}
          initial={{ opacity: 0.35, scaleX: 0.45 }}
          whileHover={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.5 }}
        />

        {/* Decorative orbit */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute right-7 top-16 z-[2] h-16 w-16 rounded-full border opacity-20 transition-opacity duration-300 group-hover:opacity-60"
          style={{ borderColor: accent }}
          animate={reduceMotion ? undefined : { rotate: 360 }}
          transition={{
            duration: 24,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <motion.span
            className="absolute -left-1 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full"
            style={{ backgroundColor: accent }}
            animate={reduceMotion ? undefined : { scale: [1, 1.5, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </motion.div>

        <div className="relative z-10 flex items-start justify-between gap-3">
          <span
            className="rounded-full border px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.18em]"
            style={{
              color: accent,
              borderColor: `${accent}45`,
              backgroundColor: `${accent}0D`,
            }}
          >
            {event.category || "Campus event"}
          </span>

          <span className="font-mono text-[10px] text-white/30">
            {past
              ? "ARCHIVE"
              : `EVENT / ${String(index + 1).padStart(2, "0")}`}
          </span>
        </div>

        <div className="relative z-10 mt-auto pt-14">
          <p className="mb-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.17em] text-white/40">
            <motion.span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: accent }}
              animate={
                reduceMotion
                  ? undefined
                  : { opacity: [0.5, 1, 0.5], scale: [0.85, 1.2, 0.85] }
              }
              transition={{ duration: 2, repeat: Infinity }}
            />
            {formatDate(event.event_date)}
            {!past && ` · ${formatTime(event.event_time)}`}
          </p>

          <h3
            className={`max-w-2xl font-display font-medium leading-[1.05] tracking-tight text-white transition-colors duration-300 group-hover:text-[var(--event-accent)] ${
              featured
                ? "text-4xl sm:text-6xl"
                : "text-2xl sm:text-3xl"
            }`}
          >
            {event.title}
          </h3>

          <p className="mt-3 line-clamp-2 max-w-xl text-sm leading-6 text-white/45">
            {event.description}
          </p>

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
            <span className="text-xs text-white/40">
              {event.location || "Location to be announced"}
            </span>

            <motion.span
              className="flex shrink-0 items-center gap-2 text-xs font-semibold"
              style={{ color: accent }}
              whileHover={{ x: 4 }}
            >
              Explore event
              <motion.span
                aria-hidden="true"
                className="text-base"
                animate={
                  reduceMotion
                    ? undefined
                    : { x: [0, 3, 0], y: [0, -3, 0] }
                }
                transition={{ duration: 1.8, repeat: Infinity }}
              >
                ↗
              </motion.span>
            </motion.span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

/* -------------------------------------------------------
   Events experience
------------------------------------------------------- */

export default function EventsExperience({
  upcomingEvents,
  pastEvents,
}: Props) {
  const reduceMotion = useReducedMotion();

  const heroRef = useRef<HTMLElement>(null);
  const ctaAnchorRef = useRef<HTMLAnchorElement>(null);
  const ctaRef = useRef<HTMLSpanElement>(null);

  const lastTrail = useRef({ x: 0, y: 0 });
  const sparkId = useRef(0);

  const [sparks, setSparks] = useState<Spark[]>([]);

  // Smooth cursor-following ambient light.
  const pointerX = useMotionValue(-500);
  const pointerY = useMotionValue(-500);

  const smoothPointerX = useSpring(pointerX, {
    stiffness: 45,
    damping: 20,
  });

  const smoothPointerY = useSpring(pointerY, {
    stiffness: 45,
    damping: 20,
  });

  const addSparks = (
    x: number,
    y: number,
    count: number,
    burst: boolean
  ) => {
    if (reduceMotion) return;

    const created: Spark[] = Array.from({ length: count }, () => {
      sparkId.current += 1;

      const angle = burst
        ? (Math.PI * 2 * sparkId.current) / count + Math.random() * 0.6
        : -Math.PI / 2 + (Math.random() - 0.5) * 1.2;

      const distance = burst
        ? 45 + Math.random() * 75
        : 14 + Math.random() * 24;

      return {
        id: sparkId.current,
        x,
        y,
        dx: Math.cos(angle) * distance,
        dy: Math.sin(angle) * distance,
        spin: (Math.random() - 0.5) * 260,
        size: burst
          ? 12 + Math.random() * 12
          : 9 + Math.random() * 6,
        symbol:
          sparkSymbols[Math.floor(Math.random() * sparkSymbols.length)],
        color:
          sparkColors[Math.floor(Math.random() * sparkColors.length)],
      };
    });

    const ids = new Set(created.map((spark) => spark.id));

    setSparks((previous) => [...previous, ...created].slice(-45));

    window.setTimeout(() => {
      setSparks((previous) =>
        previous.filter((spark) => !ids.has(spark.id))
      );
    }, burst ? 1000 : 1150);
  };

  const handleBackgroundPointer = (
    event: PointerEvent<HTMLElement>
  ) => {
    if (reduceMotion || event.pointerType !== "mouse") return;

    pointerX.set(event.clientX - 210);
    pointerY.set(event.clientY - 210);
  };

  const handleHeroPointerMove = (
    event: PointerEvent<HTMLElement>
  ) => {
    if (reduceMotion || event.pointerType !== "mouse") return;

    const root = heroRef.current;
    if (!root) return;

    const rect = root.getBoundingClientRect();

    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;

    root.style.setProperty("--hero-px", nx.toFixed(3));
    root.style.setProperty("--hero-py", ny.toFixed(3));

    // Magnetic scroll button.
    const anchor = ctaAnchorRef.current;
    const cta = ctaRef.current;

    if (anchor && cta) {
      const box = anchor.getBoundingClientRect();
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      const distance = Math.hypot(dx, dy);

      if (distance < 150) {
        const pull = (1 - distance / 150) * 0.3;
        cta.style.translate = `${dx * pull}px ${dy * pull}px`;
      } else {
        cta.style.translate = "0px 0px";
      }
    }

    // Small sparkle trail as the cursor moves.
    const moved = Math.hypot(
      event.clientX - lastTrail.current.x,
      event.clientY - lastTrail.current.y
    );

    if (moved > 42) {
      lastTrail.current = {
        x: event.clientX,
        y: event.clientY,
      };

      addSparks(
        event.clientX - rect.left,
        event.clientY - rect.top,
        1,
        false
      );
    }
  };

  const resetHeroPointer = () => {
    const root = heroRef.current;

    if (root) {
      root.style.setProperty("--hero-px", "0");
      root.style.setProperty("--hero-py", "0");
    }

    if (ctaRef.current) {
      ctaRef.current.style.translate = "0px 0px";
    }
  };

  const handleHeroClick = (event: MouseEvent<HTMLElement>) => {
    if (reduceMotion) return;

    if ((event.target as HTMLElement).closest("a, button")) {
      return;
    }

    const root = heroRef.current;
    if (!root) return;

    const rect = root.getBoundingClientRect();

    addSparks(
      event.clientX - rect.left,
      event.clientY - rect.top,
      10,
      true
    );
  };

  return (
    <main
      onPointerMove={handleBackgroundPointer}
      className="relative isolate min-h-screen overflow-hidden bg-[#050811] pb-28 pt-28 text-white sm:pt-32"
    >
      {/* Living cosmic background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <Starfield reduceMotion={reduceMotion} />

        <motion.div
          className="absolute -left-40 top-20 h-[500px] w-[500px] rounded-full bg-[#80D8FF]/[0.08] blur-[150px]"
          animate={
            reduceMotion
              ? undefined
              : {
                  x: [0, 90, 20, 0],
                  y: [0, 70, 120, 0],
                  scale: [1, 1.2, 0.9, 1],
                }
          }
          transition={{
            duration: 24,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <motion.div
          className="absolute -right-40 top-[650px] h-[500px] w-[500px] rounded-full bg-[#C5A3FF]/[0.07] blur-[150px]"
          animate={
            reduceMotion
              ? undefined
              : {
                  x: [0, -90, -30, 0],
                  y: [0, 100, -40, 0],
                  scale: [0.9, 1.2, 1, 0.9],
                }
          }
          transition={{
            duration: 28,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <motion.div
          className="absolute left-1/2 top-[1200px] h-[450px] w-[450px] -translate-x-1/2 rounded-full bg-[#FF8EAA]/[0.045] blur-[150px]"
          animate={
            reduceMotion
              ? undefined
              : {
                  x: ["-50%", "calc(-50% + 90px)", "-50%"],
                  y: [0, -80, 30, 0],
                  scale: [1, 1.25, 0.9, 1],
                }
          }
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      {/* Cursor-reactive background glow */}
      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[1] h-[420px] w-[420px] rounded-full bg-[#80D8FF]/[0.045] blur-[100px]"
          style={{
            x: smoothPointerX,
            y: smoothPointerY,
          }}
        />
      )}

      <div className="relative z-10 mx-auto max-w-[1450px] px-5 sm:px-8 lg:px-12">
        {/* Hero */}
        <section
          ref={heroRef}
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={resetHeroPointer}
          onClick={handleHeroClick}
          className="event-hero relative flex min-h-[490px] flex-col justify-center border-b border-white/10 pb-16 sm:min-h-[570px]"
        >
          {/* Subtle parallax atmosphere */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#80D8FF]/[0.055] blur-[100px] event-parallax"
            style={{ "--depth": -10 } as CSSProperties}
          />

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <p className="mb-8 flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] text-[#80D8FF]">
              <span className="h-px w-8 bg-[#80D8FF]" />
              IET / Campus life / Events
            </p>

            <h1
              aria-label="Where campus comes alive."
              className="max-w-5xl font-display text-[clamp(3.8rem,9vw,8.5rem)] font-medium leading-[0.88] tracking-[-0.075em]"
            >
              <span
                className="event-parallax block"
                style={{ "--depth": -5 } as CSSProperties}
              >
                <InteractiveLetters text="Where campus" />
              </span>

              <span
                className="event-parallax block"
                style={{ "--depth": 5 } as CSSProperties}
              >
                <AliveLetters />
              </span>
            </h1>

            <div className="mt-10 flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
              <p className="max-w-md text-sm leading-7 text-white/45 sm:text-base">
                Ideas become experiences. People become communities.
                Discover what's happening across IET.
              </p>

              <div className="flex gap-8">
                <div className="group/stat">
                  <p className="font-display text-4xl text-[#80D8FF] transition-transform duration-300 group-hover/stat:-translate-y-1">
                    {String(upcomingEvents.length).padStart(2, "0")}
                  </p>
                  <p className="mt-1 text-[9px] uppercase tracking-[0.2em] text-white/35">
                    Upcoming
                  </p>
                </div>

                <div className="h-12 w-px bg-white/10" />

                <div className="group/stat">
                  <p className="font-display text-4xl text-[#C5A3FF] transition-transform duration-300 group-hover/stat:-translate-y-1">
                    {String(pastEvents.length).padStart(2, "0")}
                  </p>
                  <p className="mt-1 text-[9px] uppercase tracking-[0.2em] text-white/35">
                    Completed
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.a
            ref={ctaAnchorRef}
            href="#upcoming"
            whileHover={reduceMotion ? undefined : { y: 5 }}
            className="absolute bottom-5 right-0 hidden items-center gap-3 text-[9px] uppercase tracking-[0.2em] text-white/35 transition-colors hover:text-[#80D8FF] sm:flex"
          >
            <span
              ref={ctaRef}
              className="magnetic-label inline-flex items-center gap-3"
            >
              Scroll to discover
              <span className="text-lg">↓</span>
            </span>
          </motion.a>

          {/* Cursor sparkle trails and click bursts */}
          {sparks.map((spark) => (
            <span
              key={spark.id}
              aria-hidden="true"
              className="event-spark"
              style={
                {
                  left: spark.x,
                  top: spark.y,
                  color: spark.color,
                  fontSize: spark.size,
                  "--spark-x": `${spark.dx}px`,
                  "--spark-y": `${spark.dy}px`,
                  "--spark-spin": `${spark.spin}deg`,
                } as CSSProperties
              }
            >
              {spark.symbol}
            </span>
          ))}
        </section>

        {/* Upcoming */}
        <section id="upcoming" className="scroll-mt-24 pt-16 sm:pt-20">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
            className="mb-8 flex flex-wrap items-end justify-between gap-4"
          >
            <div>
              <p className="mb-3 text-[10px] uppercase tracking-[0.25em] text-[#80D8FF]">
                01 / What's happening
              </p>
              <h2 className="font-display text-4xl tracking-tight sm:text-6xl">
                Coming up<span className="text-[#80D8FF]">.</span>
              </h2>
            </div>

            <p className="text-xs text-white/35">
              {upcomingEvents.length} events to explore
            </p>
          </motion.div>

          {upcomingEvents.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] px-6 py-16 text-center">
              <p className="font-display text-2xl text-white/75">
                Something exciting is on its way.
              </p>
              <p className="mt-3 text-sm text-white/40">
                No upcoming events have been published yet. Check back soon.
              </p>
            </div>
          ) : (
            <div className="grid auto-rows-fr grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {upcomingEvents.map((event, index) => (
                <EventTile
                  key={event.slug}
                  event={event}
                  index={index}
                  featured={index === 0}
                />
              ))}
            </div>
          )}
        </section>

        {/* Past events */}
        <section id="past" className="scroll-mt-24 pt-24 sm:pt-32">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
            className="mb-8 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-8"
          >
            <div>
              <p className="mb-3 text-[10px] uppercase tracking-[0.25em] text-[#C5A3FF]">
                02 / Looking back
              </p>
              <h2 className="font-display text-4xl tracking-tight sm:text-6xl">
                From the archives<span className="text-[#C5A3FF]">.</span>
              </h2>
            </div>

            <p className="text-xs text-white/35">
              {pastEvents.length} completed events
            </p>
          </motion.div>

          {pastEvents.length === 0 ? (
            <p className="rounded-2xl border border-white/10 bg-white/[0.02] px-6 py-12 text-center text-sm text-white/40">
              Past event highlights will appear here.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {pastEvents.map((event, index) => (
                <EventTile
                  key={event.slug}
                  event={event}
                  index={index}
                  past
                />
              ))}
            </div>
          )}
        </section>

        {/* Closing detail */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65 }}
          className="mt-24 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center"
        >
          <p className="text-xs text-white/35">
            Every event is another story in the making.
          </p>
          <p className="font-mono text-[10px] tracking-[0.2em] text-[#80D8FF]/60">
            IET · CAMPUS EXPERIENCES
          </p>
        </motion.div>
      </div>

      <style jsx global>{`
        .event-parallax {
          translate:
            calc(var(--hero-px, 0) * var(--depth, 0) * 1px)
            calc(var(--hero-py, 0) * var(--depth, 0) * 1px);
          transition: translate 450ms cubic-bezier(0.2, 0.8, 0.2, 1);
        }

        /* Stars animate using CSS instead of individual Motion animations. */
        .event-star {
          animation: event-star-drift var(--star-duration) var(--star-delay)
            ease-in-out infinite;
          will-change: transform, opacity;
        }

        .event-star-static {
          opacity: 0.65;
          animation: none;
          will-change: auto;
        }

        @keyframes event-star-drift {
          0% {
            opacity: 0.18;
            transform: translate3d(0, 0, 0) scale(0.8);
          }
          25% {
            opacity: 0.9;
            transform: translate3d(
                var(--star-distance),
                calc(var(--star-distance) * -1),
                0
              )
              scale(1.4);
          }
          50% {
            opacity: 0.35;
            transform: translate3d(
                calc(var(--star-distance) * -0.5),
                calc(var(--star-distance) * 0.6),
                0
              )
              scale(0.9);
          }
          75% {
            opacity: 1;
            transform: translate3d(
                calc(var(--star-distance) * -0.2),
                calc(var(--star-distance) * -0.3),
                0
              )
              scale(1.2);
          }
          100% {
            opacity: 0.18;
            transform: translate3d(0, 0, 0) scale(0.8);
          }
        }

        .event-hero-letter {
          display: inline-block;
          padding: 0 0.035em 0.12em;
          margin: 0 -0.035em -0.12em;
          transform-origin: center bottom;
          transition:
            transform 450ms cubic-bezier(0.34, 1.56, 0.64, 1),
            color 250ms ease,
            filter 250ms ease;
          animation: event-letter-in 850ms
            cubic-bezier(0.2, 0.8, 0.2, 1) both;
        }

        .event-hero-letter:hover {
          transform: translateY(-0.1em) rotate(-5deg) scale(1.06);
          color: #80d8ff;
          filter: drop-shadow(0 0 14px rgba(128, 216, 255, 0.3));
        }

        @keyframes event-letter-in {
          from {
            opacity: 0;
            transform: translateY(0.35em) rotate(5deg);
            filter: blur(7px);
          }
          to {
            opacity: 1;
            transform: translateY(0) rotate(0);
            filter: blur(0);
          }
        }

        /* "comes alive." — animated gradient on every character. */
        .event-alive-title {
          display: inline-block;
          white-space: nowrap;
        }

        .event-alive-letter {
          display: inline-block;
          position: relative;
          padding: 0 0.015em 0.12em;
          margin: 0 -0.015em -0.12em;
          color: #80d8ff;
          background: linear-gradient(
            115deg,
            #80d8ff 0%,
            #c5a3ff 38%,
            #ff8eaa 70%,
            #80d8ff 100%
          );
          background-size: 250% 100%;
          background-position: 0% 50%;
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          transform-origin: center bottom;
          animation:
            event-alive-in 750ms
              cubic-bezier(0.2, 0.8, 0.2, 1) both,
            event-alive-shimmer 7s ease-in-out infinite;
          animation-delay:
            calc(var(--letter-index) * 55ms),
            0ms;
          transition:
            transform 350ms cubic-bezier(0.34, 1.56, 0.64, 1),
            filter 300ms ease;
          will-change: transform;
        }

        .event-alive-letter:hover {
          transform: translateY(-0.14em) rotate(-6deg) scale(1.13);
          filter: drop-shadow(0 0 13px rgba(128, 216, 255, 0.65));
        }

        .event-alive-title:hover .event-alive-letter {
          animation:
            event-alive-in 750ms
              cubic-bezier(0.2, 0.8, 0.2, 1) both,
            event-alive-wave 650ms
              cubic-bezier(0.2, 0.8, 0.2, 1) both,
            event-alive-shimmer 7s ease-in-out infinite;
          animation-delay:
            calc(var(--letter-index) * 55ms),
            calc(var(--letter-index) * 35ms),
            0ms;
        }

        @keyframes event-alive-in {
          from {
            opacity: 0;
            transform: translateY(0.3em) rotate(6deg);
          }
          to {
            opacity: 1;
            transform: translateY(0) rotate(0);
          }
        }

        @keyframes event-alive-wave {
          0% {
            transform: translateY(0) rotate(0);
          }
          40% {
            transform: translateY(-0.15em) rotate(-7deg);
          }
          70% {
            transform: translateY(0.025em) rotate(3deg);
          }
          100% {
            transform: translateY(0) rotate(0);
          }
        }

        @keyframes event-alive-shimmer {
          0%,
          100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        .magnetic-label {
          transition: translate 250ms cubic-bezier(0.2, 0.8, 0.2, 1);
        }

        .event-spark {
          position: absolute;
          z-index: 20;
          pointer-events: none;
          line-height: 1;
          text-shadow: 0 0 14px currentColor;
          animation: event-spark-burst 950ms
            cubic-bezier(0.15, 0.8, 0.3, 1) forwards;
        }

        @keyframes event-spark-burst {
          0% {
            opacity: 0;
            transform: translate(-50%, -50%) translate(0, 0)
              scale(0.3) rotate(0deg);
          }
          15% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%)
              translate(var(--spark-x), var(--spark-y))
              scale(0.2) rotate(var(--spark-spin));
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .event-hero-letter,
          .event-alive-letter {
            animation: none !important;
            transition: none !important;
          }

          .event-parallax {
            translate: none !important;
          }

          .event-spark {
            display: none !important;
          }

          .event-star {
            animation: none !important;
          }
        }
      `}</style>
    </main>
  );
}
