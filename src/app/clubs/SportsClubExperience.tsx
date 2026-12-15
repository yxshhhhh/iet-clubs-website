"use client";

import Link from "next/link";
import { Anton } from "next/font/google";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { ClubExperienceProps } from "@/lib/clubs";

const anton = Anton({ subsets: ["latin"], weight: "400", display: "swap" });

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const css = `
main.sx-root{--background:#0a0c10;--foreground:#f1f4f7;--muted:#9aa5ae;--stone:#252c34;--surface:#10141b;background:#0a0c10;color:#f1f4f7}
.sx-root a:focus-visible,.sx-root button:focus-visible{outline:3px solid #fff;outline-offset:3px}
.sx-skew{transform:skewX(-8deg)}.sx-unskew{transform:skewX(8deg)}
.sx-title{display:inline-block;transform:perspective(900px) skewX(-6deg) rotateY(calc(var(--px,0)*7deg)) rotateX(calc(var(--py,0)*-5deg));text-shadow:5px 5px 0 var(--sx-accent),10px 10px 0 rgba(0,0,0,.55);transition:transform .15s ease-out}
.sx-btn{transition:transform .15s,box-shadow .15s;box-shadow:0 5px 0 rgba(0,0,0,.55),0 0 28px color-mix(in srgb,var(--sx-accent) 45%,transparent)}
.sx-btn:hover{transform:translateY(-3px) scale(1.03)}.sx-btn:active{transform:translateY(4px);box-shadow:0 1px 0 rgba(0,0,0,.55)}
.sx-card{transition:transform .25s,border-color .25s,box-shadow .25s}
.sx-card:hover{transform:translateY(-8px);border-color:var(--sx-accent);box-shadow:0 20px 44px -14px color-mix(in srgb,var(--sx-accent) 70%,transparent)}
.sx-pop{opacity:0;transform:translateY(30px) scale(.95);transition:opacity .5s,transform .7s cubic-bezier(.34,1.56,.64,1)}
.sx-pop[data-in="true"]{opacity:1;transform:none}
.sx-live{display:inline-block;width:.6rem;height:.6rem;border-radius:9999px;background:#ff3b30;animation:sx-ping 1.4s infinite}
@keyframes sx-ping{0%{box-shadow:0 0 0 0 rgba(255,59,48,.7)}100%{box-shadow:0 0 0 10px transparent}}
.sx-fade{animation:sx-fade .25s}@keyframes sx-fade{from{opacity:0}}
.sx-zoom{display:inline-block;animation:sx-zoom .45s cubic-bezier(.34,1.56,.64,1)}@keyframes sx-zoom{from{opacity:0;transform:scale(.6) rotate(-6deg)}}
.sx-bd{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;background:radial-gradient(ellipse at 20% 0%,color-mix(in srgb,var(--sx-accent) 26%,#0a0c10),#0a0c10 65%)}
.sx-bd::after{content:"";position:absolute;inset:0;background:radial-gradient(rgba(255,255,255,.09) 1px,transparent 1.6px) 0 0/18px 18px}
.sx-row{position:absolute;left:0;display:flex;width:max-content;white-space:nowrap;font-size:19vh;line-height:1;color:transparent;-webkit-text-stroke:2px color-mix(in srgb,var(--sx-accent) 30%,transparent);animation:sx-slide linear infinite}
@keyframes sx-slide{to{transform:translateX(-50%)}}
.sx-slab{position:absolute;left:-20%;width:140%;height:24vh;top:34%;background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--sx-accent) 24%,transparent),transparent);transform:skewY(-9deg);animation:sx-sway 12s ease-in-out infinite alternate}
@keyframes sx-sway{from{translate:-6% 0}to{translate:6% 0}}
.sx-shape{position:absolute;bottom:0;width:var(--s);height:var(--s);border:3px solid color-mix(in srgb,var(--sx-accent) 65%,transparent);animation:sx-drift var(--d) linear infinite}
@keyframes sx-drift{from{transform:translateY(20vh) rotate(0)}to{transform:translateY(-120vh) rotate(360deg)}}
.sx-spot{position:absolute;inset:0;background:radial-gradient(380px circle at var(--cx,50%) var(--cy,30%),color-mix(in srgb,var(--sx-accent) 25%,transparent),transparent 70%)}
.sx-net{background:repeating-linear-gradient(45deg,rgba(255,255,255,.14) 0 1px,transparent 1px 11px),repeating-linear-gradient(-45deg,rgba(255,255,255,.14) 0 1px,transparent 1px 11px)}
.sx-target{animation:sx-hit 1.6s infinite}.sx-target:disabled{animation:none;opacity:.35}
@keyframes sx-hit{0%{box-shadow:0 0 0 0 var(--sx-accent)}100%{box-shadow:0 0 0 16px transparent}}
.sx-flipwrap{perspective:1200px}
.sx-flip{position:relative;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.3,1.3,.5,1)}
.sx-flipwrap:hover .sx-flip[data-flip="false"]{transform:rotateY(14deg)}
.sx-flip[data-flip="true"]{transform:rotateY(180deg)}
.sx-face{position:absolute;inset:0;overflow:hidden;border-radius:1rem;-webkit-backface-visibility:hidden;backface-visibility:hidden}
.sx-back{transform:rotateY(180deg)}
.sx-ring{position:relative;height:340px;perspective:1400px}
.sx-ringin{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .9s cubic-bezier(.3,1.1,.4,1)}
.sx-pcard{position:absolute;left:50%;top:0;width:260px;height:320px;margin-left:-130px;overflow:hidden;border-radius:1rem;border:3px solid #fff;-webkit-backface-visibility:hidden;backface-visibility:hidden}
@media (prefers-reduced-motion:reduce){.sx-row,.sx-slab,.sx-shape,.sx-target,.sx-live,.sx-zoom{animation:none}.sx-pop{opacity:1;transform:none;transition:none}.sx-title{transform:skewX(-6deg)}}
`;

