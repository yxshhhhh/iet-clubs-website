"use client";

import Link from "next/link";
import { Fraunces } from "next/font/google";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { ClubExperienceProps } from "@/lib/clubs";

const serif = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], display: "swap" });

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const css = `
main.cx-root{--ink:#070b09;--panel:#0e1512;--line:color-mix(in srgb,var(--cx-accent) 24%,#0e1512);--background:#070b09;--foreground:#eef5f0;--muted:#9fb3a7;--stone:#1f2b25;--surface:#0b110e;background:#070b09;color:#eef5f0}
.cx-root a:focus-visible,.cx-root button:focus-visible{outline:3px solid var(--cx-accent);outline-offset:3px}
.cx-btn{transition:transform .2s cubic-bezier(.34,1.56,.64,1),box-shadow .2s;box-shadow:0 0 30px color-mix(in srgb,var(--cx-accent) 40%,transparent)}
.cx-btn:hover{transform:translateY(-3px) scale(1.04)}.cx-btn:active{transform:scale(.96)}
.cx-pop{opacity:0;transform:translateY(26px) scale(.96);transition:opacity .5s,transform .7s cubic-bezier(.34,1.56,.64,1)}
.cx-pop[data-in="true"]{opacity:1;transform:none}
.cx-card{transition:transform .3s cubic-bezier(.34,1.56,.64,1),border-color .3s,box-shadow .3s}
.cx-card:hover{transform:translateY(-8px) rotate(-.6deg);border-color:var(--cx-accent);box-shadow:0 22px 46px -16px color-mix(in srgb,var(--cx-accent) 60%,transparent)}
.cx-bd{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;background:radial-gradient(ellipse at 50% 0%,color-mix(in srgb,var(--cx-accent) 20%,#070b09),#070b09 68%)}
.cx-beam{position:absolute;top:-10%;width:40vw;height:125vh;background:linear-gradient(180deg,color-mix(in srgb,var(--cx-accent) 55%,#fff),transparent 72%);opacity:.22;filter:blur(8px);transform-origin:50% 0;clip-path:polygon(45% 0,55% 0,100% 100%,0 100%);mix-blend-mode:screen;animation:cx-sway 8s ease-in-out infinite alternate}
@keyframes cx-sway{from{rotate:-14deg}to{rotate:14deg}}
.cx-mandala{position:absolute;right:-22vmin;top:-22vmin;width:84vmin;height:84vmin;border-radius:50%;opacity:.4;background:repeating-conic-gradient(color-mix(in srgb,var(--cx-accent) 55%,transparent) 0 3deg,transparent 3deg 10deg);-webkit-mask:radial-gradient(circle,transparent 0 22%,#000 23% 26%,transparent 27% 42%,#000 43% 47%,transparent 48% 64%,#000 65% 70%,transparent 71%);mask:radial-gradient(circle,transparent 0 22%,#000 23% 26%,transparent 27% 42%,#000 43% 47%,transparent 48% 64%,#000 65% 70%,transparent 71%);animation:cx-spin 100s linear infinite}
.cx-mandala.m2{right:auto;top:auto;left:-18vmin;bottom:-18vmin;width:62vmin;height:62vmin;animation-direction:reverse}
@keyframes cx-spin{to{transform:rotate(360deg)}}
.cx-glyph{position:absolute;bottom:-70px;font-size:var(--s);opacity:.38;animation:cx-float var(--d) linear infinite}
@keyframes cx-float{from{transform:translateY(0) rotate(-12deg)}50%{transform:translateY(-60vh) translateX(40px) rotate(12deg)}to{transform:translateY(-125vh) translateX(-20px) rotate(-12deg)}}
.cx-star{position:absolute;width:3px;height:3px;border-radius:50%;background:var(--cx-accent);box-shadow:0 0 8px var(--cx-accent);animation:cx-tw 3.4s ease-in-out infinite}
@keyframes cx-tw{0%,100%{opacity:.08}50%{opacity:.9}}
.cx-spot{position:absolute;inset:0;background:radial-gradient(380px circle at var(--mx,50%) var(--my,30%),color-mix(in srgb,var(--cx-accent) 22%,transparent),transparent 70%)}
.cx-curtain{position:absolute;top:0;bottom:0;width:50%;z-index:20;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(0,0,0,.45) 0 16px,rgba(255,255,255,.05) 16px 22px,transparent 22px 40px),linear-gradient(180deg,color-mix(in srgb,var(--cx-accent) 34%,#06130c),#04100a);animation:cx-open 2.2s cubic-bezier(.7,0,.2,1) .5s forwards}
.cx-curtain.l{left:0;transform-origin:left;box-shadow:inset -24px 0 44px rgba(0,0,0,.65)}.cx-curtain.r{right:0;transform-origin:right;box-shadow:inset 24px 0 44px rgba(0,0,0,.65)}
@keyframes cx-open{to{transform:scaleX(.07)}}
.cx-title{display:inline-block;background:radial-gradient(280px circle at var(--tx,50%) var(--ty,45%),#fff,var(--cx-accent) 38%,rgba(255,255,255,.4) 75%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 6px 22px color-mix(in srgb,var(--cx-accent) 35%,transparent))}
.cx-star3d{display:inline-block;animation:cx-flip 4s ease-in-out infinite}
@keyframes cx-flip{to{transform:perspective(400px) rotateY(360deg)}}
.cx-in{animation:cx-in .6s cubic-bezier(.34,1.56,.64,1) backwards}
@keyframes cx-in{from{opacity:0;transform:scale(.7) rotate(8deg) translateY(30px)}}
.cx-fade{animation:cx-fade .25s}@keyframes cx-fade{from{opacity:0}}
.cx-zoom{animation:cx-zoom .45s cubic-bezier(.34,1.56,.64,1)}@keyframes cx-zoom{from{opacity:0;transform:scale(.9)}}
.cx-tilt{transition:transform .18s ease-out,border-color .3s,box-shadow .3s;transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))}
.cx-card.cx-tilt:hover{transform:perspective(900px) translateY(-8px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))}
.cx-prog{position:fixed;left:0;top:0;height:4px;width:100%;z-index:60;transform-origin:0 50%;transform:scaleX(var(--sp,0));background:linear-gradient(90deg,var(--cx-accent),#fff);box-shadow:0 0 14px var(--cx-accent)}
.cx-trail{position:fixed;z-index:70;pointer-events:none;color:var(--cx-accent);font-size:14px;animation:cx-trail .9s ease-out forwards}
@keyframes cx-trail{to{transform:translate(var(--tx),60px) rotate(180deg) scale(.2);opacity:0}}
.cx-stage{perspective:900px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}.cx-stage:active{cursor:grabbing}
.cx-ring{transform-style:preserve-3d}
.cx-face3d{backface-visibility:hidden;-webkit-backface-visibility:hidden}
.cx-inner{transition:transform .35s cubic-bezier(.34,1.56,.64,1),box-shadow .35s}
.cx-disc{position:absolute;left:50%;bottom:-3.2rem;width:19rem;height:19rem;margin-left:-9.5rem;border-radius:50%;border:2px dashed var(--cx-accent);background:radial-gradient(circle,color-mix(in srgb,var(--cx-accent) 35%,transparent),transparent 65%);transform:rotateX(74deg);animation:cx-disc 14s linear infinite;pointer-events:none}
@keyframes cx-disc{to{transform:rotateX(74deg) rotateZ(360deg)}}
.cx-confetti{position:absolute;left:50%;top:45%;pointer-events:none;font-size:1.7rem;animation:cx-conf 1.1s cubic-bezier(.2,.8,.3,1) forwards}
@keyframes cx-conf{to{transform:translate(calc(var(--dx)*1px),calc(var(--dy)*1px)) rotate(var(--r)) scale(.5);opacity:0}}
.cx-flipwrap{perspective:1200px}.cx-flip{position:relative;transform-style:preserve-3d;transition:transform .8s cubic-bezier(.3,1.3,.5,1)}
.cx-flipwrap:hover .cx-flip[data-flip="false"]{transform:rotateY(8deg)}.cx-flip[data-flip="true"]{transform:rotateY(180deg)}
.cx-face{position:absolute;inset:0;overflow:hidden;border-radius:1.25rem;-webkit-backface-visibility:hidden;backface-visibility:hidden}.cx-back{transform:rotateY(180deg)}
.cx-dim{color:transparent;-webkit-text-stroke:2px color-mix(in srgb,var(--cx-accent) 50%,#1f2b25)}
.cx-lit{position:absolute;inset:0;pointer-events:none;background:linear-gradient(100deg,#ff7a59,#ffd166,#9be564,#4de1d2,#7c9cff,#ff6fb5,#ff7a59);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:cx-shine 6s linear infinite;-webkit-mask-image:radial-gradient(circle 230px at var(--sx,50%) var(--sy,50%),#000 25%,transparent 100%);mask-image:radial-gradient(circle 230px at var(--sx,50%) var(--sy,50%),#000 25%,transparent 100%)}
@keyframes cx-shine{to{background-position:300% 0}}
.cx-doodles{position:absolute;inset:0;pointer-events:none;-webkit-mask-image:radial-gradient(circle 300px at var(--sx,50%) var(--sy,50%),#000 15%,rgba(0,0,0,.1) 100%);mask-image:radial-gradient(circle 300px at var(--sx,50%) var(--sy,50%),#000 15%,rgba(0,0,0,.1) 100%)}
.cx-doodle{position:absolute;animation:cx-wob 5s ease-in-out infinite alternate}
@keyframes cx-wob{to{transform:translateY(-14px) rotate(14deg)}}
@media (prefers-reduced-motion:reduce){.cx-lit,.cx-doodle{animation:none}.cx-beam,.cx-mandala,.cx-glyph,.cx-star,.cx-star3d,.cx-in,.cx-zoom,.cx-disc,.cx-confetti{animation:none}.cx-confetti{display:none}.cx-tilt{transform:none!important}.cx-curtain{animation:none;transform:scaleX(.07)}.cx-pop{opacity:1;transform:none;transition:none}}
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

function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reducedMotion() || typeof IntersectionObserver === "undefined") { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} data-in={seen} className={`cx-pop ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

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
  return <span ref={ref} className={`${serif.className} text-5xl font-bold italic`} style={{ color: accent }}>{String(n).padStart(2, "0")}</span>;
}

