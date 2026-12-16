
"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { clubs } from "@/lib/clubs";
import { SpaceStars } from "@/app/components/HeroScene";
import { motion } from "motion/react";

const clubColors: Record<string, string> = {
  technical: "#80D8FF",
  sports: "#FFB86B",
  media: "#FF8EAA",
  literature: "#C5A3FF",
  cultural: "#8DE4B0",
};

const portalColors = [
  "#35DFFF",
  "#FF9B35",
  "#FF5C9A",
  "#B58AFF",
  "#65E6A6",
];

const defaultTheme = "#80D8FF";

function SpringLetters({
  text,
  gradient,
  delay = 0,
  reducedMotion = false,
}: {
  text: string;
  gradient?: string;
  delay?: number;
  reducedMotion?: boolean;
}) {
  const wrap = useRef<HTMLSpanElement>(null);
  const [slice, setSlice] = useState<{ w: number; x: number[] } | null>(
    null
  );

  useEffect(() => {
    if (!gradient) return;

    const measure = () => {
      const el = wrap.current;
      if (!el) return;

      setSlice({
        w: el.offsetWidth,
        x: Array.from(
          el.querySelectorAll<HTMLElement>("[data-l]")
        ).map((n) => n.offsetLeft),
      });
    };

    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);

    return () => window.removeEventListener("resize", measure);
  }, [gradient, text]);

  return (
    <span
      ref={wrap}
      aria-hidden
      style={{
        position: "relative",
        display: "inline-block",
        whiteSpace: "nowrap",
      }}
    >
      {text.split("").map((ch, i) => {
        const paint: CSSProperties = gradient
          ? {
              backgroundImage: gradient,
              backgroundSize: slice
                ? `${slice.w}px 100%`
                : "100% 100%",
              backgroundPosition: slice
                ? `-${slice.x[i] ?? 0}px 0`
                : "0 0",
              backgroundRepeat: "no-repeat",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              WebkitTextFillColor: "transparent",
              color: "transparent",
            }
          : {};

        const lift = { y: "-0.16em", rotate: -6, scale: 1.12 };

        return (
          <motion.span
            key={i}
            style={{ display: "inline-block" }}
            initial={
              reducedMotion
                ? false
                : { opacity: 0, y: "0.35em" }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: reducedMotion ? 0 : delay + i * 0.04,
              duration: reducedMotion ? 0 : 0.6,
              ease: [0.2, 0.8, 0.2, 1],
            }}
          >
            <motion.span
              data-l
              whileHover={reducedMotion ? undefined : lift}
              whileTap={reducedMotion ? undefined : lift}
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
                ...paint,
              }}
              className={
                gradient
                  ? ""
                  : "transition-colors duration-200 hover:text-[#80D8FF]"
              }
            >
              {ch === " " ? "\u00A0" : ch}
            </motion.span>
          </motion.span>
        );
      })}
    </span>
  );
}

/* -----------------------------------------
   SCROLL REVEAL
----------------------------------------- */

