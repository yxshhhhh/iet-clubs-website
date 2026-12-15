"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent, type PointerEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import type { ClubEvent, ClubExperienceProps } from "@/lib/clubs";

// Optional: path to your cyan island image in /public, e.g. "/images/technical-island.png"
const ISLAND_IMAGE = "";

const stars = Array.from({ length: 90 }, (_, i) => ({
  left: `${((i * 61.8) % 100).toFixed(2)}%`,
  top: `${((i * 37.3 + i * i * 0.7) % 100).toFixed(2)}%`,
  size: i % 11 === 0 ? 3 : i % 3 === 0 ? 2 : 1,
}));

const glass = "rounded-3xl border border-white/10 bg-[#0a1122]/70 backdrop-blur-md";
const cta = "inline-flex items-center gap-2 rounded-full bg-[#80D8FF] px-8 py-4 font-semibold text-[#050811] shadow-[0_0_30px_#80D8FF55] transition hover:scale-105 hover:bg-[#80D8FF]";

function getPhotoUrl(path: string | null) {
  if (!path) return null;

  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!baseUrl) return null;

  return `${baseUrl.replace(/\/$/, "")}/storage/v1/object/public/gallery/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function parseDate(value?: string | null) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? "");
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

const spring = { stiffness: 150, damping: 18, mass: 0.4 };

// Tilt and glow run on motion values, so moving the mouse never re-renders React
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
      <motion.div aria-hidden className="pointer-events-none absolute left-0 top-0 h-64 w-64 rounded-full bg-[radial-gradient(circle,#80D8FF30,transparent_70%)] will-change-transform" style={{ x: gx, y: gy }} />
      <div className="relative">{children}</div>
    </motion.div>
  );
}

export default function TechnicalClubExperience({
  club,
  profile,
  upcomingEvents,
  pastEvents,
  galleryImages,
}: ClubExperienceProps) {
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);
  const [aboutTab, setAboutTab] = useState(0);
  const [eventTab, setEventTab] = useState<"upcoming" | "past">("upcoming");
  const { scrollY } = useScroll();
  const starShift = useTransform(scrollY, [0, 4000], [0, -240]);

  const basePhotos = galleryImages
    .map((image) => ({
      ...image,
      url: getPhotoUrl(image.storage_path),
    }))
    .filter(
      (image): image is typeof image & { url: string } =>
        image.url !== null
    );

  const [shuffleSeed, setShuffleSeed] = useState(0);
  const photos = shuffleSeed
    ? basePhotos
        .map((photo, i) => ({ photo, key: Math.sin((i + 1) * shuffleSeed * 12.9898) % 1 }))
        .sort((a, b) => a.key - b.key)
        .map((item) => item.photo)
    : basePhotos;

  const closeViewer = () => setActivePhotoIndex(null);

  const showPrevious = () => {
    setActivePhotoIndex((current) =>
      current === null ? null : (current - 1 + photos.length) % photos.length
    );
  };

  const showNext = () => {
    setActivePhotoIndex((current) =>
      current === null ? null : (current + 1) % photos.length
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
  ].filter((item) => item.text);

  const people = [
    {
      role: "Faculty Mentor",
      name: profile?.mentor_name,
      designation: profile?.mentor_designation,
      bio: profile?.mentor_bio,
      photo: profile?.mentor_photo_path,
    },
    {
      role: "Club Secretary",
      name: profile?.secretary_name,
      designation: profile?.secretary_designation,
      bio: profile?.secretary_bio,
      photo: profile?.secretary_photo_path,
    },
  ].filter((p) => p.name || p.designation || p.bio || p.photo);

  const events = eventTab === "upcoming" ? upcomingEvents : pastEvents;

  const chips = [
    { id: "about", label: "<About />", cls: "left-[4%] top-[-3%]", z: 150, show: about.length > 0 },
    { id: "people", label: "<People />", cls: "right-[-1%] top-[2%]", z: 90, show: people.length > 0 },
    { id: "events", label: "<Events />", cls: "left-[-1%] bottom-[8%]", z: 130, show: true },
    { id: "memories", label: "<Memories />", cls: "left-[34%] bottom-[-3%]", z: 60, show: true },
  ].filter((c) => c.show);
  const has = { about: about.length > 0, people: people.length > 0, events: true, memories: true };

  const joinHref = `/join/apply?club=${club.slug}`;

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative isolate min-h-screen overflow-x-clip bg-[#030610] text-white">
      

        {/* Space background */}
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[radial-gradient(ellipse_at_10%_20%,#14305c88,transparent_45%),radial-gradient(ellipse_at_90%_65%,#1c2a6688,transparent_45%)]">
          <motion.div style={{ y: starShift }} className="absolute inset-x-0 top-0 h-[140%]">
            {stars.map((s, i) => (
              <span key={i} className={`absolute rounded-full bg-white ${i % 7 === 0 ? "animate-pulse" : "opacity-60"}`} style={{ left: s.left, top: s.top, width: s.size, height: s.size }} />
            ))}
          </motion.div>
        </div>

        <CodeRain />

        <div style={{ position: "relative", zIndex: 1 }}>
        <Hero club={club} chips={chips} has={has} joinHref={joinHref} />

        <div aria-hidden className="-rotate-1 overflow-hidden border-y border-[#80D8FF]/20 bg-[#80D8FF]/5 py-3 font-mono text-sm text-[#80D8FF]/70">
          <motion.div className="flex w-max gap-12 whitespace-nowrap" animate={{ x: ["0%", "-50%"] }} transition={{ duration: 40, repeat: Infinity, ease: "linear" }}>
            {Array.from({ length: 6 }).flatMap(() => ["const idea = curiosity();", "git push origin dreams", "npm run build", "while (!works) debug();", "ship it ✦"]).map((t, i) => (
              <span key={i}>{t}</span>
            ))}
          </motion.div>
        </div>

        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-16" style={{ display: "flex", flexDirection: "column", gap: "8rem" }}>
          {about.length > 0 && (
            <section id="about" className="scroll-mt-28">
              <SectionHeading number="01" title="About the club" />
              <AboutEditor items={about.map((a) => ({ label: a.label, text: String(a.text ?? "") }))} tab={aboutTab} setTab={setAboutTab} />
            </section>
          )}

          {people.length > 0 && (
            <section id="people" className="scroll-mt-28">
              <SectionHeading number="02" title="The people behind the club" />
              <div className="mt-10 grid gap-8 md:grid-cols-[repeat(2,minmax(0,1fr))]">
                {people.map((person) => <PersonCard key={person.role} person={person} />)}
              </div>
            </section>
          )}

          <section id="events" className="scroll-mt-28">
            <SectionHeading number="03" title="Club events" />
            <div className="mt-8 inline-flex rounded-full border border-white/10 bg-[#0a1122] p-1 font-mono">
              {(["upcoming", "past"] as const).map((tab) => (
                <button key={tab} type="button" aria-pressed={eventTab === tab} onClick={() => setEventTab(tab)} className="relative rounded-full px-5 py-3 text-sm font-semibold">
                  {eventTab === tab && <motion.span layoutId="event-pill" className="absolute inset-0 rounded-full bg-[#80D8FF]" />}
                  <span className={`relative ${eventTab === tab ? "text-[#050811]" : "text-white/60"}`}>
                    {tab === "upcoming" ? "Upcoming" : "Past"} ({tab === "upcoming" ? upcomingEvents.length : pastEvents.length})
                  </span>
                </button>
              ))}
            </div>
            {events.length > 0 ? (
              <Timeline key={eventTab} events={events} />
            ) : (
              <p className={`mt-8 border-dashed p-12 text-center text-white/50 ${glass}`}>
                {eventTab === "upcoming" ? "No upcoming events have been announced yet." : "Past club events will appear here once they are completed."}
              </p>
            )}
          </section>

          <section id="memories" className="scroll-mt-28">
            <SectionHeading number="04" title="Club memories" />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-sm text-white/50">{photos.length} {photos.length === 1 ? "photo" : "photos"} from the {club.name}.</p>
              {photos.length > 1 && (
                <div className="flex gap-3 font-mono text-sm">
                  <button type="button" onClick={() => setShuffleSeed(Math.floor(Math.random() * 1000) + 1)} className="rounded-full border border-white/20 px-5 py-2 hover:border-[#80D8FF] hover:text-[#80D8FF]">⟳ Shuffle</button>
                  <button type="button" onClick={() => setActivePhotoIndex(Math.floor(Math.random() * photos.length))} className="rounded-full border border-[#80D8FF]/40 px-5 py-2 text-[#80D8FF] hover:bg-[#80D8FF]/10">✦ Surprise me</button>
                </div>
              )}
            </div>
            {photos.length > 0 ? (
              <div className="mt-8 grid grid-flow-dense auto-rows-[160px] grid-cols-2 gap-4 sm:auto-rows-[220px] lg:grid-cols-4">
                {photos.map((image, index) => (
                  <motion.button key={image.id} layout="position" type="button" onClick={() => setActivePhotoIndex(index)} aria-label={`View photo ${index + 1}`} whileHover={{ scale: 1.03 }} transition={{ type: "spring", stiffness: 300, damping: 30 }} className={`group relative overflow-hidden rounded-2xl border border-white/10 hover:border-[#80D8FF] ${index % 5 === 0 ? "col-span-2 row-span-2" : ""}`}>
                    <img src={image.url} alt={image.caption || `${club.name} photograph ${index + 1}`} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                    {["left-3 top-3 border-l-2 border-t-2", "right-3 top-3 border-r-2 border-t-2", "bottom-3 left-3 border-b-2 border-l-2", "bottom-3 right-3 border-b-2 border-r-2"].map((c) => (
                      <span key={c} aria-hidden className={`absolute h-5 w-5 scale-150 border-[#80D8FF] opacity-0 transition duration-300 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100 ${c}`} />
                    ))}
                    <span className="absolute left-6 top-6 rounded bg-black/60 px-2 py-1 font-mono text-[10px] text-[#80D8FF]">IMG_{String(index + 1).padStart(3, "0")}</span>
                    {image.caption && <span className="absolute inset-x-0 bottom-0 line-clamp-3 bg-gradient-to-t from-black/90 p-4 text-left text-sm transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">{image.caption}</span>}
                  </motion.button>
                ))}
              </div>
            ) : (
              <div className={`mt-8 border-dashed p-12 text-center ${glass}`}>
                <p className="text-lg">No photographs added yet.</p>
                <p className="mt-2 text-sm text-white/40">Club photographs uploaded by the team will appear here.</p>
              </div>
            )}
          </section>
        </div>

        <IdeaCta joinHref={joinHref} />
        </div>

        {/* Full-screen photo viewer */}
        {activePhotoIndex !== null && photos[activePhotoIndex] && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#02040a]/90 p-4 backdrop-blur-xl" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={closeViewer}>
           
            {photos.length > 1 &&
              [
                { label: "Previous photo", icon: "‹", side: "left-3 sm:left-8", go: showPrevious },
                { label: "Next photo", icon: "›", side: "right-3 sm:right-8", go: showNext },
              ].map((nav) => (
                <button key={nav.label} type="button" aria-label={nav.label} onClick={(e) => { e.stopPropagation(); nav.go(); }} className={`absolute z-20 h-12 w-12 rounded-full border border-white/20 bg-black/50 text-2xl hover:bg-white/20 ${nav.side}`}>
                  {nav.icon}
                </button>
              ))}
            <div className="flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
              <AnimatePresence mode="wait">
                <motion.img
                  key={photos[activePhotoIndex].id}
                  src={photos[activePhotoIndex].url}
                  alt={photos[activePhotoIndex].caption || `${club.name} photograph`}
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  drag={photos.length > 1 ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  onDragEnd={(_, info) => {
                    if (info.offset.x > 80) showPrevious();
                    if (info.offset.x < -80) showNext();
                  }}
                  className="max-h-[76vh] max-w-[88vw] cursor-grab rounded-xl object-contain"
                />
              </AnimatePresence>
              {photos[activePhotoIndex].caption && <p className="mt-5 max-w-2xl text-center text-sm text-white/80">{photos[activePhotoIndex].caption}</p>}
              <p className="mt-2 text-xs tracking-[0.2em] text-white/40">
                {String(activePhotoIndex + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
              </p>
            </div>
          </div>
        )}
      </main>
    </MotionConfig>
  );
}