function Heading({ title, accent }: { title: string; accent: string }) {
  return (
    <Reveal>
      <h2 className={`${serif.className} text-4xl font-bold italic leading-tight sm:text-6xl`}>{title}</h2>
      <div className="mt-4 flex items-center gap-3" style={{ color: accent }}>
        <span className="h-px w-16 bg-current" /><span className="cx-star3d">✦</span><span className="h-px w-16 bg-current" />
      </div>
    </Reveal>
  );
}

function Backdrop() {
  const glyphs = ["🎭", "🎶", "🎨", "🩰", "🥁", "🎤", "🪔", "🎻", "📜", "🪕", "🎬", "✨"];
  return (
    <div aria-hidden="true" className="cx-bd">
      <div className="cx-beam" style={{ left: "-4%" }} />
      <div className="cx-beam" style={{ right: "-4%", animationDelay: "-4s" }} />
      <div className="cx-mandala" />
      <div className="cx-mandala m2" />
      {glyphs.map((g, i) => (
        <span key={i} className="cx-glyph" style={{ left: `${(i * 8.5 + 4) % 96}%`, animationDelay: `${-i * 3.1}s`, "--s": `${26 + (i % 4) * 10}px`, "--d": `${22 + (i % 5) * 6}s` } as CSSProperties}>{g}</span>
      ))}
      {Array.from({ length: 30 }, (_, i) => (
        <span key={i} className="cx-star" style={{ left: `${(i * 53) % 100}%`, top: `${(i * 37) % 100}%`, animationDelay: `${-(i % 7) * 0.6}s` }} />
      ))}
      <div className="cx-spot" />
    </div>
  );
}

