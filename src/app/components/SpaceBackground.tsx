
"use client";

import { useEffect, useRef } from "react";

type Star = {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  twinkleSpeed: number;
  phase: number;
  driftX: number;
  driftY: number;
  color: string;
  isStatic: boolean;
};

type ShootingStar = {
  x: number;
  y: number;
  length: number;
  speed: number;
  angle: number;
  opacity: number;
};

// Weighted colour palette:
// Blue and white are common; warmer colours are rarer.
const starColors = [
  "190, 220, 255", // Ice blue
  "190, 220, 255", // Ice blue
  "150, 195, 255", // Blue
  "150, 195, 255", // Blue
  "110, 190, 255", // Bright blue
  "100, 225, 255", // Cyan
  "235, 242, 255", // White
  "235, 242, 255", // White
  "190, 155, 255", // Violet
  "255, 155, 190", // Pink
  "255, 190, 120", // Orange
  "255, 220, 170", // Warm amber
];

export default function SpaceBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) return;

    let animationFrame = 0;
    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let shootingStars: ShootingStar[] = [];
    let lastShootingStar = 0;
    let nextShootingStarDelay = 3500 + Math.random() * 3500;
    let lastTime = 0;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const movingStarCount = Math.min(
        340,
        Math.floor((width * height) / 4600)
      );

      const staticStarCount = Math.min(
        110,
        Math.floor((width * height) / 14000)
      );

      const movingStars: Star[] = Array.from(
        { length: movingStarCount },
        () => {
          const direction = Math.random() * Math.PI * 2;
          const speed = Math.random() * 0.009 + 0.002;

          return {
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 1.35 + 0.4,
            alpha: Math.random() * 0.4 + 0.35,
            twinkleSpeed: Math.random() * 0.0025 + 0.001,
            phase: Math.random() * Math.PI * 2,
            driftX: Math.cos(direction) * speed,
            driftY: Math.sin(direction) * speed,
            color:
              starColors[
                Math.floor(Math.random() * starColors.length)
              ],
            isStatic: false,
          };
        }
      );

      const staticStars: Star[] = Array.from(
        { length: staticStarCount },
        () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 1.0 + 0.45,
          alpha: Math.random() * 0.4 + 0.35,
          twinkleSpeed: Math.random() * 0.003 + 0.0015,
          phase: Math.random() * Math.PI * 2,
          driftX: 0,
          driftY: 0,
          color:
            starColors[
              Math.floor(Math.random() * starColors.length)
            ],
          isStatic: true,
        })
      );

      stars = [...movingStars, ...staticStars];
    };

    const draw = (time: number) => {
      const delta = Math.min(time - (lastTime || time), 32);
      lastTime = time;

      context.clearRect(0, 0, width, height);

      for (const star of stars) {
        const twinkle = reducedMotion
          ? 0
          : Math.sin(time * star.twinkleSpeed + star.phase) *
            (star.isStatic ? 0.65 : 0.55);

        const opacity = Math.max(
          0.06,
          Math.min(0.9, star.alpha + twinkle)
        );

        // Soft outer glow
        context.beginPath();
        context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);

        context.fillStyle = `rgba(${star.color}, ${opacity})`;
        context.shadowBlur = star.radius > 1.1 ? 28 : 16;
        context.shadowColor = `rgba(${star.color}, ${Math.min(
          1,
          opacity * 1.8
        )})`;

        context.fill();

        // Bright central point
        context.beginPath();
        context.arc(
          star.x,
          star.y,
          star.radius * 0.65,
          0,
          Math.PI * 2
        );

        context.shadowBlur = 4;
        context.fillStyle = `rgba(235, 245, 255, ${Math.min(
          1,
          opacity * 1.2
        )})`;

        context.fill();
        context.shadowBlur = 0;

        if (!reducedMotion && !star.isStatic) {
          star.x += star.driftX * delta;
          star.y += star.driftY * delta;

          if (star.x < -3) star.x = width + 3;
          if (star.x > width + 3) star.x = -3;
          if (star.y < -3) star.y = height + 3;
          if (star.y > height + 3) star.y = -3;
        }
      }

      if (!reducedMotion) {
        if (
          time - lastShootingStar > nextShootingStarDelay &&
          shootingStars.length < 3
        ) {
          const spawnCount = Math.random() < 0.4 ? 2 : 1;
          const availableSlots = 3 - shootingStars.length;
          const count = Math.min(spawnCount, availableSlots);

          for (let i = 0; i < count; i++) {
            shootingStars.push({
              x: Math.random() * width,
              y: Math.random() * height,
              length: Math.random() * 100 + 85,
              speed: Math.random() * 0.65 + 0.8,
              angle: Math.random() * Math.PI * 2,
              opacity: Math.random() * 0.25 + 0.7,
            });
          }

          lastShootingStar = time;
          nextShootingStarDelay = 3500 + Math.random() * 3500;
        }

        shootingStars = shootingStars.filter((shootingStar) => {
          shootingStar.x +=
            Math.cos(shootingStar.angle) *
            shootingStar.speed *
            delta;

          shootingStar.y +=
            Math.sin(shootingStar.angle) *
            shootingStar.speed *
            delta;

          shootingStar.opacity -= 0.0012 * delta;

          const tailX =
            shootingStar.x -
            Math.cos(shootingStar.angle) * shootingStar.length;

          const tailY =
            shootingStar.y -
            Math.sin(shootingStar.angle) * shootingStar.length;

          const gradient = context.createLinearGradient(
            tailX,
            tailY,
            shootingStar.x,
            shootingStar.y
          );

          gradient.addColorStop(0, "rgba(128, 216, 255, 0)");

          gradient.addColorStop(
            1,
            `rgba(190, 225, 255, ${Math.max(
              0,
              shootingStar.opacity
            )})`
          );

          context.beginPath();
          context.moveTo(tailX, tailY);
          context.lineTo(shootingStar.x, shootingStar.y);

          context.strokeStyle = gradient;
          context.lineWidth = 1.8;
          context.shadowBlur = 18;
          context.shadowColor = "rgba(128, 216, 255, 0.8)";

          context.stroke();
          context.shadowBlur = 0;

          return (
            shootingStar.opacity > 0 &&
            shootingStar.x > -200 &&
            shootingStar.x < width + 200 &&
            shootingStar.y > -200 &&
            shootingStar.y < height + 200
          );
        });
      }

      animationFrame = requestAnimationFrame(draw);
    };

    resize();
    animationFrame = requestAnimationFrame(draw);

    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050811]"
    >
      {/* Photographic deep-space background */}
      <div
       className="absolute inset-0 bg-[url('/images/space/space-background.png')] bg-contain bg-center bg-no-repeat opacity-100"
     />

      {/* Dark atmosphere overlay */}
      <div className="absolute inset-0 bg-[#050811]/5" />

      {/* Nebula atmosphere */}
      <div className="space-nebula space-nebula-one" />
      <div className="space-nebula space-nebula-two" />
      <div className="space-nebula space-nebula-three" />

      {/* Animated stars and shooting stars */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
      />

      {/* Radial vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(5,8,17,0.35)_100%)]" />
    </div>
  );
}