function getPhotoUrl(path: string | null) {
  if (!path) return null;

  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!baseUrl) return null;

  return `${baseUrl.replace(/\/$/, "")}/storage/v1/object/public/gallery/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

function Reveal({
  children,
  delay = 0,
  className = "h-full",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reducedMotion() || typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-in={seen}
      className={`sx-pop ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

type Photo = { id: string | number; url: string; caption?: string | null };

function Counter({ value, accent }: { value: number; accent: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reducedMotion() || value === 0) { setN(value); return; }
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / 1000);
        setN(Math.round(value * (1 - (1 - p) ** 3)));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return (
    <span ref={ref} className={`${anton.className} text-5xl sm:text-6xl`} style={{ color: accent, textShadow: `0 0 24px ${accent}88` }}>
      {String(n).padStart(2, "0")}
    </span>
  );
}

function Heading({ title, icon, accent }: { title: string; icon: string; accent: string }) {
  return (
    <Reveal className="">
      <div className="flex items-center gap-4">
        <span aria-hidden="true" className="grid h-14 w-14 shrink-0 -rotate-6 place-items-center rounded-xl text-3xl" style={{ background: accent, boxShadow: `4px 4px 0 #fff` }}>{icon}</span>
        <h2 className={`${anton.className} sx-skew text-5xl uppercase leading-none sm:text-7xl`}>{title}</h2>
      </div>
      <div className="sx-skew mt-4 h-2 w-40" style={{ background: accent }} />
    </Reveal>
  );
}