const FORMS = [
  { id: "dance", icon: "💃", name: "Dance", tint: "#ff7a59", line: "Feet first, worries later.", blurb: "Classical, folk, fusion or freestyle. If it moves, it belongs on our stage." },
  { id: "music", icon: "🎶", name: "Music", tint: "#7c9cff", line: "Turn the volume of the campus up.", blurb: "Singers, strummers and drummers jam together and build the soundtrack of every fest." },
  { id: "theatre", icon: "🎭", name: "Theatre", tint: "#ffd166", line: "All the college is a stage.", blurb: "Plays, skits and street acts. Bring a story and we will find it a spotlight." },
  { id: "art", icon: "🎨", name: "Art", tint: "#ff6fb5", line: "Make a mess, make a masterpiece.", blurb: "Sketches, rangoli, murals and digital art that colour every corner of campus." },
  { id: "poetry", icon: "📜", name: "Poetry", tint: "#9be564", line: "Small words, big feelings.", blurb: "Open mics, slam nights and quiet verses for anyone who loves language." },
  { id: "fashion", icon: "🧵", name: "Fashion", tint: "#4de1d2", line: "Wear your culture loud.", blurb: "Ethnic walks, styling and design that turn heritage into runway moments." },
];
const STEP = 360 / FORMS.length;
const mod = (n: number, m: number) => ((n % m) + m) % m;



