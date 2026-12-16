
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import HeroScene from "./HeroScene";
import { clubs } from "@/lib/clubs";
import { motion } from "motion/react";

const islandThemes = [
  { glow: "#80D8FF", font: "font-mono" },
  {
    glow: "#FFB86B",
    font: "font-[family-name:var(--font-manrope)] font-extrabold italic",
  },
  { glow: "#FF8EAA", font: "font-serif italic" },
  {
    glow: "#C5A3FF",
    font: "font-[family-name:var(--font-manrope)] font-medium",
  },
  {
    glow: "#8DE4B0",
    font: "font-[family-name:var(--font-geist-sans)] font-semibold",
  },
];

const clubStories: Record<
  string,
  { description: string; highlight: string }
> = {
  technical: {
    description:
      "Curiosity is where every breakthrough begins. From coding and robotics to AI and emerging technologies, this is where ideas take shape, experiments become projects, and creators turn imagination into reality.",
    highlight: "BUILD  ·  EXPLORE  ·  INNOVATE",
  },
  sports: {
    description:
      "Every challenge is an opportunity to go further. Compete, collaborate and discover what you're capable of through the spirit of sportsmanship, teamwork and the determination to never stop improving.",
    highlight: "COMPETE  ·  CONNECT  ·  CONQUER",
  },
  media: {
    description:
      "See the world from a different perspective. From photography and filmmaking to design and digital storytelling, bring your creative vision to life and turn ordinary moments into unforgettable experiences.",
    highlight: "CAPTURE  ·  CREATE  ·  COMMUNICATE",
  },
  literature: {
    description:
      "Ideas have the power to travel beyond boundaries. Explore the world of poetry, stories, debates and expression, where imagination has no limits and every voice has a story worth sharing.",
    highlight: "READ  ·  REFLECT  ·  EXPRESS",
  },
  cultural: {
    description:
      "Celebrate the colours, traditions and creativity that bring us together. From music and dance to festivals and performances, experience a space where individuality shines and every celebration becomes a memory.",
    highlight: "CELEBRATE  ·  PERFORM  ·  UNITE",
  },
};

const journeyClubs = clubs.map((club, index) => ({
  ...club,
  ...islandThemes[index],
}));