function CodeRain() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const src = "const club = await build(ideas); import { ship } from 'us'; for (const bug of bugs) fix(bug); git commit -m 'it works'; return <Future />; if (curious) learn(); npm run dev; while (true) create(); ";
    const size = 16;
    let cols = 0;
    let drops: number[] = [];
    let idx: number[] = [];
    let last = 0;
    let raf = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      cols = Math.ceil(canvas.width / size);
      drops = Array.from({ length: cols }, () => -Math.floor(Math.random() * 60));
      idx = Array.from({ length: cols }, () => Math.floor(Math.random() * src.length));
    };

    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (document.hidden || t - last < 70) return;
      last = t;
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "source-over";
      ctx.font = `${size - 2}px monospace`;
      for (let i = 0; i < cols; i++) {
        if (drops[i] >= 0) {
          ctx.fillStyle = Math.random() < 0.04 ? "#ffffff" : "#80D8FF";
          ctx.fillText(src[idx[i]++ % src.length], i * size, drops[i] * size);
        }
        drops[i]++;
        if (drops[i] * size > canvas.height && Math.random() > 0.975) {
          drops[i] = -Math.floor(Math.random() * 20);
          idx[i] = Math.floor(Math.random() * src.length);
        }
      }
    };

    resize();
    window.addEventListener("resize", resize);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden style={{ position: "fixed", inset: 0, zIndex: 0, opacity: 0.45, pointerEvents: "none" }} />;
}

