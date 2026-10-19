
"use client";

import { Canvas } from "@react-three/fiber";
import { Center, Clone, OrbitControls, useGLTF } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { useMemo } from "react";
import * as THREE from "three";

function SportsModel() {
  const { scene } = useGLTF(
    "/models/sports/sports-world-test.glb"
  );

  const model = useMemo(() => {
    const copy = scene.clone(true);

    copy.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;

      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];

      const updatedMaterials = materials.map((original) => {
        const material = original.clone();

        if (!(material instanceof THREE.MeshStandardMaterial)) {
          return material;
        }

        const baseMap = material.map;
        if (!baseMap?.image) return material;

        const image = baseMap.image as CanvasImageSource & {
          width: number;
          height: number;
        };

        const canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;

        const context = canvas.getContext("2d");
        if (!context) return material;

        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        const pixels = context.getImageData(
          0, 0, canvas.width, canvas.height
        );

        for (let i = 0; i < pixels.data.length; i += 4) {
          const r = pixels.data[i];
          const g = pixels.data[i + 1];
          const b = pixels.data[i + 2];

          const isAmber =
            r > 110 &&
            g > 45 &&
            r > g * 1.2 &&
            g > b * 1.15;

          const strength = isAmber ? Math.max(r, g) : 0;

          pixels.data[i] = strength;
          pixels.data[i + 1] = strength;
          pixels.data[i + 2] = strength;
          pixels.data[i + 3] = 255;
        }

        context.putImageData(pixels, 0, 0);

        const glowMap = new THREE.CanvasTexture(canvas);
        glowMap.colorSpace = THREE.NoColorSpace;
        glowMap.flipY = baseMap.flipY;
        glowMap.wrapS = baseMap.wrapS;
        glowMap.wrapT = baseMap.wrapT;
        glowMap.repeat.copy(baseMap.repeat);
        glowMap.offset.copy(baseMap.offset);
        glowMap.center.copy(baseMap.center);
        glowMap.rotation = baseMap.rotation;
        glowMap.needsUpdate = true;

        material.emissive = new THREE.Color("#FF9B35");
        material.emissiveMap = glowMap;
        material.emissiveIntensity = 0.9;
        material.needsUpdate = true;

        return material;
      });

      object.material = Array.isArray(object.material)
        ? updatedMaterials
        : updatedMaterials[0];
    });

    return copy;
  }, [scene]);

  return (
    <Center>
      <Clone object={model} />
    </Center>
  );
}

export default function SportsPreviewPage() {
  return (
    <main className="h-screen w-full bg-[#08090D] text-white">
      <div className="absolute left-6 top-6 z-10">
        <p className="text-xs uppercase tracking-[0.3em] text-orange-300">
          IET · 3D Model Lab
        </p>
        <h1 className="mt-2 text-2xl font-medium">
          Sports — Amber Glow
        </h1>
        <p className="mt-2 text-sm text-white/50">
          Drag to rotate · Scroll to zoom
        </p>
      </div>

      <Canvas
        camera={{ position: [0, 0.65, 2.8], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true }}
      >
        <color attach="background" args={["#08090D"]} />
        <ambientLight intensity={0.7} />
        <directionalLight position={[3, 4, 5]} intensity={2} />
        <pointLight position={[-2, 1, 2]} color="#FF9B35" intensity={2} />

        <SportsModel />

        <EffectComposer>
          <Bloom
            intensity={0.6}
            luminanceThreshold={0.9}
            luminanceSmoothing={0.1}
            mipmapBlur
          />
        </EffectComposer>

        <OrbitControls
          enablePan={false}
          minDistance={1.2}
          maxDistance={5}
          autoRotate
          autoRotateSpeed={0.5}
        />
      </Canvas>
    </main>
  );
}
