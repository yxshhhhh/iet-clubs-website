
"use client";

import { Canvas } from "@react-three/fiber";
import { SpaceStars } from "@/app/components/HeroScene";

export default function EventStarfield() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1]"
    >
      <Canvas
        camera={{ position: [0, 1, 8], fov: 42 }}
        dpr={1}
        gl={{ alpha: true, antialias: true }}
        onCreated={({ gl, scene }) => {
          gl.setClearColor(0x000000, 0);
          scene.background = null;
        }}
      >
        <SpaceStars />
      </Canvas>
    </div>
  );
}