function ScrambleText({ text }: { text: string }) {
  const [shown, setShown] = useState(text);
  const reduce = useReducedMotion();
  const timer = useRef<number>(0);

  const play = useCallback(() => {
    if (reduce) return;
    let frame = 0;
    window.clearInterval(timer.current);
    timer.current = window.setInterval(() => {
      frame++;
      setShown(text.split("").map((c, i) => (c === " " || i < frame / 2 ? c : "▒░01<>{}/#"[Math.floor(Math.random() * 10)])).join(""));
      if (frame / 2 >= text.length) {
        window.clearInterval(timer.current);
        setShown(text);
      }
    }, 40);
  }, [text, reduce]);

  useEffect(() => {
    play();
    return () => window.clearInterval(timer.current);
  }, [play]);

  return (
    <span aria-label={text} onPointerEnter={play} className="cursor-default">
      <span aria-hidden>{shown}</span>
    </span>
  );
}

function HeroTerminal({ has, joinHref }: { has: Record<string, boolean>; joinHref: string }) {
  const router = useRouter();
  const [lines, setLines] = useState(["booting technical-club…", "all systems online ✓", "type a command, or tap one below"]);
  const [value, setValue] = useState("");
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    body.current?.scrollTo({ top: body.current.scrollHeight });
  }, [lines]);

  function run(raw: string) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === "clear") return setLines([]);
    let out: string[];
    if (cmd === "help") out = ["commands: about, people, events, memories, join, whoami, clear"];
    else if (cmd in has) {
      if (has[cmd]) {
        document.getElementById(cmd)?.scrollIntoView({ behavior: "smooth" });
        out = [`→ jumping to ${cmd}…`];
      } else out = [`${cmd}: nothing published yet`];
    } else if (cmd === "join") {
      out = ["→ opening application…"];
      router.push(joinHref);
    } else if (cmd === "whoami") out = ["a future builder. welcome."];
    else if (cmd.startsWith("sudo")) out = ["nice try. no root here, but you can join the club."];
    else out = [`command not found: ${cmd}. try 'help'`];
    setLines((l) => [...l, `$ ${cmd}`, ...out]);
  }

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-[#80D8FF]/30 bg-[#050b18]/90 font-mono text-xs shadow-[0_0_60px_#80D8FF22] sm:text-sm">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        {["#ff6b6b", "#ffd166", "#06d6a0"].map((c) => (
          <i key={c} className="h-3 w-3 rounded-full" style={{ background: c }} />
        ))}
        <span className="ml-3 text-white/40">club.sh</span>
      </div>
      <div ref={body} aria-live="polite" className="h-44 space-y-1 overflow-y-auto px-4 py-3 text-[#80D8FF]">
        {lines.map((l, i) => (
          <motion.p key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i < 3 ? i * 0.5 : 0 }} className={l.startsWith("$") ? "text-white" : ""}>
            {l}
          </motion.p>
        ))}
      </div>
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          run(value);
          setValue("");
        }}
        className="flex items-center gap-2 border-t border-white/10 px-4 py-3"
      >
        <span className="text-[#A99BFF]">$</span>
        <input value={value} onChange={(e) => setValue(e.target.value)} aria-label="Terminal command" placeholder="type help" autoComplete="off" spellCheck={false} className="flex-1 bg-transparent text-white outline-none placeholder:text-white/30" />
      </form>
      <div className="flex flex-wrap gap-2 px-4 pb-4">
        {["help", "about", "events", "join"].map((c) => (
          <button key={c} type="button" onClick={() => run(c)} className="rounded-full border border-white/15 px-3 py-1 text-white/60 hover:border-[#80D8FF] hover:text-[#80D8FF]">
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}

function Cube({ symbol }: { symbol: string }) {
  const [fast, setFast] = useState(false);
  const reduce = useReducedMotion();
  const rot = useMotionValue(0);
  const tilt = useTransform(rot, (v) => 20 + v * 0.5);
  useAnimationFrame((_, delta) => {
    if (!reduce) rot.set(rot.get() + delta * (fast ? 0.3 : 0.04));
  });

  const faces = [symbol, "01", "</>", "{ }", "AI", "λ"];
  const place = ["rotateY(0deg)", "rotateY(90deg)", "rotateY(180deg)", "rotateY(-90deg)", "rotateX(90deg)", "rotateX(-90deg)"];

  return (
    <button type="button" onClick={() => setFast(!fast)} aria-pressed={fast} aria-label="Spin the cube faster" className="block" style={{ transformStyle: "preserve-3d" }}>
      <motion.div className="relative h-[120px] w-[120px]" style={{ transformStyle: "preserve-3d", rotateY: rot, rotateX: tilt }}>
        {faces.map((f, i) => (
          <span key={i} className="absolute inset-0 flex items-center justify-center border border-[#80D8FF]/60 bg-[#80D8FF]/10 font-mono text-3xl text-[#80D8FF] shadow-[inset_0_0_30px_#80D8FF33]" style={{ transform: `${place[i]} translateZ(60px)` }}>
            {f}
          </span>
        ))}
      </motion.div>
    </button>
  );
}

function Hero({ club, chips, has, joinHref }: { club: ClubExperienceProps["club"]; chips: { id: string; label: string; cls: string }[]; has: Record<string, boolean>; joinHref: string }) {
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const gx = useMotionValue(-600);
  const gy = useMotionValue(-600);
  const sx = useSpring(px, { stiffness: 90, damping: 20, mass: 0.5 });
  const sy = useSpring(py, { stiffness: 90, damping: 20, mass: 0.5 });
  const rotateY = useTransform(sx, [-1, 1], [-8, 8]);
  const rotateX = useTransform(sy, [-1, 1], [6, -6]);
  const chipX = useTransform(sx, [-1, 1], [6, -6]);
  const chipY = useTransform(sy, [-1, 1], [5, -5]);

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
        <motion.div className="absolute left-0 top-0 h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,#80D8FF1f,transparent_65%)] will-change-transform" style={{ x: gx, y: gy }} />
      </div>
      <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
          <Link href="/clubs" className="text-sm text-white/50 hover:text-white">← All clubs</Link>
          <p className="mt-10 text-sm uppercase tracking-[0.35em] text-white/60">IET · Club {club.number}</p>
          <h1 className="mt-5 [overflow-wrap:anywhere] font-display text-6xl font-medium leading-none tracking-tighter sm:text-8xl">
            <ScrambleText text={club.name} />.
            <span className="mt-3 block text-4xl text-white/45 sm:text-5xl">{club.tagline}</span>
          </h1>
          <p className="mt-7 max-w-xl [overflow-wrap:anywhere] leading-8 text-white/65">{club.description}</p>
          <div className="mt-9 flex flex-wrap items-center gap-5">
            <Link href={joinHref} className={cta}>Join this club →</Link>
            <span className="font-mono text-sm text-white/40">try the terminal →</span>
          </div>
        </motion.div>

        <div className="relative mx-auto mt-6 h-[500px] w-full max-w-[540px] lg:mt-0">
          <motion.div className="absolute inset-0" style={{ transformStyle: "preserve-3d", transformPerspective: 1100, rotateX, rotateY }}>
            <div aria-hidden className="absolute inset-6 rounded-[40px] border border-[#80D8FF]/15 bg-[#80D8FF]/5" style={{ transform: "translateZ(-80px)" }} />
            <div className="absolute left-0 top-6 w-[88%]" style={{ transform: "translateZ(30px)" }}>
              <HeroTerminal has={has} joinHref={joinHref} />
            </div>
            <div className="absolute bottom-4 right-2" style={{ transform: "translateZ(120px)" }}>
              {ISLAND_IMAGE ? (
                <motion.img src={ISLAND_IMAGE} alt="" animate={{ y: [0, -14, 0] }} transition={{ duration: 5, repeat: Infinity }} className="h-40 w-40 object-contain" />
              ) : (
                <Cube symbol={club.symbol} />
              )}
            </div>
          </motion.div>
          {/* Flat layer above the 3D scene, so these buttons stay easy to hit */}
          <motion.div className="pointer-events-none absolute inset-0" style={{ x: chipX, y: chipY }}>
            {chips.map((c, i) => (
              <div key={c.id} className={`pointer-events-auto absolute ${c.cls}`}>
                <motion.button
                  type="button"
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3 + i, repeat: Infinity }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => document.getElementById(c.id)?.scrollIntoView({ behavior: "smooth" })}
                  className="rounded-lg border border-[#80D8FF]/50 bg-[#0a1122] px-4 py-2 font-mono text-sm shadow-[0_0_20px_#80D8FF33] hover:bg-[#80D8FF] hover:text-[#050811]"
                >
                  {c.label}
                </motion.button>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Typewriter({ text }: { text: string }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);

  useEffect(() => {
    if (reduce) return setN(text.length);
    const id = window.setInterval(() => setN((v) => (v >= text.length ? v : v + 3)), 24);
    return () => window.clearInterval(id);
  }, [text, reduce]);

  return (
    <p onClick={() => setN(text.length)} className="min-w-0 flex-1 cursor-pointer whitespace-pre-line [overflow-wrap:anywhere] text-base leading-8 text-white/80 sm:text-lg">
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        <span className="text-[#A99BFF]"># </span>
        {text.slice(0, n)}
        {n < text.length && <span className="animate-pulse text-[#80D8FF]">▌</span>}
      </span>
    </p>
  );
}

function AboutEditor({ items, tab, setTab }: { items: { label: string; text: string }[]; tab: number; setTab: (i: number) => void }) {
  const current = items[Math.min(tab, items.length - 1)];
  const lines = Math.max(6, Math.ceil(current.text.length / 70));

  return (
    <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mt-10 overflow-hidden rounded-2xl border border-[#80D8FF]/25 bg-[#050b18]/90 font-mono shadow-[0_0_60px_#80D8FF14]">
      <div className="flex flex-wrap items-center gap-1 border-b border-white/10 bg-white/[0.03] px-3 pt-3">
        <span aria-hidden className="mr-3 flex gap-2 pb-2">
          {["#ff6b6b", "#ffd166", "#06d6a0"].map((c) => <i key={c} className="h-3 w-3 rounded-full" style={{ background: c }} />)}
        </span>
        {items.map((item, i) => (
          <button key={item.label} type="button" aria-pressed={tab === i} onClick={() => setTab(i)} className={`rounded-t-lg px-4 py-2 text-xs sm:text-sm ${tab === i ? "bg-[#050b18] text-[#80D8FF]" : "text-white/40 hover:text-white"}`}>
            {item.label.toLowerCase().replace(/\s+/g, "-")}.md
          </button>
        ))}
      </div>
      <div className="flex min-h-[280px] gap-5 p-6 sm:p-8">
        <div aria-hidden className="select-none text-right text-sm leading-8 text-white/20">
          {Array.from({ length: lines }, (_, i) => <div key={i}>{i + 1}</div>)}
        </div>
        <Typewriter key={`${tab}-${current.text.length}`} text={current.text} />
      </div>
      <div className="flex justify-between border-t border-white/10 px-5 py-2 text-xs text-white/40">
        <span>UTF-8 · Markdown</span>
        <span>click the text to skip typing</span>
      </div>
    </motion.div>
  );
}

function PersonCard({ person }: { person: { role: string; name?: string | null; designation?: string | null; bio?: string | null; photo?: string | null } }) {
  const [flipped, setFlipped] = useState(false);
  const [broken, setBroken] = useState(false);
  const url = broken ? null : getPhotoUrl(person.photo ?? null);

  return (
    <Tilt strength={6} className="rounded-3xl border border-white/10 bg-[#0a1122]/80 p-6 hover:border-[#80D8FF]/50">
      <div className="flex items-center justify-between font-mono text-xs">
        <span className="rounded-md bg-[#80D8FF] px-2 py-1 font-bold text-[#050811]">{person.role.toUpperCase()}</span>
        <span className="text-white/30">ACCESS: GRANTED</span>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={flipped ? "back" : "front"} initial={{ rotateY: 90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} exit={{ rotateY: -90, opacity: 0 }} transition={{ duration: 0.2 }} className="mt-5 h-[360px]">
          {flipped ? (
            <div className="h-full overflow-y-auto rounded-2xl border border-[#80D8FF]/20 bg-[#050b18] p-5 font-mono text-sm leading-7 text-white/70">
              <p className="text-[#A99BFF]">// bio</p>
              <p className="mt-2 whitespace-pre-line [overflow-wrap:anywhere]">{person.bio}</p>
            </div>
          ) : (
            <div className="relative flex h-full items-center justify-center overflow-hidden rounded-2xl bg-[#050b18] text-7xl text-[#80D8FF]">
              {url ? <img src={url} onError={() => setBroken(true)} alt={person.name ? `${person.name} portrait` : person.role} className="h-full w-full object-cover grayscale-[50%] transition duration-500 group-hover:scale-105 group-hover:grayscale-0" /> : "✦"}
              <motion.span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-[#80D8FF]/25 to-transparent" animate={{ y: [-64, 360] }} transition={{ duration: 3.5, repeat: Infinity, ease: "linear" }} />
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      {person.name && <h3 className="mt-6 [overflow-wrap:anywhere] text-3xl font-medium">{person.name}</h3>}
      {person.designation && <p className="mt-1 [overflow-wrap:anywhere] font-mono text-sm text-white/50">{person.designation}</p>}
      {person.bio && (
        <button type="button" aria-pressed={flipped} onClick={() => setFlipped(!flipped)} className="mt-5 w-full rounded-full border border-[#80D8FF]/40 py-3 font-mono text-sm text-[#80D8FF] transition hover:bg-[#80D8FF] hover:text-[#050811]">
          {flipped ? "← show profile" : "cat bio.txt →"}
        </button>
      )}
    </Tilt>
  );
}

function Timeline({ events }: { events: ClubEvent[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const grow = useSpring(scrollYProgress, { stiffness: 100, damping: 25 });

  return (
    <div ref={ref} className="relative mt-10 pl-10 sm:pl-16" style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <div aria-hidden className="absolute bottom-0 left-3 top-0 w-px bg-white/10 sm:left-6" />
      <motion.div aria-hidden style={{ scaleY: grow }} className="absolute bottom-0 left-3 top-0 w-px origin-top bg-[#80D8FF] shadow-[0_0_12px_#80D8FF] sm:left-6" />
      {events.map((event, i) => (
        <div key={`${event.slug}-${i}`} className="relative">
          <motion.span aria-hidden initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true, margin: "-20% 0px" }} className="absolute -left-[36px] top-8 h-4 w-4 rounded-full border-2 border-[#80D8FF] bg-[#030610] shadow-[0_0_14px_#80D8FF] sm:-left-[48px]" />
          <EventCard event={event} />
        </div>
      ))}
    </div>
  );
}

function EventCard({ event }: { event: ClubEvent }) {
  const [countdown, setCountdown] = useState("");
  const [posterFailed, setPosterFailed] = useState(false);
  const title = event.title || "Untitled event";
  const date = parseDate(event.event_date);

  // Calculated in the browser so server and client markup match
  useEffect(() => {
    const d = parseDate(event.event_date);
    if (event.event_status !== "upcoming" || !d) return setCountdown("");
    const days = Math.round((d.getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000);
    setCountdown(days < 0 ? "" : days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`);
  }, [event.event_date, event.event_status]);

  const formattedDate = date ? `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}` : "Date to be announced";
  const meta = [`◷ ${formattedDate}`, event.event_time && `◴ ${event.event_time}`, event.location && `⌖ ${event.location}`].filter(Boolean);

  return (
    <Tilt strength={3} className="rounded-3xl border border-white/10 bg-[#0a1122]/80 hover:border-[#80D8FF]/50">
      <div className="grid md:grid-cols-[240px_minmax(0,1fr)]">
        <div className="relative min-h-[170px] bg-gradient-to-br from-[#12385a] to-[#070b18]">
          {event.poster_url && !posterFailed ? (
            <img src={event.poster_url} onError={() => setPosterFailed(true)} alt={`${title} poster`} className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-110" />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-7xl font-semibold text-[#80D8FF]/30">{title.charAt(0).toUpperCase()}</span>
          )}
          {date && (
            <div className="absolute left-4 top-4 rounded-xl bg-[#030610]/85 px-3 py-2 text-center font-mono">
              <p className="text-2xl font-bold leading-none text-[#80D8FF]">{date.getDate()}</p>
              <p className="mt-1 text-[10px] uppercase tracking-widest text-white/60">{MONTHS[date.getMonth()].slice(0, 3)}</p>
            </div>
          )}
          {countdown && <span className="absolute bottom-4 left-4 rounded-full bg-[#80D8FF] px-4 py-1 text-xs font-bold text-[#050811]">{countdown}</span>}
        </div>
        <div className="min-w-0 p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3 font-mono text-xs">
            {event.category ? <span className="truncate rounded-full bg-[#80D8FF]/10 px-3 py-1 text-[#80D8FF]">{event.category}</span> : <span />}
            <span className="shrink-0 text-white/40">{event.event_status === "upcoming" ? "● upcoming" : "✓ completed"}</span>
          </div>
          <h3 className="mt-4 [overflow-wrap:anywhere] text-2xl font-medium transition group-hover:text-[#80D8FF] sm:text-3xl">{title}</h3>
          {event.description && <p className="mt-3 line-clamp-3 [overflow-wrap:anywhere] text-sm leading-7 text-white/55">{event.description}</p>}
          <div className="mt-5 flex flex-wrap gap-2 font-mono text-xs text-white/60">
            {meta.map((m, i) => (
              <span key={i} className="max-w-full [overflow-wrap:anywhere] rounded-md border border-white/10 px-3 py-1">{m}</span>
            ))}
          </div>
          {event.slug && (
            <Link href={`/events/${event.slug}`} className="mt-6 inline-flex gap-2 text-sm font-medium text-[#80D8FF] transition-all hover:gap-4">
              Explore event <span aria-hidden>→</span>
            </Link>
          )}
        </div>
      </div>
    </Tilt>
  );
}

const ideaA = ["a chatbot", "an app", "a robot", "a game", "a website", "a smart gadget"];
const ideaB = ["for your hostel", "that saves time", "that plays music", "for exam season", "that waters plants", "for the whole campus"];

function IdeaCta({ joinHref }: { joinHref: string }) {
  const [pick, setPick] = useState([0, 0]);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mx = useSpring(x, { stiffness: 200, damping: 15 });
  const my = useSpring(y, { stiffness: 200, damping: 15 });
  const next = (v: number, len: number) => (v + 1 + Math.floor(Math.random() * (len - 1))) % len;

  return (
    <section className="relative overflow-hidden px-6 py-28 text-center">
      {[
        { t: "{ }", pos: { left: "6%", top: "12%" }, d: 7 },
        { t: "</>", pos: { right: "8%", top: "20%" }, d: 9 },
        { t: "01", pos: { bottom: "12%", left: "14%" }, d: 8 },
      ].map(({ t, pos, d }) => (
        <motion.span
          key={t}
          aria-hidden
          style={{ position: "absolute", pointerEvents: "none", fontFamily: "ui-monospace, monospace", fontSize: "clamp(3.5rem, 8vw, 6rem)", color: "rgba(128,216,255,0.1)", ...pos }}
          animate={{ y: [0, -24, 0], rotate: [-6, 6, -6] }}
          transition={{ duration: d, repeat: Infinity }}
        >
          {t}
        </motion.span>
      ))}
      <p className="relative text-sm uppercase tracking-[0.35em] text-white/60">Be part of something bigger</p>
      <h2 className="relative mt-5 font-display text-4xl font-medium tracking-tighter sm:text-7xl">
        Have an idea? <span className="text-white/45">Build it with us.</span>
      </h2>

      <div className="relative mx-auto mt-10 max-w-2xl rounded-2xl border border-[#80D8FF]/25 bg-[#050b18]/80 p-6 font-mono text-lg sm:text-2xl">
        <p className="text-sm text-white/40">$ npm create idea@latest</p>
        <p className="mt-4" style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "center", columnGap: 12 }}>
          <span className="text-white/60">Build</span>
          {[ideaA[pick[0]], ideaB[pick[1]]].map((w, i) => (
            <span key={i} style={{ position: "relative", display: "inline-flex", height: "1.5em", overflow: "hidden" }}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={w} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "-100%" }} transition={{ type: "spring", stiffness: 260, damping: 24 }} style={{ whiteSpace: "nowrap" }} className="text-[#80D8FF]">{w}</motion.span>
              </AnimatePresence>
            </span>
          ))}
        </p>
        <button type="button" onClick={() => setPick([next(pick[0], ideaA.length), next(pick[1], ideaB.length)])} className="mt-5 rounded-full border border-white/20 px-5 py-2 text-sm hover:border-[#80D8FF] hover:text-[#80D8FF]">
          ↻ new idea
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
          <Link href={joinHref} className={cta}>Apply to join →</Link>
        </motion.div>
      </div>
    </section>
  );
}

function SectionHeading({ number, title }: { number: string; title: string }) {
  return (
    <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
      <p className="font-mono text-xs tracking-[0.35em] text-[#80D8FF]">// {number}</p>
      <h2 className="mt-3 font-display text-4xl font-medium tracking-tight sm:text-5xl">{title}</h2>
    </motion.div>
  );
}
