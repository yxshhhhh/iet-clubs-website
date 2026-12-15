
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import HeroScene from "./HeroScene";
import { clubs } from "@/lib/clubs";

const islandThemes = [
  { glow: "#80D8FF", font: "font-mono" },
  { glow: "#FFB86B", font: "font-sans font-black italic" },
  { glow: "#FF8EAA", font: "font-serif italic" },
  { glow: "#C5A3FF", font: "font-serif" },
  { glow: "#8DE4B0", font: "font-[family-name:var(--font-display)]" },
];

const journeyClubs = clubs.map((club, index) => ({
  ...club,
  ...islandThemes[index],
}));

export default function ImmersiveHomepage() {
  const chapterTrack = useRef<HTMLElement>(null);
  const sceneProgress = useRef(-1);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isEndingJourney, setIsEndingJourney] = useState(false);

  useEffect(() => {
    let snapTimer: number | undefined;
    let snapReleaseTimer: number | undefined;
    let snapTarget: number | null = null;

    const updateProgress = () => {
      const track = chapterTrack.current;
      if (!track) return;

      const bounds = track.getBoundingClientRect();

      // Keep the opening constellation tied to the scroll before the chapter track.
      if (bounds.top > 0) {
        const preludeProgress = Math.max(
          -1,
          -bounds.top / Math.max(1, window.innerHeight),
        );
        sceneProgress.current = preludeProgress;
        setActiveIndex((current) => (current === 0 ? current : 0));
        setIsEndingJourney(false);
        return;
      }

      const scrollDistance = Math.max(
        1,
        track.offsetHeight - window.innerHeight,
      );

      const normalized = Math.min(
        1,
        Math.max(0, -bounds.top / scrollDistance),
      );

      // There are five chapter intervals plus a small final exit lane.
      const progress = normalized * journeyClubs.length;
      sceneProgress.current = progress;

      const nextIndex = Math.min(
        journeyClubs.length - 1,
        Math.round(progress),
      );

      setActiveIndex((current) =>
        current === nextIndex ? current : nextIndex,
      );
      setIsEndingJourney(progress >= journeyClubs.length - 0.4);
    };

    const snapToNearestChapter = () => {
      snapTimer = undefined;
      const track = chapterTrack.current;
      if (!track || snapTarget !== null) return;

      const bounds = track.getBoundingClientRect();

      // Only snap while the sticky club journey is in view. This avoids pulling
      // the visitor backwards after they have reached the About section.
      if (bounds.top > 1 || bounds.bottom < window.innerHeight - 8) return;

      const scrollDistance = Math.max(
        1,
        track.offsetHeight - window.innerHeight,
      );
      const normalized = Math.min(
        1,
        Math.max(0, -bounds.top / scrollDistance),
      );

      // Settle on a chapter anchor instead of leaving an island midway along
      // its path when the user pauses scrolling between chapters.
      const chapterAnchor = Math.round(normalized * journeyClubs.length);
      const documentTop = window.scrollY + bounds.top;
      const targetY =
        documentTop +
        (chapterAnchor / journeyClubs.length) * scrollDistance;

      if (Math.abs(targetY - window.scrollY) < 8) return;

      snapTarget = targetY;
      window.scrollTo({ top: targetY, behavior: "smooth" });

      // Failsafe for browsers that do not report the final smooth-scroll frame.
      if (snapReleaseTimer !== undefined) {
        window.clearTimeout(snapReleaseTimer);
      }
      snapReleaseTimer = window.setTimeout(() => {
        snapTarget = null;
        snapReleaseTimer = undefined;
        updateProgress();
      }, 1800);
    };

    const handleScroll = () => {
      updateProgress();

      // While the browser is animating toward a chapter anchor, don't schedule
      // another snap. Let the smooth-scroll animation finish first.
      if (snapTarget !== null) {
        if (Math.abs(window.scrollY - snapTarget) < 4) {
          snapTarget = null;
          if (snapReleaseTimer !== undefined) {
            window.clearTimeout(snapReleaseTimer);
            snapReleaseTimer = undefined;
          }
        }
        return;
      }

      if (snapTimer !== undefined) {
        window.clearTimeout(snapTimer);
      }
      // A short idle delay lets normal trackpad/wheel gestures finish before
      // settling on the nearest chapter.
      snapTimer = window.setTimeout(snapToNearestChapter, 220);
    };

    updateProgress();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", updateProgress);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", updateProgress);
      if (snapTimer !== undefined) window.clearTimeout(snapTimer);
      if (snapReleaseTimer !== undefined) {
        window.clearTimeout(snapReleaseTimer);
      }
    };
  }, []);

  const activeClub = journeyClubs[activeIndex];

  return (
    <main className="relative min-h-screen overflow-clip bg-transparent text-[#F4F5F6]">
      <div className="relative z-10">
        {/* Hero and sticky 3D club journey */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none sticky top-0 z-0 -mb-[100svh] h-svh"
          >
            {/* Existing interactive Three.js scene */}
            <HeroScene progressRef={sceneProgress} />
          </div>

          {/* Opening hero */}
          <section
            id="hero-title"
            aria-labelledby="hero-heading"
            className="relative z-10 flex min-h-svh flex-col justify-between px-5 pb-8 pt-32 sm:px-8 sm:pb-12 sm:pt-36 lg:px-12"
          >
            <div className="mx-auto w-full max-w-7xl">
              <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.28em] text-white/65 sm:text-xs">
                IET · Student Communities
              </p>

              <h1
                id="hero-heading"
                className="max-w-sm text-3xl font-medium leading-tight tracking-[-0.05em] sm:text-4xl lg:text-5xl"
              >
                Five worlds.
                <br />
                <span className="text-white/55">One campus.</span>
              </h1>
            </div>

            <a
              href="#clubs"
              className="mx-auto inline-flex w-full max-w-7xl items-center justify-end gap-3 text-[10px] uppercase tracking-[0.18em] text-white/70 transition hover:text-white sm:text-xs"
            >
              Begin the journey
              <span aria-hidden="true" className="animate-bounce">
                ↓
              </span>
            </a>
          </section>

          {/* Scroll-controlled club chapters */}
          <section
            id="clubs"
            ref={chapterTrack}
            aria-label="Explore the five club worlds"
            className="relative z-10 h-[500svh]"
          >
            <div className="sticky top-0 flex h-svh items-center px-5 sm:px-8 lg:px-12">
              <div className="mx-auto w-full max-w-7xl">
                <div
                  aria-live="polite"
                  className="relative max-w-md"
                  style={{ minHeight: "15rem" }}
                >
                  {journeyClubs.map((club, index) => {
                    const isActive = activeIndex === index && !(
                      isEndingJourney && index === journeyClubs.length - 1
                    );

                    return (
                      <div
                        key={club.slug}
                        aria-hidden={!isActive}
                        className={`absolute inset-0 flex flex-col items-start justify-center transition-[opacity,transform,filter] duration-700 ease-out motion-reduce:transition-none ${
                          isActive
                            ? "translate-y-0 scale-100 opacity-100 blur-0"
                            : "pointer-events-none translate-y-5 scale-[0.985] opacity-0 blur-[2px]"
                        }`}
                      >
                        <p
                          className="mb-4 text-xs font-medium uppercase tracking-[0.24em]"
                          style={{ color: club.glow }}
                        >
                          {club.number} / 05
                        </p>

                        <h2
                          className={`${club.font} text-4xl font-medium leading-tight tracking-[-0.05em] sm:text-5xl lg:text-6xl`}
                          style={{ color: club.glow }}
                        >
                          {club.name}
                        </h2>

                        <p className="mt-4 text-base text-white/75 sm:text-lg">
                          {club.tagline}
                        </p>

                        <Link
                          href={`/clubs/${club.slug}`}
                          tabIndex={isActive ? 0 : -1}
                          className="mt-8 inline-flex items-center gap-3 border-b border-white/35 pb-2 text-sm font-medium text-white transition-colors hover:border-white"
                        >
                          View club{" "}
                          <span aria-hidden="true">↗</span>
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* About section after the 3D club journey */}
        <section
          id="about"
          aria-labelledby="about-title"
          className="relative z-10 isolate scroll-mt-16 overflow-hidden border-t border-white/10 bg-transparent px-5 py-24 sm:px-8 sm:py-32 lg:px-12"
        >
          {/* Subtle background blur */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 bg-[#050811]/10 backdrop-blur-[3px]"
          />

          <div className="relative z-10 mx-auto grid w-full max-w-7xl gap-8 md:grid-cols-[0.85fr_1.15fr] md:gap-16">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.24em] text-white/45">
                More than a campus
              </p>

              <h2
                id="about-title"
                className="mt-5 max-w-lg text-3xl font-medium leading-tight tracking-[-0.05em] sm:text-4xl lg:text-6xl"
              >
                A place to find what moves you.
              </h2>
            </div>

            <p className="max-w-2xl self-end text-sm leading-7 text-white/65 sm:text-base sm:leading-8">
              College life is shaped by the things we create, the people we
              meet, and the experiences we share. IET clubs bring different
              interests together, giving students a place to explore ideas,
              develop skills, and take part in campus life.
            </p>
          </div>
        </section>

        {/* Final call to action */}
        <section
          id="find-your-club"
          className="relative z-10 bg-transparent px-5 sm:px-8 lg:px-12"
        >
          <div className="mx-auto max-w-7xl border-t border-white/10 py-16 text-center sm:py-24">
            <p
              className="text-xs font-medium uppercase tracking-[0.25em]"
              style={{ color: activeClub.glow }}
            >
              Your story starts here
            </p>

            <h2 className="mx-auto mt-5 max-w-3xl text-3xl font-medium leading-tight tracking-[-0.05em] sm:text-5xl lg:text-6xl">
              There is a place for your passion.
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/55 sm:text-base">
              Explore what interests you, meet people who inspire you, and
              become part of the campus community.
            </p>

            <Link
              href="/clubs"
              className="mt-8 inline-flex min-h-12 items-center justify-center gap-3 rounded-full border border-white/25 px-7 py-3 text-sm font-medium text-white transition duration-300 hover:border-white/60"
            >
              Find your club <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="relative z-10 border-t border-white/10 bg-transparent px-5 py-8 sm:px-8 lg:px-12">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/" className="text-sm font-medium tracking-wide">
              IET Clubs
            </Link>

            <p className="text-xs text-white/40">
              Different passions. One community.
            </p>

            <Link
              href="#hero-title"
              className="inline-flex w-fit items-center gap-2 text-xs text-white/55 transition hover:text-white"
            >
              Back to top <span aria-hidden="true">↑</span>
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}
