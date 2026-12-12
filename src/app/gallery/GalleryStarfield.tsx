
"use client";

import { useEffect, useRef } from "react";

type Star = {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  twinkleSpeed: number;
  twinkleOffset: number;
  driftX: number;
  driftY: number;
};

export default function GalleryStarfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) return;

    let animationFrame = 0;
    let width = 0;
    let height = 0;
    let lastTime = 0;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let stars: Star[] = [];

    const createStars = () => {
      const area = width * height;
      const count = Math.min(180, Math.max(65, Math.floor(area / 8500)));

      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.25 + 0.35,
        opacity: Math.random() * 0.45 + 0.2,
        twinkleSpeed: Math.random() * 1.8 + 0.5,
        twinkleOffset: Math.random() * Math.PI * 2,
        driftX: (Math.random() - 0.5) * 5,
        driftY: (Math.random() - 0.5) * 3,
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      createStars();
      draw(0, true);
    };

    const draw = (time: number, staticFrame = false) => {
      context.clearRect(0, 0, width, height);

      const elapsed = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
      lastTime = time;

      stars.forEach((star) => {
        if (!staticFrame && !reducedMotion) {
          star.x += star.driftX * elapsed;
          star.y += star.driftY * elapsed;

          if (star.x < -5) star.x = width + 5;
          if (star.x > width + 5) star.x = -5;
          if (star.y < -5) star.y = height + 5;
          if (star.y > height + 5) star.y = -5;
        }

        const twinkle = staticFrame || reducedMotion
          ? 1
          : 0.55 +
            Math.sin(time * 0.001 * star.twinkleSpeed + star.twinkleOffset) *
              0.35;

        context.beginPath();
        context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(190, 220, 255, ${
          star.opacity * twinkle
        })`;
        context.fill();

        if (star.radius > 1.15) {
          context.beginPath();
          context.arc(star.x, star.y, star.radius * 2.8, 0, Math.PI * 2);
          context.fillStyle = `rgba(128, 216, 255, ${
            star.opacity * twinkle * 0.09
          })`;
          context.fill();
        }
      });
    };

    const animate = (time: number) => {
      draw(time);
      animationFrame = requestAnimationFrame(animate);
    };

    resize();

    if (!reducedMotion) {
      animationFrame = requestAnimationFrame(animate);
    }

    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
