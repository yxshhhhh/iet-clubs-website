
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";
import { createPortal } from "react-dom";

export type GalleryPhoto = {
  id: string;
  caption: string;
  publicUrl: string;
};

type GalleryGridProps = {
  images: GalleryPhoto[];
};

const INITIAL_VISIBLE_COUNT = 8;

export default function GalleryGrid({ images }: GalleryGridProps) {
  const [showAll, setShowAll] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [portalReady, setPortalReady] = useState(false);

  const visibleImages = showAll
    ? images
    : images.slice(0, INITIAL_VISIBLE_COUNT);

  const activeImage =
    activeIndex !== null ? images[activeIndex] : null;

  useEffect(() => {
    setPortalReady(true);
  }, []);

  const closeViewer = useCallback(() => {
    setActiveIndex(null);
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
    };

    document.addEventListener("keydown", handleKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [activeIndex, closeViewer, showNext, showPrevious]);

  if (images.length === 0) return null;

  return (
    <div className="relative w-full">
      {/* Collection information */}
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#80D8FF] shadow-[0_0_12px_#80D8FF]" />
            <span className="text-[10px] font-medium tracking-[0.25em] text-[#80D8FF] [text-shadow:0_0_10px_rgba(128,216,255,0.45)]">
              VISUAL ARCHIVE
            </span>
          </div>

          <p className="text-sm text-white/75 [text-shadow:0_0_12px_rgba(128,216,255,0.18)]">
            A collection of moments, people and memories.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-2xl font-light text-white/90 [text-shadow:0_0_12px_rgba(128,216,255,0.3)]">
            {String(images.length).padStart(2, "0")}
          </span>
          <span className="text-[9px] tracking-[0.2em] text-white/65 [text-shadow:0_0_8px_rgba(128,216,255,0.2)]">
            PHOTOGRAPHS
          </span>
        </div>
      </div>

      {/* Natural image grid */}
      <div className="columns-2 gap-3 sm:columns-3 sm:gap-4 lg:columns-4">
        {visibleImages.map((image, index) => (
          <button
            key={image.id}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`Open photograph ${index + 1}`}
            className="group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-xl border border-white/[0.07] bg-[#0b1422] text-left outline-none transition-all duration-300 hover:-translate-y-1 hover:border-[#80D8FF]/40 hover:shadow-[0_12px_35px_rgba(0,0,0,0.3)] focus-visible:ring-2 focus-visible:ring-[#80D8FF] sm:mb-4"
          >
            <img
              src={image.publicUrl}
              alt={image.caption || "Gallery photograph"}
              loading="lazy"
              className="block h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.025]"
            />

            {/* Subtle bottom caption */}
            {image.caption?.trim() && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050811]/90 via-[#050811]/45 to-transparent px-3 pb-3 pt-12 opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:px-4 sm:pb-4">
                <p className="line-clamp-2 text-xs font-medium text-white sm:text-sm">
                  {image.caption}
                </p>
              </div>
            )}

            {/* Photo number */}
            <span className="absolute left-2 top-2 rounded-md border border-white/15 bg-black/40 px-2 py-1 font-mono text-[9px] text-white/75 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
              {String(index + 1).padStart(3, "0")}
            </span>
          </button>
        ))}
      </div>

      {/* Expand / collapse */}
      {images.length > INITIAL_VISIBLE_COUNT && (
        <div className="relative mt-10 flex flex-col items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#80D8FF]/40" />
            <span className="text-[9px] tracking-[0.25em] text-white/70 [text-shadow:0_0_10px_rgba(128,216,255,0.25)]">
              {showAll ? "THE COMPLETE COLLECTION" : "THERE'S MORE TO EXPLORE"}
            </span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#80D8FF]/40" />
          </div>

          <button
            type="button"
            onClick={() => setShowAll((current) => !current)}
            className="group inline-flex items-center gap-4 rounded-full border border-[#80D8FF]/25 bg-[#80D8FF]/[0.06] px-7 py-3.5 text-sm font-medium text-white/85 transition-all duration-300 hover:border-[#80D8FF]/60 hover:bg-[#80D8FF]/[0.13] hover:text-[#80D8FF]"
          >
            {showAll ? "Show less" : "Explore all photographs"}

            <span
              className={`text-lg transition-transform duration-300 ${
                showAll ? "rotate-180" : "group-hover:translate-y-1"
              }`}
            >
              ↓
            </span>
          </button>

          <span className="font-mono text-[10px] tracking-widest text-white/65 [text-shadow:0_0_8px_rgba(128,216,255,0.2)]">
            {showAll
              ? `${images.length} / ${images.length} PHOTOGRAPHS`
              : `${Math.min(INITIAL_VISIBLE_COUNT, images.length)} / ${images.length} PHOTOGRAPHS`}
          </span>
        </div>
      )}

      {/* Fullscreen viewer */}
      {portalReady &&
        activeImage &&
        activeIndex !== null &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#050811]/95 p-4 backdrop-blur-2xl sm:p-8"
            onClick={closeViewer}
          >
            <div
              className="pointer-events-none absolute inset-0 scale-110 bg-cover bg-center opacity-20 blur-3xl"
              style={{
                backgroundImage: `url("${activeImage.publicUrl}")`,
              }}
            />

            <div className="pointer-events-none absolute inset-0 bg-[#050811]/65" />

            {/* Close */}
            <button
              type="button"
              onClick={closeViewer}
              aria-label="Close photo viewer"
              className="absolute right-5 top-5 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-2xl text-white/80 backdrop-blur-xl transition hover:rotate-90 hover:border-[#80D8FF]/50 hover:text-[#80D8FF] sm:right-8 sm:top-8"
            >
              ×
            </button>

            {/* Previous */}
            {images.length > 1 && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showPrevious();
                }}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/30 text-xl text-white/80 backdrop-blur-xl transition hover:scale-110 hover:border-[#80D8FF]/50 hover:text-[#80D8FF] sm:left-8"
              >
                ←
              </button>
            )}

            {/* Main photograph */}
            <div
              className="relative z-10 flex max-h-[88vh] w-full max-w-6xl flex-col items-center"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex min-h-0 w-full flex-1 items-center justify-center">
                <img
                  src={activeImage.publicUrl}
                  alt={activeImage.caption || "Gallery photograph"}
                  className="max-h-[75vh] max-w-full rounded-lg object-contain shadow-2xl"
                />
              </div>

              <div className="mt-5 flex w-full max-w-4xl items-center justify-between gap-4">
                <div className="min-w-0">
                  {activeImage.caption?.trim() && (
                    <p className="truncate text-sm text-white/85 sm:text-base">
                      {activeImage.caption}
                    </p>
                  )}

                  <p className="mt-1 text-[10px] tracking-[0.2em] text-white/65 [text-shadow:0_0_10px_rgba(128,216,255,0.25)]">
                    IET CAMPUS · VISUAL ARCHIVE
                  </p>
                </div>

                <span className="shrink-0 font-mono text-xs text-[#80D8FF]">
                  {String(activeIndex + 1).padStart(3, "0")} /{" "}
                  {String(images.length).padStart(3, "0")}
                </span>
              </div>
            </div>

            {/* Next */}
            {images.length > 1 && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showNext();
                }}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/30 text-xl text-white/80 backdrop-blur-xl transition hover:scale-110 hover:border-[#80D8FF]/50 hover:text-[#80D8FF] sm:right-8"
              >
                →
              </button>
            )}
          </div>,
          document.body
        )}
    </div>
  );
}