function Reveal({
  children,
  className = "",
  delay = 0,
  reducedMotion = false,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  reducedMotion?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(element);
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible || reducedMotion ? 1 : 0,
        transform:
          visible || reducedMotion ? "translateY(0)" : "translateY(32px)",
        transition: reducedMotion
          ? "none"
          : `opacity 800ms ease ${delay}ms, transform 800ms cubic-bezier(.2,.7,.2,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* -----------------------------------------
   PORTAL ENERGY RINGS
----------------------------------------- */

function EnergyRing({
  color,
  radius,
  thickness,
  rotation,
  speed,
  opacity = 0.8,
}: {
  color: string;
  radius: number;
  thickness: number;
  rotation: [number, number, number];
  speed: number;
  opacity?: number;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.z += delta * speed;
  });

  return (
    <group ref={ref} rotation={rotation}>
      <mesh scale={[1.12, 0.72, 0.7]}>
        <torusGeometry args={[radius, thickness, 12, 128]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={opacity}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <mesh scale={[1.12, 0.72, 0.7]}>
        <torusGeometry args={[radius, thickness * 2.8, 8, 128]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={opacity * 0.12}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

/* -----------------------------------------
   CENTRAL VORTEX
----------------------------------------- */

function VortexCore({ color }: { color: string }) {
  const core = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.Mesh>(null);

  const coreColor = useMemo(() => new THREE.Color(color), [color]);

  useFrame((state, delta) => {
    if (core.current) {
      core.current.rotation.z += delta * 0.18;
      core.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.12;
    }

    if (inner.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.2) * 0.045;
      inner.current.scale.set(pulse, pulse, pulse);
    }

    if (glow.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.5) * 0.07;
      glow.current.scale.set(pulse, pulse, pulse);
    }
  });

  return (
    <group>
      <mesh ref={glow} position={[0, 0, -0.35]}>
        <sphereGeometry args={[0.95, 48, 48]} />
        <meshBasicMaterial
          color={coreColor}
          transparent
          opacity={0.11}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <mesh ref={inner} position={[0, 0, -0.12]}>
        <circleGeometry args={[0.7, 96]} />
        <meshBasicMaterial color="#071322" transparent opacity={0.96} />
      </mesh>

      <mesh position={[0, 0, 0.02]}>
        <torusGeometry args={[0.72, 0.035, 16, 128]} />
        <meshBasicMaterial
          color={coreColor}
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <group ref={core}>
        {[0, 1, 2, 3].map((item) => (
          <mesh
            key={item}
            rotation={[0, 0, item * Math.PI * 0.25]}
            position={[0, 0, 0.04 + item * 0.006]}
          >
            <torusGeometry
              args={[
                0.52 + item * 0.055,
                0.008 + item * 0.002,
                8,
                100,
                Math.PI * 1.45,
              ]}
            />
            <meshBasicMaterial
              color={item % 2 === 0 ? coreColor : "#E8F8FF"}
              transparent
              opacity={0.5}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>

      <mesh position={[0, 0, 0.12]}>
        <sphereGeometry args={[0.09, 24, 24]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>

      <pointLight color={coreColor} intensity={3} distance={4} />
    </group>
  );
}

/* -----------------------------------------
   FLOATING CRYSTALS
----------------------------------------- */

function Crystal({
  color,
  position,
  scale,
  speed,
}: {
  color: string;
  position: [number, number, number];
  scale: number;
  speed: number;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.x += delta * speed;
    ref.current.rotation.y += delta * speed * 0.8;
  });

  return (
    <Float
      speed={1.4 + speed}
      rotationIntensity={0.55}
      floatIntensity={0.65}
    >
      <group ref={ref} position={position} scale={scale}>
        <mesh>
          <octahedronGeometry args={[0.19, 0]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={1.7}
            metalness={0.8}
            roughness={0.12}
            transparent
            opacity={0.9}
          />
        </mesh>

        <mesh scale={1.35}>
          <octahedronGeometry args={[0.19, 0]} />
          <meshBasicMaterial
            color={color}
            wireframe
            transparent
            opacity={0.38}
          />
        </mesh>
      </group>
    </Float>
  );
}

/* -----------------------------------------
   MOVING PARTICLE FIELD
----------------------------------------- */

function EnergyParticles({ color }: { color: string }) {
  const points = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const values = new Float32Array(180 * 3);

    for (let i = 0; i < 180; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.05 + Math.random() * 1.9;

      values[i * 3] = Math.cos(angle) * radius;
      values[i * 3 + 1] = Math.sin(angle) * radius;
      values[i * 3 + 2] = (Math.random() - 0.5) * 1.4;
    }

    return values;
  }, []);

  useFrame((state, delta) => {
    if (!points.current) return;

    points.current.rotation.z += delta * 0.075;
    points.current.rotation.y =
      Math.sin(state.clock.elapsedTime * 0.25) * 0.1;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={positions.length / 3}
        />
      </bufferGeometry>

      <pointsMaterial
        color={color}
        size={0.035}
        transparent
        opacity={0.9}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

/* -----------------------------------------
   PORTAL SCENE
----------------------------------------- */

function PortalScene({
  themeColor,
  pointer,
}: {
  themeColor: string;
  pointer: { x: number; y: number };
}) {
  const sceneGroup = useRef<THREE.Group>(null);
  const energyGroup = useRef<THREE.Group>(null);

  const crystals = [
    {
      color: "#35DFFF",
      position: [-2.05, 1.25, 0.1] as [number, number, number],
      scale: 1.1,
      speed: 0.5,
    },
    {
      color: "#FF9B35",
      position: [2.05, 1.05, -0.2] as [number, number, number],
      scale: 0.85,
      speed: 0.7,
    },
    {
      color: "#FF5C9A",
      position: [-2.1, -1.15, 0.2] as [number, number, number],
      scale: 0.9,
      speed: 0.6,
    },
    {
      color: "#B58AFF",
      position: [2.1, -1.2, 0.1] as [number, number, number],
      scale: 1.05,
      speed: 0.4,
    },
    {
      color: "#65E6A6",
      position: [0.15, 2.0, -0.3] as [number, number, number],
      scale: 0.65,
      speed: 0.8,
    },
    {
      color: "#80D8FF",
      position: [0.2, -2.0, 0] as [number, number, number],
      scale: 0.8,
      speed: 0.55,
    },
  ];

  useFrame((state, delta) => {
    if (sceneGroup.current) {
      sceneGroup.current.rotation.x = THREE.MathUtils.damp(
        sceneGroup.current.rotation.x,
        pointer.y * 0.17,
        3,
        delta
      );

      sceneGroup.current.rotation.y = THREE.MathUtils.damp(
        sceneGroup.current.rotation.y,
        pointer.x * 0.22,
        3,
        delta
      );
    }

    if (energyGroup.current) {
      energyGroup.current.rotation.z += delta * 0.07;
      energyGroup.current.rotation.y =
        Math.sin(state.clock.elapsedTime * 0.35) * 0.08;
    }
  });

  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 5, 5]} intensity={1.7} />
      <pointLight position={[-3, 2, 3]} color={themeColor} intensity={2} />
      <pointLight position={[3, -2, 3]} color={themeColor} intensity={1.2} />

      <SpaceStars />

      <group ref={sceneGroup}>
        <mesh scale={[1.5, 1.8, 0.7]} position={[0, 0, -0.5]}>
          <sphereGeometry args={[1, 48, 48]} />
          <meshBasicMaterial
            color={themeColor}
            transparent
            opacity={0.055}
            side={THREE.BackSide}
          />
        </mesh>

        <mesh scale={[1.03, 1.42, 0.8]}>
          <torusGeometry args={[0.91, 0.055, 16, 128]} />
          <meshStandardMaterial
            color="#D5F5FF"
            emissive={themeColor}
            emissiveIntensity={2.5}
            metalness={0.8}
            roughness={0.16}
          />
        </mesh>

        <mesh rotation={[0, 0, Math.PI * 0.08]} scale={[1.15, 1.55, 0.8]}>
          <torusGeometry args={[0.91, 0.012, 8, 128]} />
          <meshBasicMaterial
            color={themeColor}
            transparent
            opacity={0.75}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        <VortexCore color={themeColor} />

        <group ref={energyGroup}>
          {portalColors.map((color, index) => (
            <EnergyRing
              key={color}
              color={color}
              radius={1.12 + index * 0.105}
              thickness={0.012 + (index % 2) * 0.008}
              rotation={[
                0.35 + index * 0.19,
                0.25 + index * 0.23,
                index * 0.48,
              ]}
              speed={index % 2 === 0 ? 0.2 : -0.16}
              opacity={0.65}
            />
          ))}
        </group>

        <EnergyParticles color={themeColor} />

        {crystals.map((crystal, index) => (
          <Crystal key={index} {...crystal} />
        ))}

        {portalColors.map((color, index) => (
          <Float
            key={color}
            speed={1.5 + index * 0.2}
            floatIntensity={0.7}
          >
            <mesh
              position={[
                Math.cos(index * 1.25) * 2.25,
                Math.sin(index * 1.25) * 1.65,
                0.35,
              ]}
            >
              <sphereGeometry args={[0.045, 16, 16]} />
              <meshBasicMaterial
                color={color}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          </Float>
        ))}
      </group>
    </>
  );
}

/* -----------------------------------------
   INTERACTIVE PORTAL CONTAINER
----------------------------------------- */

function CosmicPortal({
  themeColor,
  reducedMotion,
}: {
  themeColor: string;
  reducedMotion: boolean;
}) {
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();

    setPointer({
      x: ((event.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((event.clientY - rect.top) / rect.height - 0.5) * 2,
    });
  }

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setPointer({ x: 0, y: 0 })}
      className="relative mx-auto aspect-[1.1] w-full max-w-[690px] overflow-hidden"
    >
      <div
        className="pointer-events-none absolute inset-[12%] rounded-full blur-[95px] transition-all duration-1000"
        style={{ backgroundColor: `${themeColor}45` }}
      />

      <div
        className="pointer-events-none absolute inset-[23%] rounded-full blur-[70px] transition-all duration-1000"
        style={{ backgroundColor: `${themeColor}30` }}
      />

      <div
        className="pointer-events-none absolute inset-[8%] rounded-full border transition-colors duration-1000"
        style={{ borderColor: `${themeColor}50` }}
      />

      <div
        className="pointer-events-none absolute inset-[17%] rounded-full border border-dashed transition-colors duration-1000"
        style={{ borderColor: `${themeColor}45` }}
      />

      {!reducedMotion ? (
        <Canvas
          camera={{ position: [0, 0, 8.8], fov: 42 }}
          dpr={[1, 1.5]}
          gl={{ alpha: true, antialias: true }}
          onCreated={({ gl, scene }) => {
            gl.setClearColor(0x000000, 0);
            scene.background = null;
          }}
        >
          <PortalScene themeColor={themeColor} pointer={pointer} />
        </Canvas>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="relative flex h-64 w-48 items-center justify-center rounded-[50%] border-2"
            style={{
              borderColor: themeColor,
              boxShadow: `0 0 80px ${themeColor}55`,
            }}
          >
            <div
              className="absolute inset-3 rounded-[50%] border"
              style={{ borderColor: `${themeColor}80` }}
            />
            <span className="font-display text-5xl text-white">
              IET<span style={{ color: themeColor }}>.</span>
            </span>
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div
          className="flex h-24 w-24 items-center justify-center rounded-full border bg-[#07111D]/80 backdrop-blur-md transition-all duration-700"
          style={{
            borderColor: `${themeColor}90`,
            boxShadow: `0 0 85px ${themeColor}55`,
          }}
        >
          <span className="font-display text-4xl font-medium tracking-[-0.08em] text-white sm:text-5xl">
            IET<span style={{ color: themeColor }}>.</span>
          </span>
        </div>
      </div>

      {[
        "left-[12%] top-[24%]",
        "right-[13%] top-[22%]",
        "bottom-[19%] left-[20%]",
        "bottom-[18%] right-[20%]",
      ].map((position, index) => (
        <div
          key={index}
          className={`pointer-events-none absolute ${position} h-2 w-2 rounded-full transition-all duration-700`}
          style={{
            backgroundColor: themeColor,
            boxShadow: `0 0 25px ${themeColor}`,
          }}
        />
      ))}
    </div>
  );
}

/* -----------------------------------------
   MAIN JOIN PAGE
----------------------------------------- */

export default function JoinPage() {
  const [activeClub, setActiveClub] = useState<string | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 50, y: 50 });
  const [reducedMotion, setReducedMotion] = useState(false);

  const themeColor = activeClub
    ? clubColors[activeClub] ?? defaultTheme
    : defaultTheme;

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    setReducedMotion(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  function handleCardPointerMove(event: React.PointerEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();

    setMousePosition({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    });
  }

  const pageStyle = {
    "--club-theme": themeColor,
  } as React.CSSProperties;

  return (
    <main
      style={pageStyle}
      className="relative min-h-screen overflow-x-clip bg-transparent pb-24 pt-28 text-[#F4F5F6] transition-colors duration-700 sm:pt-32"
    >
      {/* PAGE-WIDE COLOUR ATMOSPHERE */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* LEFT ATMOSPHERE */}
        <div
          className="absolute -left-[20%] top-[5%] h-[900px] w-[85%] rounded-full transition-colors duration-1000"
          style={{
            backgroundColor: `${themeColor}20`,
            maskImage: "radial-gradient(ellipse at center, black 0%, transparent 70%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at center, black 0%, transparent 70%)",
          }}
        />

        {/* RIGHT ATMOSPHERE */}
        <div
          className="absolute -right-[25%] top-[35%] h-[1000px] w-[85%] rounded-full transition-colors duration-1000"
          style={{
            backgroundColor: `${themeColor}1C`,
            maskImage: "radial-gradient(ellipse at center, black 0%, transparent 70%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at center, black 0%, transparent 70%)",
          }}
        />

        {/* LOWER ATMOSPHERE */}
        <div
          className="absolute left-[10%] top-[75%] h-[750px] w-[85%] rounded-full transition-colors duration-1000"
          style={{
            backgroundColor: `${themeColor}18`,
            maskImage: "radial-gradient(ellipse at center, black 0%, transparent 70%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at center, black 0%, transparent 70%)",
          }}
        />

        {/* SUBTLE SPACE TEXTURE */}
        <div className="absolute inset-0 opacity-[0.12] [background-image:radial-gradient(rgba(255,255,255,0.4)_0.7px,transparent_0.7px)] [background-size:34px_34px]" />
      </div>

      <div className="relative z-[2] mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
        {/* HERO */}
        <section className="grid min-h-[690px] items-center gap-4 lg:grid-cols-[1.02fr_0.98fr]">
          <div className="relative z-10">
            <Reveal reducedMotion={reducedMotion}>
              <div
                className="mb-8 inline-flex items-center gap-3 rounded-full border px-4 py-2 transition-all duration-700"
                style={{
                  borderColor: `${themeColor}70`,
                  backgroundColor: `${themeColor}18`,
                  boxShadow: `0 0 35px ${themeColor}20`,
                }}
              >
                <span
                  className="relative flex h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: themeColor,
                    boxShadow: `0 0 14px ${themeColor}`,
                  }}
                />

                <span
                  className="text-[10px] font-semibold uppercase tracking-[0.25em] transition-colors duration-700 sm:text-xs"
                  style={{ color: themeColor }}
                >
                  IET · Find your community
                </span>
              </div>
            </Reveal>

            <Reveal delay={120} reducedMotion={reducedMotion}>
              <h1
               aria-label="Your people. Your universe."
               className="max-w-4xl font-display text-[clamp(3.5rem,8vw,7.5rem)] font-semibold leading-[0.94] tracking-[-0.075em]"
             >
               <span className="join-hero-title-line">
                 <SpringLetters
                   text="Your people."
                   reducedMotion={reducedMotion}
                 />
               </span>

               <br />

               <span className="join-hero-title-line">
                 <span
                   className="join-hero-universe"
                   style={{ color: themeColor }}
                 >
                   <span className="join-hero-letters">
                     <SpringLetters
                       text="Your universe."
                       gradient={`linear-gradient(90deg, ${themeColor} 0%, #FFFFFF 100%)`}
                       delay={0.5}
                       reducedMotion={reducedMotion}
                     />
                   </span>

                   {!reducedMotion && (
                     <span
                       aria-hidden="true"
                       className="join-hero-underline"
                       style={{ backgroundColor: themeColor }}
                     />
                   )}
                 </span>
               </span>
             </h1>
            </Reveal>

            <Reveal delay={250} reducedMotion={reducedMotion}>
              <p className="mt-9 max-w-xl text-base leading-8 text-white/55 sm:text-lg">
                There&apos;s more to college than classrooms. Find the
                people who share your curiosity, match your energy,
                and make every idea feel possible.
              </p>
            </Reveal>

            <Reveal delay={380} reducedMotion={reducedMotion}>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <a
                  href="#clubs"
                  className="group inline-flex min-h-14 items-center gap-4 rounded-full px-7 text-sm font-bold !text-[#07111A] transition-all duration-300 hover:-translate-y-1 hover:brightness-110"
                  style={{
                    backgroundColor: themeColor,
                    boxShadow: `0 10px 45px ${themeColor}45`,
                  }}
                >
                  Explore the clubs
                  <span className="text-lg transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
                    ↗
                  </span>
                </a>

                <span className="text-xs font-bold tracking-[0.12em] text-white/85">
                  05 communities · One campus
                </span>
              </div>
            </Reveal>

            <Reveal delay={500} reducedMotion={reducedMotion}>
              <div className="mt-16 flex items-center gap-5 border-t border-white/10 pt-6">
                <div className="flex -space-x-2">
                  {clubs.map((club) => (
                    <span
                      key={club.slug}
                      className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#050811] bg-[#111A25] text-sm"
                      style={{ color: clubColors[club.slug] }}
                    >
                      {club.symbol}
                    </span>
                  ))}
                </div>

                <p className="text-xs leading-5 text-white/45">
                  Five ways to explore.
                  <br />
                  Endless ways to belong.
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal
            delay={250}
            reducedMotion={reducedMotion}
            className="relative"
          >
            <CosmicPortal
              themeColor={themeColor}
              reducedMotion={reducedMotion}
            />

            <p
              className="mt-1 text-center text-[10px] font-bold uppercase tracking-[0.3em] transition-colors duration-700"
              style={{ color: `${themeColor}CC` }}
            >
              Different passions. One IET.
            </p>
          </Reveal>
        </section>

        {/* TICKER */}
        <div className="relative my-20 overflow-hidden py-5">
          <div
            className={`flex w-max items-center gap-8 whitespace-nowrap ${
              reducedMotion ? "" : "animate-[marquee_28s_linear_infinite]"
            }`}
          >
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="flex items-center gap-8">
                {["CREATE", "COMPETE", "DISCOVER", "CONNECT", "BELONG"].map(
                  (word) => (
                    <span
                      key={`${item}-${word}`}
                      className="font-display text-sm font-bold tracking-[0.3em] text-white/85 sm:text-base"
                    >
                      {word}
                      <span
                        className="ml-8 transition-colors duration-700"
                        style={{ color: themeColor }}
                      >
                        ✳
                      </span>
                    </span>
                  )
                )}
              </div>
            ))}
          </div>
        </div>

        {/* CLUB DIRECTORY */}
        <section id="clubs" className="scroll-mt-28 pt-10">
          <Reveal reducedMotion={reducedMotion}>
            <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p
                  className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] transition-colors duration-700"
                  style={{ color: themeColor }}
                >
                  01 / Choose your world
                </p>

                <h2 className="font-display text-4xl font-semibold tracking-[-0.055em] sm:text-6xl">
                  Find your{" "}
                  <span
                    className="transition-colors duration-700"
                    style={{
                      color: themeColor,
                      textShadow: `0 0 35px ${themeColor}55`,
                    }}
                  >
                    thing.
                  </span>
                </h2>
              </div>

              <p className="max-w-sm text-sm leading-7 text-white/45">
                Every club has its own rhythm. Explore what each one
                is about, then follow the curiosity.
              </p>
            </div>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {clubs.map((club, index) => {
              const color = clubColors[club.slug] ?? defaultTheme;
              const isActive = activeClub === club.slug;

              return (
                <Reveal
                  key={club.slug}
                  delay={index * 80}
                  reducedMotion={reducedMotion}
                >
                  <article
                    onMouseEnter={() => setActiveClub(club.slug)}
                    onFocus={() => setActiveClub(club.slug)}
                    onPointerMove={handleCardPointerMove}
                    className="group relative flex h-full min-h-[365px] flex-col overflow-hidden rounded-[26px] border bg-[#080F1B]/90 p-7 transition-all duration-500 hover:-translate-y-2 sm:p-7"
                    style={{
                      borderColor: isActive ? `${color}CC` : "#FFFFFF17",
                      backgroundImage: isActive
                        ? `radial-gradient(circle at ${mousePosition.x}% ${mousePosition.y}%, ${color}45, transparent 68%)`
                        : undefined,
                      boxShadow: isActive
                        ? `0 15px 80px -20px ${color}85, inset 0 0 35px ${color}15`
                        : "none",
                    }}
                  >
                    <div
                      className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-[0.08] blur-3xl transition-all duration-700 group-hover:scale-150 group-hover:opacity-30"
                      style={{ backgroundColor: color }}
                    />

                    <div
                      className="pointer-events-none absolute -right-10 top-14 h-32 w-32 rounded-full border opacity-0 transition-all duration-700 group-hover:scale-125 group-hover:opacity-30"
                      style={{ borderColor: color }}
                    />

                    <div className="relative flex items-start justify-between">
                      <span
                        className="flex h-16 w-16 items-center justify-center rounded-2xl border text-3xl transition duration-500 group-hover:rotate-[-8deg] group-hover:scale-110"
                        style={{
                          color,
                          borderColor: `${color}75`,
                          backgroundColor: `${color}20`,
                          boxShadow: isActive
                            ? `0 0 45px ${color}45`
                            : "none",
                        }}
                      >
                        {club.symbol}
                      </span>

                      <span className="font-mono text-[10px] tracking-widest text-white/30">
                        CLUB / {club.number}
                      </span>
                    </div>

                    <div className="relative mt-auto pt-14">
                      <p
                        className="mb-3 text-[10px] font-semibold uppercase tracking-[0.23em]"
                        style={{ color }}
                      >
                        {club.tagline}
                      </p>

                      <h3 className="font-display text-2xl font-semibold tracking-tight text-white">
                        {club.name}
                      </h3>

                      <p className="mt-4 text-sm leading-7 text-white/50">
                        {club.description}
                      </p>

                      <div className="mt-7 flex items-center justify-between border-t border-white/[0.09] pt-5">
                        <Link
                          href={`/clubs/${club.slug}`}
                          className="inline-flex items-center gap-2 text-xs font-semibold transition-all duration-300 hover:gap-4"
                          style={{ color }}
                        >
                          Explore world <span>↗</span>
                        </Link>

                        <span
                          className="flex h-8 w-8 items-center justify-center rounded-full border text-sm transition duration-300 group-hover:rotate-45"
                          style={{
                            borderColor: isActive ? color : "#FFFFFF22",
                            color: isActive ? color : "#FFFFFF70",
                          }}
                        >
                          ↗
                        </span>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* APPLICATION CTA */}
        <Reveal reducedMotion={reducedMotion}>
          <section
            className="group relative mt-32 overflow-hidden rounded-[32px] border bg-[#071321]/90 px-7 py-16 transition-all duration-700 sm:px-14 sm:py-20"
            style={{
              borderColor: `${themeColor}90`,
              boxShadow: `0 15px 80px -35px ${themeColor}65`,
            }}
          >
            <div
              className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full blur-[100px] transition-all duration-1000"
              style={{ backgroundColor: `${themeColor}45` }}
            />

            <div
              className="pointer-events-none absolute -bottom-40 left-1/4 h-72 w-72 rounded-full blur-[100px] transition-all duration-1000"
              style={{ backgroundColor: `${themeColor}30` }}
            />

            <div className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:radial-gradient(rgba(255,255,255,0.7)_0.7px,transparent_0.7px)] [background-size:24px_24px]" />

            <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
              <div>
                <p
                  className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] transition-colors duration-700"
                  style={{ color: themeColor }}
                >
                  02 / Your next chapter
                </p>

                <h2 className="font-display text-4xl font-semibold leading-[1.05] tracking-[-0.06em] sm:text-6xl">
                  Don&apos;t just attend college.
                  <br />
                  <span
                    className="transition-colors duration-700"
                    style={{
                      color: themeColor,
                      textShadow: `0 0 35px ${themeColor}45`,
                    }}
                  >
                    Be part of it.
                  </span>
                </h2>
              </div>

              <div>
                <p className="max-w-xl text-sm leading-7 text-white/50 sm:text-base">
                  Found a club that feels like you? Take the first step.
                  Tell us what excites you and start your journey with
                  the IET community.
                </p>

                <Link
                  href="/join/apply"
                  className="group/button mt-9 inline-flex min-h-14 items-center gap-5 rounded-full px-8 text-sm font-bold !text-[#07111A] transition-all duration-300 hover:-translate-y-1 hover:brightness-110"
                  style={{
                    backgroundColor: themeColor,
                    boxShadow: `0 10px 50px ${themeColor}55`,
                  }}
                >
                  Start your application
                  <span className="text-lg transition-transform group-hover/button:translate-x-1 group-hover/button:-translate-y-1">
                    ↗
                  </span>
                </Link>
              </div>
            </div>

            <div className="pointer-events-none absolute bottom-[-65px] right-[-20px] hidden select-none font-display text-[280px] font-bold leading-none tracking-[-0.12em] text-white/[0.025] lg:block">
              IET
            </div>
          </section>
        </Reveal>

        {/* FOOTER */}
        <footer className="mt-20 flex flex-col justify-between gap-3 border-t border-white/[0.08] pt-7 text-[10px] uppercase tracking-[0.2em] text-white/30 sm:flex-row">
          <span>IET Clubs · Find your community</span>

          <a
            href="#clubs"
            className="transition-colors duration-500 hover:text-white"
            style={{ color: `${themeColor}CC` }}
          >
            Back to the clubs ↑
          </a>
        </footer>
      </div>

      <style jsx global>{`
        @keyframes marquee {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-50%);
          }
        }

        @keyframes underline {
          from {
            transform: scaleX(0);
          }
          to {
            transform: scaleX(1);
          }
        }

        @keyframes join-star-twinkle {
          0%,
          100% {
            opacity: 0.2;
            transform: translate3d(0, 0, 0) scale(0.8);
          }

          25% {
            opacity: 0.65;
            transform: translate3d(
              calc(var(--drift-x) * 0.35),
              calc(var(--drift-y) * 0.35),
              0
            ) scale(1);
          }

          50% {
            opacity: 1;
            transform: translate3d(
              calc(var(--drift-x) * 0.7),
              calc(var(--drift-y) * 0.7),
              0
            ) scale(1.2);
          }

          75% {
            opacity: 0.55;
            transform: translate3d(
              var(--drift-x),
              var(--drift-y),
              0
            ) scale(0.9);
          }
        }

        .join-twinkle-star {
          animation-name: join-star-twinkle;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
          will-change: opacity, transform;
        }

        /* LETTER-BY-LETTER HERO EFFECT */
        .join-hero-title-line {
          display: inline-block;
        }

        .join-hero-universe {
          position: relative;
          display: inline-block;
          white-space: nowrap;
        }

        .join-hero-letters {
          display: inline-block;
        }

        .join-hero-underline {
          position: absolute;
          left: 0;
          bottom: -0.08em;
          width: 100%;
          height: 3px;
          transform: scaleX(0);
          transform-origin: left center;
          animation: underline 1.2s ease-out 1.4s both;
        }

        .join-hero-letter {
          display: inline-block;
          padding: 0 0.06em 0.16em;
          margin: 0 -0.06em -0.16em;
          animation: join-letter-in 850ms var(--d, 0ms)
            cubic-bezier(0.2, 0.8, 0.2, 1) both;
          transition:
            translate 500ms cubic-bezier(0.34, 1.56, 0.64, 1),
            rotate 500ms cubic-bezier(0.34, 1.56, 0.64, 1),
            color 250ms ease;
        }

        .join-hero-letter:hover {
          translate: 0 -0.11em;
          rotate: -5deg;
          color: #80d8ff;
        }

        @keyframes join-letter-in {
          from {
            opacity: 0;
            transform: translateY(0.45em) rotate(6deg);
            filter: blur(8px);
          }

          to {
            opacity: 1;
            transform: translateY(0) rotate(0deg);
            filter: blur(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .join-twinkle-star {
            animation: none !important;
            opacity: 0.7;
            transform: none;
          }

          .join-hero-letter {
            animation: none !important;
            transition: none !important;
          }

          .join-hero-letter:hover {
            translate: none;
            rotate: none;
          }

          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </main>
  );
}
