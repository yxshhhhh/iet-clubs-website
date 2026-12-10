
"use client";

import { useEffect, useRef } from "react";

export default function EventMotion({
  children,
}: {
  children: React.ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const elements =
      container.querySelectorAll<HTMLElement>("[data-reveal]");

    // If the browser doesn't support IntersectionObserver,
    // leave everything visible.
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => {
        element.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0,
        rootMargin: "0px 0px -20px 0px",
      },
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef}>
      <style>{`
        .event-reveal {
          opacity: 1;
          transform: none;
          filter: none;
        }

        @media (prefers-reduced-motion: no-preference) {
          .event-reveal[data-reveal] {
            animation: none;
          }

          .event-reveal.is-visible {
            animation: eventRevealIn .85s cubic-bezier(.2,.7,.2,1) both;
          }

          @keyframes eventRevealIn {
            from {
              opacity: 0;
              transform: translateY(24px);
              filter: blur(5px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
              filter: blur(0);
            }
          }
        }

        .event-reveal-delay-1.is-visible {
          animation-delay: .12s;
        }

        .event-reveal-delay-2.is-visible {
          animation-delay: .24s;
        }

        .event-reveal-delay-3.is-visible {
          animation-delay: .36s;
        }

        @media (prefers-reduced-motion: reduce) {
          .event-reveal,
          .event-reveal.is-visible {
            opacity: 1;
            transform: none;
            filter: none;
            animation: none;
          }
        }
      `}</style>

      {children}
    </div>
  );
}