function Backdrop() {
  const rows = ["Play hard", "Train smart", "Win together", "Never quit", "Game on"];
  return (
    <div aria-hidden="true" className="sx-bd">
      {rows.map((t, i) => (
        <div key={t} className={`${anton.className} sx-row uppercase`} style={{ top: `${i * 21 - 3}%`, animationDirection: i % 2 ? "reverse" : "normal", animationDuration: `${55 + i * 9}s` }}>
          {[0, 1].map((k) => <span key={k}>{`${t} • `.repeat(5)}</span>)}
        </div>
      ))}
      <div className="sx-slab" />
      <div className="sx-slab" style={{ top: "68%", animationDelay: "-6s" }} />
      {Array.from({ length: 12 }, (_, i) => (
        <span key={i} className="sx-shape" style={{ left: `${(i * 8.7) % 100}%`, borderRadius: i % 3 === 0 ? "50%" : i % 3 === 1 ? "4px" : "0", "--s": `${18 + (i % 4) * 14}px`, "--d": `${16 + (i % 5) * 5}s`, animationDelay: `${-i * 2.3}s` } as CSSProperties} />
      ))}
      <div className="sx-spot" />
    </div>
  );
}

function BallChaser() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    let x = window.innerWidth / 2, y = window.innerHeight / 2, tx = x, ty = y, rot = 0, raf = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX; ty = e.clientY; el.style.opacity = "1";
    };
    const tick = () => {
      const dx = tx - x;
      x += dx * 0.07; y += (ty - y) * 0.07; rot += dx * 0.06;
      el.style.transform = `translate(${x - 18}px,${y - 18}px) rotate(${rot}deg)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);
  return <span ref={ref} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-30 text-4xl opacity-0 drop-shadow-[0_8px_8px_rgba(0,0,0,.6)]">⚽</span>;
}

function PenaltyGame({ accent, slug }: { accent: string; slug: string }) {
  const [results, setResults] = useState<boolean[]>([]);
  const [shot, setShot] = useState<{ aim: number; keeper: number } | null>(null);
  const [fly, setFly] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  const pos = (z: number) => ({ x: [20, 50, 80][z % 3], y: [20, 42][Math.floor(z / 3)] });
  const busy = shot !== null;
  const done = results.length >= 5;
  const goals = results.filter(Boolean).length;
  const names = ["top left", "top middle", "top right", "bottom left", "bottom middle", "bottom right"];

  const shoot = (aim: number) => {
    if (busy || done) return;
    const keeper = Math.random() < 0.4 ? (aim % 3) + 3 * Math.floor(Math.random() * 2) : Math.floor(Math.random() * 6);
    const goal = keeper !== aim;
    setShot({ aim, keeper });
    later(() => setFly(true), 40);
    later(() => { setResults((r) => [...r, goal]); setBanner(goal ? "GOAL!" : "SAVED!"); }, 700);
    later(() => { setShot(null); setFly(false); setBanner(null); }, 1700);
  };

  const ball = shot && fly ? pos(shot.aim) : { x: 50, y: 82 };
  const keeper = shot && fly ? pos(shot.keeper) : { x: 50, y: 38 };

  return (
    <div className="rounded-3xl border-2 bg-[#10141b] p-4" style={{ borderColor: accent, boxShadow: `0 0 44px ${accent}55` }}>
      <div className="mb-3 flex items-center justify-between">
        <span className={`${anton.className} text-3xl uppercase`}>Penalty challenge</span>
        <span className="flex gap-1.5" aria-label={`${goals} goals from ${results.length} shots`}>
          {Array.from({ length: 5 }, (_, i) => (
            <span key={i} className="h-3.5 w-3.5 rounded-full border-2 border-white/50" style={{ background: results[i] === undefined ? "transparent" : results[i] ? "#3ddc84" : "#ff3b30" }} />
          ))}
        </span>
      </div>

      <div className="relative aspect-[4/3] overflow-hidden rounded-xl" style={{ background: "linear-gradient(180deg,#0b1d2a 0 58%,#14532d 58%)" }}>
        <div className="sx-net absolute left-[6%] right-[6%] top-[6%] h-[52%] border-4 border-b-0 border-white" />
        <span className="absolute left-1/2 top-[82%] h-2 w-2 -translate-x-1/2 rounded-full bg-white/60" aria-hidden="true" />

        <span aria-hidden="true" className="absolute text-5xl" style={{ left: `${keeper.x}%`, top: `${keeper.y}%`, transform: `translate(-50%,-50%) rotate(${shot && fly ? (shot.keeper % 3 - 1) * 40 : 0}deg)`, transition: "all .35s cubic-bezier(.3,1.4,.5,1)" }}>🧤</span>

        {names.map((n, z) => (
          <button key={z} type="button" disabled={busy || done} onClick={() => shoot(z)} aria-label={`Shoot ${n}`} className="sx-target absolute z-10 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-white/80 bg-white/10 hover:bg-white/30" style={{ left: `${pos(z).x}%`, top: `${pos(z).y}%` }} />
        ))}

        <span aria-hidden="true" className="pointer-events-none absolute z-20 text-4xl" style={{ left: `${ball.x}%`, top: `${ball.y}%`, transform: `translate(-50%,-50%) scale(${fly ? 0.55 : 1}) rotate(${fly ? 720 : 0}deg)`, transition: fly ? "left .6s ease-out, top .6s cubic-bezier(.2,.8,.3,1), transform .6s" : "none" }}>⚽</span>

        {banner && (
          <div className="pointer-events-none absolute inset-0 z-30 grid place-items-center">
            <span key={results.length} className={`${anton.className} sx-zoom text-6xl`} style={{ color: banner === "GOAL!" ? "#3ddc84" : "#ff3b30", textShadow: "0 4px 0 #000" }}>{banner}</span>
          </div>
        )}

        {done && !shot && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-3 bg-black/80 text-center">
            <p className={`${anton.className} text-4xl uppercase`}>{goals} / 5 · {goals >= 3 ? "Squad material" : "Good try"}</p>
            <div className="flex gap-3">
              <Link href={`/join/apply?club=${slug}`} className="sx-btn rounded-full px-5 py-2 text-sm font-bold text-white" style={{ backgroundColor: accent }}>Apply to join →</Link>
              <button type="button" onClick={() => setResults([])} className="rounded-full border border-white/40 px-5 py-2 text-sm">Play again</button>
            </div>
          </div>
        )}
      </div>
      <p className="mt-3 text-center text-sm text-white/60" aria-live="polite">{done ? "Final whistle" : "Tap a target to shoot. 5 shots."}</p>
    </div>
  );
}

function PersonCard({ role, name, designation, bio, photoUrl, accent }: { role: string; name: string | null; designation: string | null; bio: string | null; photoUrl: string | null; accent: string }) {
  const [flip, setFlip] = useState(false);
  return (
    <button type="button" onClick={() => setFlip((f) => !f)} aria-pressed={flip} aria-label={`${role}${name ? `: ${name}` : ""}. Flip card`} className="sx-flipwrap block h-[30rem] w-full text-left">
      <span className="sx-flip block h-full w-full" data-flip={flip}>
        <span className="sx-face flex flex-col border-2 bg-[#10141b]" style={{ borderColor: accent }}>
          <span className="relative block flex-1 overflow-hidden" style={{ background: `linear-gradient(135deg,#10141b,${accent})` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {photoUrl ? <img src={photoUrl} alt={name || role} className="h-full w-full object-cover object-top" /> : <span className={`${anton.className} grid h-full place-items-center text-[10rem] text-white/80`}>{(name || role).charAt(0).toUpperCase()}</span>}
            <span className="sx-skew absolute left-0 top-5 px-5 py-1.5 text-sm font-bold text-white" style={{ background: accent }}>{role}</span>
          </span>
          <span className="block p-5">
            {name && <span className={`${anton.className} block text-4xl uppercase leading-none`}>{name}</span>}
            <span className="mt-2 block text-xs text-white/50">Tap to flip ↻</span>
          </span>
        </span>
        <span className="sx-face sx-back flex flex-col gap-3 overflow-y-auto p-6" style={{ background: `linear-gradient(160deg,${accent},#10141b 70%)` }}>
          <span className={`${anton.className} text-3xl uppercase`}>{name || role}</span>
          {designation && <span className="text-sm font-semibold text-white/90">{designation}</span>}
          {bio && <span className="whitespace-pre-line text-sm leading-7 text-white/85">{bio}</span>}
        </span>
      </span>
    </button>
  );
}