function SpringLetters({
  text,
  delay = 0,
}: {
  text: string;
  delay?: number;
}) {
  const lift = {
    y: "-0.16em",
    rotate: -6,
    scale: 1.12,
  };

  return (
    <span
      aria-hidden="true"
      style={{
        display: "inline-block",
        whiteSpace: "pre",
      }}
    >
      {text.split("").map((char, index) => (
        <motion.span
          key={index}
          style={{ display: "inline-block" }}
          initial={{ opacity: 0, y: "0.35em" }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: delay + index * 0.04,
            duration: 0.6,
            ease: [0.2, 0.8, 0.2, 1],
          }}
        >
          <motion.span
            whileHover={lift}
            whileTap={lift}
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
            }}
          >
            {char === " " ? "\u00A0" : char}
          </motion.span>
        </motion.span>
      ))}
    </span>
  );
}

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

      if (bounds.top > 1 || bounds.bottom < window.innerHeight - 8) return;

      const scrollDistance = Math.max(
        1,
        track.offsetHeight - window.innerHeight,
      );
      const normalized = Math.min(
        1,
        Math.max(0, -bounds.top / scrollDistance),
      );

      const chapterAnchor = Math.round(normalized * journeyClubs.length);
      const documentTop = window.scrollY + bounds.top;
      const targetY =
        documentTop +
        (chapterAnchor / journeyClubs.length) * scrollDistance;

      if (Math.abs(targetY - window.scrollY) < 8) return;

      snapTarget = targetY;
      window.scrollTo({ top: targetY, behavior: "smooth" });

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
              aria-label="Five worlds. One campus."
              className="max-w-sm font-[family-name:var(--font-manrope)] text-3xl font-semibold leading-tight tracking-[-0.05em] sm:text-4xl lg:text-5xl"
            >
              <SpringLetters text="Five worlds." />
              <br />
              <span className="text-white/55">
                <SpringLetters text="One campus." delay={0.5} />
              </span>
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
                  className="relative max-w-lg"
                  style={{ minHeight: "25rem" }}
                >
                  {journeyClubs.map((club, index) => {
                    const isActive =
                      activeIndex === index &&
                      !(
                        isEndingJourney &&
                        index === journeyClubs.length - 1
                      );

                    const story = clubStories[club.slug];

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
                        {/* Chapter number */}
                        <p
                          className="mb-4 text-[11px] font-semibold uppercase tracking-[0.3em] transition-all duration-700"
                          style={{
                            color: club.glow,
                            opacity: isActive ? 1 : 0,
                            transform: isActive
                              ? "translateY(0)"
                              : "translateY(10px)",
                            transitionDelay: isActive ? "80ms" : "0ms",
                          }}
                        >
                          {club.number} / 05
                        </p>

                        {/* Club title */}
                        <h2
                        aria-label={club.name}
                        className={`${club.font} text-4xl font-medium leading-tight tracking-[-0.055em] transition-all duration-700 sm:text-5xl lg:text-6xl`}
                        style={{
                          color: club.glow,
                          textShadow: `0 0 35px ${club.glow}35`,
                          opacity: isActive ? 1 : 0,
                          transform: isActive
                            ? "translateY(0)"
                            : "translateY(16px)",
                          transitionDelay: isActive ? "140ms" : "0ms",
                        }}
                      >
                        <SpringLetters
                          key={`${club.slug}-${isActive}`}
                          text={club.name}
                        />
                      </h2>

                        {/* Tagline */}
                        <p
                          className="mt-4 font-[family-name:var(--font-manrope)] text-base font-semibold tracking-[-0.02em] text-white/90 transition-all duration-700 sm:text-xl"
                          style={{
                            opacity: isActive ? 1 : 0,
                            transform: isActive
                              ? "translateY(0)"
                              : "translateY(15px)",
                            transitionDelay: isActive ? "220ms" : "0ms",
                          }}
                        >
                          {club.tagline}
                        </p>

                        {/* Club description */}
                        <p
                          className="mt-4 max-w-md text-sm leading-[1.85] text-[#C1CAD8] transition-all duration-700 sm:text-[15px]"
                          style={{
                            opacity: isActive ? 1 : 0,
                            transform: isActive
                              ? "translateY(0)"
                              : "translateY(16px)",
                            transitionDelay: isActive ? "320ms" : "0ms",
                          }}
                        >
                          {story?.description}
                        </p>

                        {/* Accent highlight */}
                        <div
                          className="mt-6 flex flex-col gap-3 transition-all duration-700"
                          style={{
                            opacity: isActive ? 1 : 0,
                            transform: isActive
                              ? "translateY(0)"
                              : "translateY(14px)",
                            transitionDelay: isActive ? "420ms" : "0ms",
                          }}
                        >
                          <div
                            className="h-px w-12 origin-left transition-transform duration-700"
                            style={{
                              backgroundColor: club.glow,
                              boxShadow: `0 0 12px ${club.glow}90`,
                              transform: isActive ? "scaleX(1)" : "scaleX(0)",
                            }}
                          />

                          <p
                            className="text-[9px] font-semibold uppercase tracking-[0.22em] sm:text-[10px]"
                            style={{ color: club.glow }}
                          >
                            {story?.highlight}
                          </p>
                        </div>

                        {/* View club */}
                        <Link
                          href={`/clubs/${club.slug}`}
                          tabIndex={isActive ? 0 : -1}
                          className="mt-7 inline-flex items-center gap-3 border-b border-white/35 pb-2 text-sm font-medium text-white transition-all duration-700 hover:border-white hover:gap-5"
                          style={{
                            opacity: isActive ? 1 : 0,
                            transform: isActive
                              ? "translateY(0)"
                              : "translateY(14px)",
                            transitionDelay: isActive ? "500ms" : "0ms",
                          }}
                        >
                          View club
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
                className="mt-5 max-w-lg font-[family-name:var(--font-manrope)] text-3xl font-semibold leading-tight tracking-[-0.05em] sm:text-4xl lg:text-6xl"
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

            <h2 className="mx-auto mt-5 max-w-3xl font-[family-name:var(--font-manrope)] text-3xl font-semibold leading-tight tracking-[-0.05em] sm:text-5xl lg:text-6xl">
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
