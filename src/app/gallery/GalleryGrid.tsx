
"use client";

import { useCallback, useEffect, useState } from "react";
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
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [portalReady, setPortalReady] = useState(false);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const showPrevious = useCallback(() => {
    setActiveIndex((current) =>
      current === null
        ? null
        : (current - 1 + images.length) % images.length
    );
  }, [images.length]);

  const showNext = useCallback(() => {
    setActiveIndex((current) =>
      current === null
        ? null
        : (current + 1) % images.length
    );
  }, [images.length]);

  useEffect(() => {
    if (activeIndex === null) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, closeLightbox, showNext, showPrevious]);

  useEffect(() => {
    if (activeIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [activeIndex]);

  if (images.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-[#858B8D]">
        Photos from this event will appear here.
      </p>
    );
  }

  const visibleImages = showAll
    ? images
    : images.slice(0, INITIAL_VISIBLE_COUNT);

  const activeImage =
    activeIndex !== null ? images[activeIndex] : null;

  return (
    <>
      {/* Gallery grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {visibleImages.map((image, index) => (
          <button
            key={image.id}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`View photo ${index + 1}`}
            className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-white/5 text-left"
          >
            <img
              src={image.publicUrl}
              alt={image.caption || "Campus gallery photo"}
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />

            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-60 transition-opacity group-hover:opacity-100" />

            {image.caption && (
              <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/85 to-transparent px-3 pb-3 pt-8 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
                {image.caption}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* View more / View less */}
      {images.length > INITIAL_VISIBLE_COUNT && (
        <div className="mt-9 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((current) => !current)}
            aria-expanded={showAll}
            className="group inline-flex items-center gap-3 rounded-full border border-[#80D8FF]/30 bg-[#80D8FF]/[0.04] px-6 py-3 text-xs font-medium tracking-wide text-white/75 transition duration-300 hover:border-[#80D8FF]/75 hover:bg-[#80D8FF]/10 hover:text-white hover:shadow-[0_0_25px_rgba(80,170,255,0.12)]"
          >
            {showAll
              ? "Show less"
              : `View more photos (${images.length - INITIAL_VISIBLE_COUNT})`}

            <span
              className={`text-[#80D8FF] transition-transform duration-300 ${
                showAll ? "rotate-180" : "group-hover:translate-y-0.5"
              }`}
            >
              ↓
            </span>
          </button>
        </div>
      )}

      {/* Full-screen photo viewer */}
      {activeImage &&
        portalReady &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-black/45 p-3 backdrop-blur-2xl sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Photo viewer"
            onClick={closeLightbox}
          >
            {/* Close */}
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close photo viewer"
              className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-2xl text-white transition hover:border-[#80D8FF]/60 hover:bg-white/20 sm:right-7 sm:top-7"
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
                className="absolute left-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-2xl text-white transition hover:border-[#80D8FF]/60 hover:bg-white/15 sm:left-7 sm:h-12 sm:w-12"
              >
                ‹
              </button>
            )}

            {/* Image and caption */}
            <div
              className="relative flex h-full w-full max-w-7xl flex-col items-center justify-center gap-4 py-16"
              onClick={(event) => event.stopPropagation()}
            >
              <img
                key={activeImage.id}
                src={activeImage.publicUrl}
                alt={activeImage.caption || "Campus gallery photo"}
                loading="eager"
                decoding="async"
                style={{
                  width: "auto",
                  height: "auto",
                  maxWidth: "88vw",
                  maxHeight: "calc(100dvh - 12rem)",
                  objectFit: "contain",
                }}
                className="!block shrink-0 rounded-lg shadow-2xl"
              />

              <div className="max-w-full text-center">
                {activeImage.caption && (
                  <p className="max-w-2xl text-sm text-white">
                    {activeImage.caption}
                  </p>
                )}

                <p className="mt-2 text-xs text-zinc-400">
                  {activeIndex! + 1} / {images.length}
                </p>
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
                className="absolute right-3 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-2xl text-white transition hover:border-[#80D8FF]/60 hover:bg-white/15 sm:right-7 sm:h-12 sm:w-12"
              >
                ›
              </button>
            )}
          </div>,
          document.body
        )}
    </>
  );
}