function EventCard({ event, accent }: { event: ClubExperienceProps["upcomingEvents"][number]; accent: string }) {
  const date = event.event_date ? new Date(`${event.event_date}T00:00:00`) : null;
  const formattedDate = date ? date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "Date to be announced";
  return (
    <article className="sx-card flex h-full flex-col overflow-hidden rounded-2xl border-2 border-white/10 bg-[#10141b]">
      <div className="relative">
        {event.poster_url ? (
          <div className="aspect-[16/9] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={event.poster_url} alt={`${event.title} poster`} className="h-full w-full object-cover" />
          </div>
        ) : (
          <div className="grid aspect-[16/9] place-items-center" style={{ background: `repeating-linear-gradient(115deg,${accent}22 0 22px,${accent}11 22px 44px)` }}>
            <span className={`${anton.className} text-8xl`} style={{ color: accent }}>{event.title.charAt(0).toUpperCase()}</span>
          </div>
        )}
        <div className="sx-skew absolute left-0 top-4 px-4 py-2 text-center text-white" style={{ background: accent }}>
          <span className="sx-unskew block">
            {date ? (<><span className={`${anton.className} block text-3xl leading-none`}>{date.getDate()}</span><span className="block text-xs">{date.toLocaleDateString("en-IN", { month: "short" })}</span></>) : <span className="block text-xs">TBA</span>}
          </span>
        </div>
      </div>
      <div className="relative border-t-2 border-dashed border-white/20">
        <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-[#0a0c10]" />
        <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-[#0a0c10]" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ color: accent, background: `${accent}22` }}>{event.category}</span>
          <span className="text-xs text-white/60">{event.event_status === "upcoming" ? "Upcoming" : "Completed"}</span>
        </div>
        <h4 className={`${anton.className} mt-4 text-3xl uppercase leading-tight`}>{event.title}</h4>
        <p className="mt-3 line-clamp-3 text-sm leading-7 text-white/65">{event.description}</p>
        <div className="mt-5 space-y-1.5 text-sm text-white/65">
          <p>◷ {formattedDate}</p>
          {event.event_time && <p>◴ {event.event_time}</p>}
          {event.location && <p>⌖ {event.location}</p>}
        </div>
        <Link href={`/events/${event.slug}`} className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-bold transition-all hover:gap-4" style={{ color: accent }}>
          Explore event <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}

function EventEmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-white/20 bg-[#10141b] px-6 py-12 text-center">
      <p className="text-4xl">🥅</p>
      <p className="mt-3 text-white/60">{message}</p>
    </div>
  );
}

export default function SportsClubExperience({
  club,
  profile,
  upcomingEvents,
  pastEvents,
  galleryImages,
}: ClubExperienceProps) {
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const rootRef = useRef<HTMLElement>(null);

  const onRootMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = rootRef.current;
    if (!el || e.pointerType !== "mouse") return;
    el.style.setProperty("--px", String((e.clientX / window.innerWidth - 0.5) * 2));
    el.style.setProperty("--py", String((e.clientY / window.innerHeight - 0.5) * 2));
    el.style.setProperty("--cx", `${e.clientX}px`);
    el.style.setProperty("--cy", `${e.clientY}px`);
  };

  const photos = galleryImages
    .map((image) => ({
      ...image,
      url: getPhotoUrl(image.storage_path),
    }))
    .filter(
      (image): image is typeof image & { url: string } =>
        image.url !== null
    );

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

  const hasAbout =
    profile?.about || profile?.mission || profile?.activities;

  const hasMentor =
    profile?.mentor_name ||
    profile?.mentor_designation ||
    profile?.mentor_bio ||
    profile?.mentor_photo_path;

  const hasSecretary =
    profile?.secretary_name ||
    profile?.secretary_designation ||
    profile?.secretary_bio ||
    profile?.secretary_photo_path;

  const mentorPhoto = getPhotoUrl(profile?.mentor_photo_path ?? null);
  const secretaryPhoto = getPhotoUrl(
    profile?.secretary_photo_path ?? null
  );

  const hasSide = Boolean(profile?.mission || profile?.activities);

  return (
    <main
      ref={rootRef}
      onPointerMove={onRootMove}
      className="sx-root relative isolate min-h-screen"
      style={{ "--sx-accent": club.accent } as CSSProperties}
    >
      <style>{css}</style>
      <Backdrop />
      <BallChaser />

      <div className="relative z-10">
        {/* Club introduction */}
        <section className="px-6 pb-16 pt-24 sm:px-10 sm:pt-28 lg:px-16">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link href="/clubs" className="sx-btn rounded-full bg-white/10 px-5 py-2 text-sm text-white backdrop-blur">← All clubs</Link>
              <span className="flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-bold text-black">
                <span className="sx-live" /> IET · Club {club.number}
              </span>
            </div>

            <div className="mt-12 grid items-center gap-12 lg:grid-cols-[1.15fr_26rem]">
              <div>
                <h1 className={`${anton.className} sx-title text-[clamp(3.4rem,10vw,8.5rem)] uppercase leading-[.92]`}>{club.name}</h1>
                <p className={`${anton.className} sx-skew mt-9 inline-block px-5 py-2 text-2xl uppercase text-white sm:text-3xl`} style={{ background: club.accent }}>{club.tagline}</p>
                <p className="mt-6 max-w-2xl text-lg leading-8 text-white/75">{club.description}</p>
                <div className="mt-9 flex flex-wrap gap-4">
                  <Link href={`/join/apply?club=${club.slug}`} className="sx-btn inline-flex rounded-full px-8 py-4 text-lg font-bold text-white" style={{ backgroundColor: club.accent }}>Join this club →</Link>
                  <a href="#sx-events" className="sx-btn inline-flex rounded-full border-2 border-white/50 bg-[#0a0c10] px-8 py-4 text-lg font-medium text-white">See what&apos;s on ↓</a>
                </div>
              </div>
              <PenaltyGame accent={club.accent} slug={club.slug} />
            </div>

            <div className="sx-skew mt-16 grid grid-cols-3 overflow-hidden rounded-xl border-2 bg-[#10141b]" style={{ borderColor: club.accent }}>
              {[["Coming up", upcomingEvents.length], ["Played", pastEvents.length], ["Photos", photos.length]].map(([label, value]) => (
                <div key={label} className="border-r border-white/10 py-5 text-center last:border-0">
                  <div className="sx-unskew flex flex-col items-center">
                    <Counter value={value as number} accent={club.accent} />
                    <span className="mt-1 text-sm text-white/70">{label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About */}
        {hasAbout && (
          <section className="mx-auto max-w-7xl px-6 py-16 sm:px-10 lg:px-16">
            <Heading title="About the club" icon="🏀" accent={club.accent} />
            <div className={`mt-10 grid gap-6 ${profile?.about && hasSide ? "lg:grid-cols-[1.2fr_1fr]" : ""}`}>
              {profile?.about && (
                <Reveal>
                  <p className="h-full whitespace-pre-line rounded-2xl border-l-[10px] bg-[#10141b] p-7 text-lg leading-9 text-white/80" style={{ borderColor: club.accent }}>{profile.about}</p>
                </Reveal>
              )}
              {hasSide && (
                <div className="space-y-6">
                  {[["Our mission", profile?.mission], ["What we do", profile?.activities]].map(([t, body], i) => body && (
                    <Reveal key={t} delay={i * 120} className="">
                      <div className="sx-card rounded-2xl border-2 border-white/10 bg-[#10141b] p-6">
                        <h3 className={`${anton.className} text-3xl uppercase`} style={{ color: club.accent }}>{t}</h3>
                        <p className="mt-2 whitespace-pre-line leading-8 text-white/70">{body}</p>
                      </div>
                    </Reveal>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Mentor and secretary */}
        {(hasMentor || hasSecretary) && (
          <section className="px-6 py-16 sm:px-10 lg:px-16">
            <div className="mx-auto max-w-7xl">
              <Heading title="The people behind the club" icon="🏅" accent={club.accent} />
              <div className="mt-12 grid gap-8 sm:grid-cols-2">
                {hasMentor && (
                  <Reveal><PersonCard role="Faculty Mentor" name={profile?.mentor_name ?? null} designation={profile?.mentor_designation ?? null} bio={profile?.mentor_bio ?? null} photoUrl={mentorPhoto} accent={club.accent} /></Reveal>
                )}
                {hasSecretary && (
                  <Reveal delay={120}><PersonCard role="Club Secretary" name={profile?.secretary_name ?? null} designation={profile?.secretary_designation ?? null} bio={profile?.secretary_bio ?? null} photoUrl={secretaryPhoto} accent={club.accent} /></Reveal>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Events */}
        <section id="sx-events" className="mx-auto max-w-7xl scroll-mt-8 px-6 py-16 sm:px-10 lg:px-16">
          <Heading title="Club events" icon="🏏" accent={club.accent} />
          {[["What's next", "Upcoming events", upcomingEvents, "No upcoming events have been announced yet."], ["From the archives", "Past events", pastEvents, "Past club events will appear here once they are completed."]].map(([kicker, title, list, empty]) => {
            const events = list as typeof upcomingEvents;
            return (
              <div key={title as string} className="mt-14">
                <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold" style={{ color: club.accent }}>{kicker as string}</p>
                    <h3 className={`${anton.className} text-4xl uppercase`}>{title as string}</h3>
                  </div>
                  <span className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-black">{events.length} events</span>
                </div>
                {events.length > 0 ? (
                  <div className="grid gap-8 md:grid-cols-2">
                    {events.map((event, i) => (
                      <Reveal key={event.slug} delay={(i % 2) * 120}><EventCard event={event} accent={club.accent} /></Reveal>
                    ))}
                  </div>
                ) : (
                  <EventEmptyState message={empty as string} />
                )}
              </div>
            );
          })}
        </section>

        {/* Club gallery */}
        <section className="overflow-hidden px-6 py-16 sm:px-10 lg:px-16">
          <div className="mx-auto max-w-7xl">
            <Heading title="Club memories" icon="📸" accent={club.accent} />
            <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
              <p className="max-w-xl text-sm leading-7 text-white/65">
                A collection of moments, people, and experiences from the {club.name}.
              </p>
              <span className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-black">{photos.length} photos</span>
            </div>
            {photos.length > 0 ? (
              <div className="mt-12">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-3">
                  {(showAllPhotos ? photos : photos.slice(0, 6)).map((photo, index) => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setActivePhotoIndex(index)}
                      aria-label={`Open photo ${index + 1}${photo.caption ? `: ${photo.caption}` : ""}`}
                      className="group relative aspect-[4/3] overflow-hidden rounded-xl border-2 border-white/15 bg-[#10141b] text-left shadow-lg transition duration-300 hover:-translate-y-1 hover:border-white/70 hover:shadow-2xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4"
                      style={{ outlineColor: club.accent }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.url}
                        alt={photo.caption || `${club.name} photograph ${index + 1}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-80" />
                      {photo.caption && (
                        <span className="absolute inset-x-0 bottom-0 line-clamp-2 px-3 py-3 text-left text-xs font-medium text-white sm:px-4 sm:text-sm">
                          {photo.caption}
                        </span>
                      )}
                      <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-white/30 bg-black/40 text-lg text-white opacity-0 backdrop-blur transition group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true">↗</span>
                    </button>
                  ))}
                </div>

                {photos.length > 6 && (
                  <div className="relative mt-8 flex flex-col items-center">
                    {!showAllPhotos && (
                      <div aria-hidden="true" className="pointer-events-none absolute -top-3 h-12 w-[min(82%,42rem)] -rotate-2 rounded-xl border border-white/10 bg-white/[0.04]" />
                    )}
                    <button
                      type="button"
                      onClick={() => setShowAllPhotos((value) => !value)}
                      aria-expanded={showAllPhotos}
                      className="sx-btn relative rounded-full border border-white/25 bg-white px-7 py-3 text-sm font-bold text-black transition hover:bg-white/90"
                    >
                      {showAllPhotos ? "Show fewer photos ↑" : `View all ${photos.length} photos ↓`}
                    </button>
                    {!showAllPhotos && (
                      <p className="mt-3 text-xs text-white/50">{photos.length - 6} more {photos.length - 6 === 1 ? "photo" : "photos"} in the collection</p>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-10 rounded-2xl border-2 border-dashed border-white/20 bg-[#10141b] p-12 text-center">
                <p className="text-4xl">🥅</p>
                <p className="mt-3 text-lg">No photographs added yet.</p>
                <p className="mt-2 text-sm text-white/60">Club photographs uploaded by the team will appear here.</p>
              </div>
            )}
          </div>
        </section>

        {/* Closing */}
        <section className="px-6 py-28 text-center">
          <p className="text-sm font-semibold" style={{ color: club.accent }}>Be part of something bigger</p>
          <h2 className={`${anton.className} sx-title mt-4 text-[clamp(3rem,9vw,7.5rem)] uppercase leading-none`}>Ready to move with us?</h2>
          <div className="mt-12">
            <Link href={`/join/apply?club=${club.slug}`} className="sx-btn inline-flex rounded-full px-10 py-5 text-xl font-bold text-white" style={{ backgroundColor: club.accent }}>Apply to join →</Link>
          </div>
        </section>
      </div>

      {/* Full-screen photo viewer */}
      {activePhotoIndex !== null && photos[activePhotoIndex] && (
        <div
          className="sx-fade fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={closeViewer}
        >

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showPrevious();
                }}
                aria-label="Previous photo"
                className="absolute left-3 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/40 text-2xl text-white backdrop-blur-xl transition hover:scale-110 hover:bg-white/20 sm:left-8 sm:h-14 sm:w-14"
              >
                ‹
              </button>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showNext();
                }}
                aria-label="Next photo"
                className="absolute right-3 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/40 text-2xl text-white backdrop-blur-xl transition hover:scale-110 hover:bg-white/20 sm:right-8 sm:h-14 sm:w-14"
              >
                ›
              </button>
            </>
          )}

          <div
            className="flex max-h-full max-w-full flex-col items-center justify-center"
            onClick={(event) => event.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={photos[activePhotoIndex].id}
              src={photos[activePhotoIndex].url}
              alt={
                photos[activePhotoIndex].caption ||
                `${club.name} photograph`
              }
              className="sx-zoom max-h-[78vh] max-w-[88vw] rounded-xl border-4 border-white object-contain shadow-2xl sm:max-h-[82vh] sm:max-w-[85vw]"
            />

            {photos[activePhotoIndex].caption && (
              <p className="mt-5 max-w-2xl text-center text-sm leading-6 text-white/80 sm:text-base">
                {photos[activePhotoIndex].caption}
              </p>
            )}

            <p className="mt-2 text-xs tracking-[0.2em] text-white/50">
              {String(activePhotoIndex + 1).padStart(2, "0")} /{" "}
              {String(photos.length).padStart(2, "0")}
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
