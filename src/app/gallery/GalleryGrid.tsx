"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, MotionConfig, motion } from "motion/react";

export type GalleryPhoto = {
  id: string;
  caption: string;
  publicUrl: string;
};

type GalleryGridProps = {
  images: GalleryPhoto[];
  accent?: string;
};

const INITIAL_VISIBLE_COUNT = 8;
const SLIDE_MS = 3500;
const pad = (n: number) => String(n).padStart(3, "0");

/* ───────── One photograph in the grid ───────── */
function Tile({ image, index, accent, onOpen }: { image: GalleryPhoto; index: number; accent: string; onOpen: () => void }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const rot = [-1.2, 0.8, -0.6, 1.1][index % 4];

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-label={`Open photograph ${index + 1}`}
      initial={{ opacity: 0, y: 40, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55, delay: (index % 4) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -8, rotate: rot, scale: 1.02, zIndex: 5 }}
      whileTap={{ scale: 0.98 }}
      style={{ breakInside: "avoid", marginBottom: 14, position: "relative", minHeight: loaded || failed ? undefined : 180 }}
      className="group block w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#0b1422] text-left outline-none focus-visible:ring-2 focus-visible:ring-white/70"
    >
      {failed ? (
        <span className="flex aspect-[4/3] w-full items-center justify-center text-4xl text-white/30">✦</span>
      ) : (
        <img
          src={image.publicUrl}
          alt={image.caption || "Gallery photograph"}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`block h-auto w-full transition duration-700 ease-out group-hover:scale-[1.04] ${loaded ? "opacity-100" : "opacity-0"}`}
        />
      )}

      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-xl border opacity-0 transition duration-300 group-hover:opacity-70" style={{ borderColor: accent, boxShadow: `inset 0 0 30px ${accent}22` }} />

      {image.caption?.trim() && (
        <span className="absolute inset-x-0 bottom-0 block bg-gradient-to-t from-[#050811]/90 via-[#050811]/45 to-transparent px-3 pb-3 pt-12 opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:px-4 sm:pb-4">
          <span className="line-clamp-2 block text-xs font-medium text-white sm:text-sm">{image.caption}</span>
        </span>
      )}

      <span className="absolute left-2 top-2 rounded-md border border-white/15 bg-black/40 px-2 py-1 font-mono text-[9px] text-white/75 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
        {pad(index + 1)}
      </span>
    </motion.button>
  );
}

/* ───────── The stack of photos that are not shown yet: click to fan them out ───────── */
function PhotoStack({ covers, remaining, accent, onExpand }: { covers: GalleryPhoto[]; remaining: number; accent: string; onExpand: () => void }) {
  const mid = (covers.length - 1) / 2;

  return (
    <motion.button
      type="button"
      onClick={onExpand}
      aria-label={`Expand the stack: ${remaining} more photographs`}
      initial="rest"
      animate="rest"
      whileHover="spread"
      whileTap={{ scale: 0.97 }}
      className="relative block h-[270px] w-full max-w-[440px] rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-white/60"
    >
      {covers.map((img, i) => {
        const top = i === covers.length - 1;
        return (
          <motion.div
            key={img.id}
            variants={{
              rest: { rotate: (i - mid) * 7, x: (i - mid) * 14, y: top ? 0 : 6 },
              spread: { rotate: (i - mid) * 15, x: (i - mid) * 78, y: top ? -10 : 4 },
            }}
            transition={{ type: "spring", stiffness: 240, damping: 18 }}
            className="absolute inset-x-16 bottom-3 top-3 overflow-hidden rounded-xl border bg-[#0b1422] shadow-2xl"
            style={{ zIndex: i, borderColor: top ? accent : "rgba(255,255,255,0.18)" }}
          >
            <img src={img.publicUrl} alt="" aria-hidden loading="lazy" className="h-full w-full object-cover" />
            {top ? (
              <span className="absolute inset-0 flex flex-col items-center justify-center bg-[#050811]/55 text-center">
                <span className="font-display text-6xl tracking-tight" style={{ color: accent }}>+{remaining}</span>
                <span className="mt-1 text-[10px] uppercase tracking-[0.25em] text-white/85">more photographs</span>
              </span>
            ) : (
              <span className="absolute inset-0 bg-[#050811]/25" />
            )}
          </motion.div>
        );
      })}
    </motion.button>
  );
}