const DOODLES = ["🎭", "🎶", "🎨", "🩰", "🥁", "🎤", "🪔", "🎻", "📜", "🎬", "✨", "🪕", "🎷", "🎺"];
const TITLE = "text-[clamp(3.2rem,9vw,7.5rem)] font-bold italic leading-[.95]";

function SpotStage({ accent, name, children }: { accent: string; name: string; children: React.ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const lastMove = useRef(0);
  const visible = useRef(true);

  const setSpot = (cx: number, cy: number) => {
    wrap.current?.querySelectorAll<HTMLElement>("[data-spot]").forEach((el) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--sx", `${cx - r.left}px`);
      el.style.setProperty("--sy", `${cy - r.top}px`);
    });
  };

  useEffect(() => {
    const w = wrap.current;
    if (!w) return;
    const calm = reducedMotion();
    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; });
    io.observe(w);
    let raf = 0;
    const tick = (t: number) => {
      if (!calm && visible.current && t - lastMove.current > 2000) {
        const r = w.getBoundingClientRect(), s = t / 1000;
        setSpot(r.left + r.width * (0.5 + 0.4 * Math.sin(s * 0.7)), r.top + r.height * (0.4 + 0.3 * Math.sin(s * 1.1 + 1)));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  const aim = (e: React.PointerEvent<HTMLDivElement>) => { lastMove.current = performance.now(); setSpot(e.clientX, e.clientY); };

  return (
    <div ref={wrap} onPointerMove={aim} onPointerDown={aim} className="relative mt-10 overflow-hidden rounded-[2.5rem] px-2 py-12 text-center sm:px-8">
      <div aria-hidden="true" data-spot className="cx-doodles">
        {DOODLES.map((d, i) => (
          <span key={i} className="cx-doodle" style={{ left: `${(i * 37 + 8) % 92}%`, top: `${(i * 53 + 6) % 86}%`, fontSize: `${2 + (i % 4) * 0.8}rem`, rotate: `${((i * 7) % 9 - 4) * 6}deg`, animationDelay: `${-i * 0.7}s` }}>{d}</span>
        ))}
      </div>
      <div className="relative">
        <h1 className={`${serif.className} cx-dim ${TITLE}`}>{name}</h1>
        <div aria-hidden="true" data-spot className={`${serif.className} cx-lit ${TITLE}`}>{name}</div>
      </div>
      <div className="relative">{children}</div>
      <p className="relative mt-10 text-sm text-white/55"><span className="cx-star3d" style={{ color: accent }}>✦</span> Move your light across the stage</p>
    </div>
  );
}

function PersonCard({ role, name, designation, bio, photoUrl, accent }: { role: string; name: string | null; designation: string | null; bio: string | null; photoUrl: string | null; accent: string }) {
  const [flip, setFlip] = useState(false);
  return (
    <button type="button" onClick={() => setFlip((f) => !f)} aria-pressed={flip} aria-label={`${role}${name ? `: ${name}` : ""}. Flip card`} className="cx-flipwrap block h-[28rem] w-full text-left">
      <span className="cx-flip block h-full w-full" data-flip={flip}>
        <span className="cx-face block border-2 bg-[#0e1512]" style={{ borderColor: accent }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {photoUrl ? <img src={photoUrl} alt={name || role} className="absolute inset-0 h-full w-full object-cover object-top" /> : <span className={`${serif.className} absolute inset-0 grid place-items-center text-9xl font-bold italic`} style={{ color: accent, background: `linear-gradient(160deg,#0e1512,${accent}55)` }}>{(name || role).charAt(0).toUpperCase()}</span>}
          <span className="absolute inset-x-0 bottom-0 block bg-gradient-to-t from-black/90 via-black/55 to-transparent p-5 pt-20">
            <span className="block text-sm font-semibold" style={{ color: accent }}>{role}</span>
            {name && <span className={`${serif.className} block text-3xl font-bold italic leading-tight`}>{name}</span>}
            <span className="mt-1 block text-xs text-white/60">Tap to read more ↻</span>
          </span>
        </span>
        <span className="cx-face cx-back flex flex-col gap-3 overflow-y-auto border-2 p-7" style={{ borderColor: accent, background: `linear-gradient(160deg,${accent}33,#0e1512 70%)` }}>
          <span className={`${serif.className} text-3xl font-bold italic`}>{name || role}</span>
          {designation && <span className="text-sm font-semibold" style={{ color: accent }}>{designation}</span>}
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
    <article data-tilt className="cx-card cx-tilt flex h-full flex-col overflow-hidden rounded-3xl border-2 border-white/10 bg-[#0e1512]">
      <div className="relative">
        {event.poster_url ? (
          <div className="aspect-[16/9] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={event.poster_url} alt={`${event.title} poster`} className="h-full w-full object-cover" />
          </div>
        ) : (
          <div className="grid aspect-[16/9] place-items-center" style={{ background: `radial-gradient(circle at 30% 30%,${accent}44,#0e1512 70%)` }}>
            <span className={`${serif.className} text-8xl font-bold italic`} style={{ color: accent }}>{event.title.charAt(0).toUpperCase()}</span>
          </div>
        )}
        <div className="absolute left-4 top-4 grid h-16 w-16 -rotate-6 place-items-center rounded-full text-center text-[#06110c]" style={{ background: accent, boxShadow: "0 0 0 3px #0e1512,0 0 0 5px " + accent }}>
          {date ? (<span><span className={`${serif.className} block text-2xl font-bold leading-none`}>{date.getDate()}</span><span className="block text-xs font-semibold">{date.toLocaleDateString("en-IN", { month: "short" })}</span></span>) : <span className="text-xs font-bold">TBA</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ color: accent, background: `${accent}22` }}>{event.category}</span>
          <span className="text-xs text-white/60">{event.event_status === "upcoming" ? "Upcoming" : "Completed"}</span>
        </div>
        <h4 className={`${serif.className} mt-4 text-3xl font-bold italic leading-tight`}>{event.title}</h4>
        <p className="mt-3 line-clamp-3 text-sm leading-7 text-white/65">{event.description}</p>
        <div className="mt-5 space-y-1.5 border-t-2 border-dashed border-white/15 pt-5 text-sm text-white/65">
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
    <div className="rounded-3xl border-2 border-dashed border-white/20 bg-[#0e1512] px-6 py-12 text-center">
      <p className="text-4xl">🎭</p>
      <p className="mt-3 text-white/60">{message}</p>
    </div>
  );
}

export default function CulturalClubExperience({
  club,
  profile,
  upcomingEvents,
  pastEvents,
  galleryImages,
}: ClubExperienceProps) {
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);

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

  const PREVIEW = 6;
  const [expanded, setExpanded] = useState(false);
  const galleryRef = useRef<HTMLElement>(null);
  const rootRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const touchX = useRef<number | null>(null);
  const hasSide = Boolean(profile?.mission || profile?.activities);
  const shown = expanded ? photos : photos.slice(0, PREVIEW);
  const current = activePhotoIndex !== null ? photos[activePhotoIndex] : null;

  const toggleGallery = () => {
    setExpanded((v) => !v);
    if (expanded) galleryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const tiltEl = useRef<HTMLElement | null>(null);
  const lastSpark = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      rootRef.current?.style.setProperty("--sp", String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const onRootMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    if (!reducedMotion()) {
      const hit = (e.target as HTMLElement).closest<HTMLElement>("[data-tilt]");
      if (tiltEl.current && tiltEl.current !== hit) { tiltEl.current.style.setProperty("--rx", "0deg"); tiltEl.current.style.setProperty("--ry", "0deg"); }
      tiltEl.current = hit;
      if (hit) {
        const r = hit.getBoundingClientRect();
        hit.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width) - 0.5) * 12}deg`);
        hit.style.setProperty("--rx", `${-(((e.clientY - r.top) / r.height) - 0.5) * 12}deg`);
      }
      const now = performance.now();
      if (now - lastSpark.current > 70) {
        lastSpark.current = now;
        const sp = document.createElement("span");
        sp.className = "cx-trail";
        sp.textContent = ["✦", "✧", "♪", "✨"][Math.floor(Math.random() * 4)];
        sp.style.left = `${e.clientX}px`; sp.style.top = `${e.clientY}px`;
        sp.style.setProperty("--tx", `${Math.round((Math.random() - 0.5) * 40)}px`);
        sp.style.color = club.accent; sp.setAttribute("aria-hidden", "true");
        sp.addEventListener("animationend", () => sp.remove());
        document.body.appendChild(sp);
      }
    }
    rootRef.current?.style.setProperty("--mx", `${e.clientX}px`);
    rootRef.current?.style.setProperty("--my", `${e.clientY}px`);
    const t = titleRef.current;
    if (t) {
      const r = t.getBoundingClientRect();
      t.style.setProperty("--tx", `${e.clientX - r.left}px`);
      t.style.setProperty("--ty", `${e.clientY - r.top}px`);
    }
  };

  const mint = "text-[#06110c]";

  return (
    <main ref={rootRef} onPointerMove={onRootMove} className="cx-root relative isolate min-h-screen" style={{ "--cx-accent": club.accent } as CSSProperties}>
      <style>{css}</style>
      <Backdrop />
      <div className="cx-prog" aria-hidden="true" />

      <div className="relative z-10">
        {/* Club introduction */}
        <section className="relative overflow-hidden px-6 pb-16 pt-28 sm:px-32 lg:px-16">
          <div className="cx-curtain l" aria-hidden="true" />
          <div className="cx-curtain r" aria-hidden="true" />
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link href="/clubs" className="cx-btn rounded-full border border-white/25 bg-black/40 px-5 py-2 text-sm text-white backdrop-blur">← All clubs</Link>
              <span className="rounded-full border-2 px-4 py-1.5 text-sm font-semibold" style={{ borderColor: club.accent, color: club.accent }}>IET · Club {club.number}</span>
            </div>

            <SpotStage accent={club.accent} name={club.name}>
              <p className={`${serif.className} mt-6 text-3xl font-semibold italic`} style={{ color: club.accent }}>{club.tagline}</p>
              <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-white/75">{club.description}</p>
              <div className="mt-9 flex flex-wrap justify-center gap-4">
                <Link href={`/join/apply?club=${club.slug}`} className={`cx-btn inline-flex rounded-full px-8 py-4 text-lg font-bold ${mint}`} style={{ backgroundColor: club.accent }}>Join this club →</Link>
                <a href="#cx-events" className="cx-btn inline-flex rounded-full border-2 bg-black/40 px-8 py-4 text-lg font-medium text-white" style={{ borderColor: club.accent }}>See what&apos;s on ↓</a>
              </div>
            </SpotStage>

            <div className="mt-16 grid grid-cols-3 divide-x divide-white/10 rounded-3xl border-2 bg-[#0e1512]/90 py-5 text-center backdrop-blur" style={{ borderColor: `${club.accent}66` }}>
              {[["Coming up", upcomingEvents.length], ["Performed", pastEvents.length], ["Photos", photos.length]].map(([label, value]) => (
                <div key={label}><Counter value={value as number} accent={club.accent} /><p className="mt-1 text-sm text-white/65">{label}</p></div>
              ))}
            </div>
          </div>
        </section>

        {/* About */}
        {hasAbout && (
          <section className="mx-auto max-w-7xl px-6 py-16 sm:px-10 lg:px-16">
            <Heading title="About the club" accent={club.accent} />
            <div className={`mt-10 grid gap-6 ${profile?.about && hasSide ? "lg:grid-cols-[1.2fr_1fr]" : ""}`}>
              {profile?.about && (
                <Reveal className="h-full">
                  <div className="h-full rounded-3xl border p-2" style={{ borderColor: `${club.accent}55` }}>
                    <p className="h-full whitespace-pre-line rounded-[1.25rem] border bg-[#0e1512] p-7 text-lg leading-9 text-white/80" style={{ borderColor: `${club.accent}33` }}>{profile.about}</p>
                  </div>
                </Reveal>
              )}
              {hasSide && (
                <div className="space-y-6">
                  {[["Our mission", profile?.mission], ["What we do", profile?.activities]].map(([t, body], i) => body && (
                    <Reveal key={t} delay={i * 120}>
                      <div data-tilt className="cx-card cx-tilt rounded-3xl border-2 border-white/10 bg-[#0e1512] p-6">
                        <h3 className={`${serif.className} text-3xl font-bold italic`} style={{ color: club.accent }}>{t}</h3>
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
              <Heading title="The people behind the club" accent={club.accent} />
              <div className="mx-auto mt-12 grid max-w-4xl gap-8 sm:grid-cols-2">
                {hasMentor && <Reveal><PersonCard role="Faculty Mentor" name={profile?.mentor_name ?? null} designation={profile?.mentor_designation ?? null} bio={profile?.mentor_bio ?? null} photoUrl={mentorPhoto} accent={club.accent} /></Reveal>}
                {hasSecretary && <Reveal delay={120}><PersonCard role="Club Secretary" name={profile?.secretary_name ?? null} designation={profile?.secretary_designation ?? null} bio={profile?.secretary_bio ?? null} photoUrl={secretaryPhoto} accent={club.accent} /></Reveal>}
              </div>
            </div>
          </section>
        )}

        {/* Events */}
        <section id="cx-events" className="mx-auto max-w-7xl scroll-mt-8 px-6 py-16 sm:px-10 lg:px-16">
          <Heading title="Club events" accent={club.accent} />
          {[["What's next", "Upcoming events", upcomingEvents, "No upcoming events have been announced yet."], ["From the archives", "Past events", pastEvents, "Past club events will appear here once they are completed."]].map(([kicker, title, list, empty]) => {
            const events = list as typeof upcomingEvents;
            return (
              <div key={title as string} className="mt-14">
                <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold" style={{ color: club.accent }}>{kicker as string}</p>
                    <h3 className={`${serif.className} text-4xl font-bold italic`}>{title as string}</h3>
                  </div>
                  <span className={`rounded-full px-4 py-1.5 text-sm font-bold ${mint}`} style={{ background: club.accent }}>{events.length} events</span>
                </div>
                {events.length > 0 ? (
                  <div className="grid gap-8 md:grid-cols-2">
                    {events.map((event, i) => <Reveal key={event.slug} delay={(i % 2) * 120} className="h-full"><EventCard event={event} accent={club.accent} /></Reveal>)}
                  </div>
                ) : <EventEmptyState message={empty as string} />}
              </div>
            );
          })}
        </section>

        {/* Club gallery */}
        <section ref={galleryRef} className="scroll-mt-4 px-6 py-16 sm:px-10 lg:px-16">
          <div className="mx-auto max-w-7xl">
            <Heading title="Expressions without limits" accent={club.accent} />
            <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
              <p className="max-w-xl text-sm leading-7 text-white/65">A collection of performances, celebrations, creative expressions, and shared moments from the {club.name}.</p>
              <span className={`rounded-full px-4 py-1.5 text-sm font-bold ${mint}`} style={{ background: club.accent }}>{photos.length} photos</span>
            </div>

            {photos.length > 0 ? (
              <>
                <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
                  {shown.map((image, index) => (
                    <button key={image.id} type="button" onClick={() => setActivePhotoIndex(index)} aria-label={`View photo ${index + 1}`} className={`cx-card group relative overflow-hidden rounded-2xl border-2 border-white/15 bg-[#0e1512] p-2 text-left ${index >= PREVIEW ? "cx-in" : ""}`} style={{ rotate: `${[-1.8, 1.2, -0.8, 1.6, -1.2, 0.8][index % 6]}deg`, animationDelay: index >= PREVIEW ? `${(index - PREVIEW) % 9 * 70}ms` : undefined }}>
                      <span className="relative block aspect-[4/5] overflow-hidden rounded-xl sm:aspect-[4/3]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={image.url} alt={image.caption || `${club.name} photograph ${index + 1}`} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-10 text-xs text-white">
                          {image.caption || `Memory ${String(index + 1).padStart(2, "0")}`}
                        </span>
                        <span className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full text-lg opacity-0 transition group-hover:opacity-100 ${mint}`} style={{ background: club.accent }} aria-hidden="true">⤢</span>
                      </span>
                    </button>
                  ))}
                </div>

                {photos.length > PREVIEW && (
                  <div className="mt-12 flex flex-col items-center gap-3">
                    <button type="button" onClick={toggleGallery} aria-expanded={expanded} className={`cx-btn rounded-full px-9 py-4 text-lg font-bold ${mint}`} style={{ background: club.accent }}>
                      {expanded ? "Show fewer photos ↑" : `Show all ${photos.length} photos ↓`}
                    </button>
                    <p className="text-sm text-white/60">Showing {shown.length} of {photos.length}</p>
                  </div>
                )}
              </>
            ) : (
              <div className="mt-10 rounded-3xl border-2 border-dashed border-white/20 bg-[#0e1512] p-12 text-center">
                <p className="text-4xl">🎭</p>
                <p className="mt-3 text-lg">No photographs added yet.</p>
                <p className="mt-2 text-sm text-white/60">Club photographs uploaded by the team will appear here.</p>
              </div>
            )}
          </div>
        </section>

        {/* Closing */}
        <section className="px-6 py-28 text-center">
          <p className="text-sm font-semibold" style={{ color: club.accent }}>Make every moment count</p>
          <h2 className={`${serif.className} mt-4 text-[clamp(2.8rem,8vw,6.5rem)] font-bold italic leading-none`}>Ready to take the stage?</h2>
          <div className="mt-12">
            <Link href={`/join/apply?club=${club.slug}`} className={`cx-btn inline-flex rounded-full px-10 py-5 text-xl font-bold ${mint}`} style={{ backgroundColor: club.accent }}>Apply to join →</Link>
          </div>
        </section>
      </div>

      {/* Full-screen photo viewer with blurred backdrop */}
      {current && activePhotoIndex !== null && (
        <div
          className="cx-fade fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={closeViewer}
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (dx > 60) showPrevious();
            else if (dx < -60) showNext();
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img aria-hidden="true" src={current.url} alt="" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-70 blur-3xl" />
          <div className="absolute inset-0 bg-black/55 backdrop-blur-2xl" />

          {photos.length > 1 && (
            <>
              <button type="button" onClick={(e) => { e.stopPropagation(); showPrevious(); }} aria-label="Previous photo" className="cx-btn absolute left-3 z-20 grid h-12 w-12 place-items-center rounded-full border border-white/40 bg-white/20 text-3xl text-white backdrop-blur-xl sm:left-8 sm:h-14 sm:w-14">‹</button>
              <button type="button" onClick={(e) => { e.stopPropagation(); showNext(); }} aria-label="Next photo" className="cx-btn absolute right-3 z-20 grid h-12 w-12 place-items-center rounded-full border border-white/40 bg-white/20 text-3xl text-white backdrop-blur-xl sm:right-8 sm:h-14 sm:w-14">›</button>
            </>
          )}

          <div className="relative z-10 flex max-h-full max-w-full flex-col items-center justify-center" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={current.id} src={current.url} alt={current.caption || `${club.name} photograph`} className="cx-zoom max-h-[78vh] max-w-[88vw] rounded-2xl border-2 border-white/30 object-contain shadow-2xl sm:max-h-[82vh] sm:max-w-[85vw]" />
            {current.caption && <p className="mt-5 max-w-2xl text-center text-sm leading-6 text-white/90 sm:text-base">{current.caption}</p>}
            <p className="mt-2 text-xs tracking-[0.2em] text-white/60">{String(activePhotoIndex + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}</p>
          </div>
        </div>
      )}
    </main>
  );
}