export default function GalleryGrid({ images, accent = "#80D8FF" }: GalleryGridProps) {
  const [showAll, setShowAll] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [portalReady, setPortalReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);

  const visibleImages = showAll ? images : images.slice(0, INITIAL_VISIBLE_COUNT);
  const remaining = images.length - INITIAL_VISIBLE_COUNT;
  const activeImage = activeIndex !== null ? images[activeIndex] : null;

  useEffect(() => {
    setPortalReady(true);
  }, []);

  const closeViewer = useCallback(() => {
    setActiveIndex(null);
    setPlaying(false);
  }, []);

  const showPrevious = useCallback(() => {
    setActiveIndex((current) => {
      if (current === null || images.length === 0) return current;
      return (current - 1 + images.length) % images.length;
    });
  }, [images.length]);

  const showNext = useCallback(() => {
    setActiveIndex((current) => {
      if (current === null || images.length === 0) return current;
      return (current + 1) % images.length;
    });
  }, [images.length]);

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeViewer();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
      if (event.key === " ") {
        event.preventDefault();
        setPlaying((p) => !p);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [activeIndex, closeViewer, showNext, showPrevious]);

  // Slideshow: move on after a few seconds, restart the timer whenever the photo changes
  useEffect(() => {
    if (!playing || activeIndex === null || images.length < 2) return;
    const t = window.setTimeout(showNext, SLIDE_MS);
    return () => window.clearTimeout(t);
  }, [playing, activeIndex, images.length, showNext]);

  const collapse = () => {
    setShowAll(false);
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (images.length === 0) return null;

  const ctl = "rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-medium text-white backdrop-blur-xl transition hover:border-white/50 hover:bg-white/20";
  const round = "flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-white/10 text-xl text-white backdrop-blur-xl transition hover:scale-110 hover:bg-white/25";
  const start = activeIndex === null ? 0 : Math.max(0, Math.min(activeIndex - 4, images.length - 9));
  const thumbs = Array.from({ length: Math.min(9, images.length) }, (_, k) => start + k);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative w-full">
        {/* Natural image grid */}
        <div ref={gridRef} className="scroll-mt-40 columns-2 sm:columns-3 lg:columns-4" style={{ columnGap: 14 }}>
          {visibleImages.map((image, index) => (
            <Tile key={image.id} image={image} index={index} accent={accent} onOpen={() => setActiveIndex(index)} />
          ))}
        </div>

        {/* Stack + expand / collapse */}
        {images.length > INITIAL_VISIBLE_COUNT && (
          <div className="mt-8" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
            {!showAll && (
              <PhotoStack covers={images.slice(INITIAL_VISIBLE_COUNT, INITIAL_VISIBLE_COUNT + 3)} remaining={remaining} accent={accent} onExpand={() => setShowAll(true)} />
            )}

            <div className="flex items-center gap-3">
              <span className="h-px w-10" style={{ background: `linear-gradient(to right, transparent, ${accent}66)` }} />
              <span className="text-[9px] tracking-[0.25em] text-white/70">
                {showAll ? "THE COMPLETE COLLECTION" : "THERE'S MORE TO EXPLORE"}
              </span>
              <span className="h-px w-10" style={{ background: `linear-gradient(to left, transparent, ${accent}66)` }} />
            </div>

            <button
              type="button"
              aria-expanded={showAll}
              onClick={() => (showAll ? collapse() : setShowAll(true))}
              className="group inline-flex items-center gap-4 rounded-full border px-7 py-3.5 text-sm font-medium text-white/90 transition-all duration-300 hover:bg-[var(--c)] hover:text-[#050811]"
              style={{ "--c": accent, borderColor: `${accent}66`, background: `${accent}14` } as CSSProperties}
            >
              {showAll ? "Show less" : `Explore all ${images.length} photographs`}
              <span aria-hidden className={`text-lg transition-transform duration-300 ${showAll ? "rotate-180" : "group-hover:translate-y-1"}`}>↓</span>
            </button>

            <span className="font-mono text-[10px] tracking-widest text-white/65">
              {showAll ? images.length : Math.min(INITIAL_VISIBLE_COUNT, images.length)} / {images.length} PHOTOGRAPHS
            </span>
          </div>
        )}

        {/* Fullscreen viewer: the photo itself becomes the blurred backdrop */}
        {portalReady &&
          createPortal(
            <AnimatePresence>
              {activeImage && activeIndex !== null && (
                <motion.div
                  key="viewer"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Photo viewer"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#050811] p-4 sm:p-8"
                  onClick={closeViewer}
                >
                  <AnimatePresence>
                    <motion.img
                      key={activeImage.id}
                      aria-hidden
                      src={activeImage.publicUrl}
                      alt=""
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.55 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.6 }}
                      className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover blur-3xl"
                    />
                  </AnimatePresence>
                  <div aria-hidden className="pointer-events-none absolute inset-0 bg-[#050811]/50 backdrop-blur-2xl" />

                  {/* Top bar */}
                  <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 p-4 sm:p-8" onClick={(e) => e.stopPropagation()}>
                    <span className="font-mono text-xs" style={{ color: accent }}>
                      {pad(activeIndex + 1)} / {pad(images.length)}
                    </span>
                    <div className="flex items-center gap-2">
                      {images.length > 1 && (
                        <button type="button" aria-pressed={playing} onClick={() => setPlaying((p) => !p)} className={ctl}>
                          {playing ? "❚❚ Pause" : "▶ Slideshow"}
                        </button>
                      )}
                      <a href={activeImage.publicUrl} target="_blank" rel="noopener noreferrer" className={ctl}>
                        Open original ↗
                      </a>
                      <button type="button" autoFocus onClick={closeViewer} aria-label="Close photo viewer" className={`${round} hover:rotate-90`}>
                        ×
                      </button>
                    </div>
                  </div>

                  {images.length > 1 && (
                    <button type="button" onClick={(e) => { e.stopPropagation(); showPrevious(); }} aria-label="Previous photo" className={`${round} absolute left-3 top-1/2 z-20 -translate-y-1/2 sm:left-8`}>
                      ←
                    </button>
                  )}

                  {/* Main photograph */}
                  <div className="relative z-10 flex w-full max-w-6xl flex-col items-center" onClick={(e) => e.stopPropagation()}>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.img
                        key={activeImage.id}
                        src={activeImage.publicUrl}
                        alt={activeImage.caption || "Gallery photograph"}
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ duration: 0.22 }}
                        drag={images.length > 1 ? "x" : false}
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.4}
                        onDragEnd={(_, info) => {
                          if (info.offset.x > 90) showPrevious();
                          else if (info.offset.x < -90) showNext();
                        }}
                        className="max-h-[68vh] max-w-full cursor-grab rounded-lg object-contain shadow-2xl active:cursor-grabbing"
                      />
                    </AnimatePresence>

                    <div className="mt-5 w-full max-w-4xl text-center">
                      {activeImage.caption?.trim() && <p className="text-sm text-white/90 [overflow-wrap:anywhere] sm:text-base">{activeImage.caption}</p>}
                      <p className="mt-1 text-[10px] tracking-[0.2em] text-white/65">IET CAMPUS · VISUAL ARCHIVE</p>
                      {playing && (
                        <div className="mx-auto mt-4 h-0.5 w-48 overflow-hidden rounded-full bg-white/15">
                          <motion.div key={activeIndex} className="h-full origin-left" style={{ background: accent }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: SLIDE_MS / 1000, ease: "linear" }} />
                        </div>
                      )}
                    </div>
                  </div>

                  {images.length > 1 && (
                    <button type="button" onClick={(e) => { e.stopPropagation(); showNext(); }} aria-label="Next photo" className={`${round} absolute right-3 top-1/2 z-20 -translate-y-1/2 sm:right-8`}>
                      →
                    </button>
                  )}

                  {/* Filmstrip */}
                  {images.length > 1 && (
                    <div className="absolute inset-x-0 bottom-0 z-20 hidden justify-center gap-2 p-5 sm:flex" onClick={(e) => e.stopPropagation()}>
                      {thumbs.map((i) => (
                        <button
                          key={images[i].id}
                          type="button"
                          aria-label={`Go to photograph ${i + 1}`}
                          onClick={() => setActiveIndex(i)}
                          className="h-14 w-14 overflow-hidden rounded-lg border transition"
                          style={{ borderColor: i === activeIndex ? accent : "rgba(255,255,255,0.2)", opacity: i === activeIndex ? 1 : 0.55, transform: i === activeIndex ? "scale(1.12)" : undefined }}
                        >
                          <img src={images[i].publicUrl} alt="" className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>,
            document.body
          )}
      </div>
    </MotionConfig>
  );
}
