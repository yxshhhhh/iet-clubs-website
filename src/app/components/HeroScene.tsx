
"use client";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { useRef, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Canvas,
  useFrame,
  useThree,
} from "@react-three/fiber";
import { Center, Float, useGLTF } from "@react-three/drei";
import * as THREE from "three";

const clubs = [
  { name: "Technical", href: "/clubs/technical", color: "#80D8FF" },
  { name: "Sports", href: "/clubs/sports", color: "#FFB86B" },
  { name: "Media", href: "/clubs/media", color: "#FF8EAA" },
  { name: "Literature", href: "/clubs/literature", color: "#C5A3FF" },
  { name: "Cultural", href: "/clubs/cultural", color: "#8DE4B0" },
];


function TechnicalSculpture() {
  const { scene } = useGLTF(
    "/models/technical/technical-world-light.glb"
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
          0,
          0,
          canvas.width,
          canvas.height
        );

        for (let i = 0; i < pixels.data.length; i += 4) {
          const r = pixels.data[i];
          const g = pixels.data[i + 1];
          const b = pixels.data[i + 2];

          const isCyan =
            b > 90 &&
            g > 75 &&
            b > r * 1.25 &&
            g > r * 1.2;

          const strength = isCyan ? Math.max(g, b) : 0;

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

        material.emissive = new THREE.Color("#35DFFF");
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
      <primitive object={model} />
    </Center>
  );
}



function SportsSculpture() {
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
          0,
          0,
          canvas.width,
          canvas.height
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

          const strength = isAmber
            ? Math.max(r, g)
            : 0;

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
      <primitive object={model} />
    </Center>
  );
}


function MediaSculpture() {
  const { scene } = useGLTF(
    "/models/media/media-world-test.glb"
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
          0,
          0,
          canvas.width,
          canvas.height
        );

        for (let i = 0; i < pixels.data.length; i += 4) {
          const r = pixels.data[i];
          const g = pixels.data[i + 1];
          const b = pixels.data[i + 2];

          const isPink =
            r > 100 &&
            b > 65 &&
            r > g * 1.2 &&
            b > g * 1.1;

          const strength = isPink
            ? Math.max(r, b)
            : 0;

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

        material.emissive = new THREE.Color("#FF5C9A");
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
      <primitive object={model} />
    </Center>
  );
}




function LiteratureSculpture() {
  const { scene } = useGLTF(
    "/models/literature/literature-world-test.glb"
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
          0,
          0,
          canvas.width,
          canvas.height
        );

        for (let i = 0; i < pixels.data.length; i += 4) {
          const r = pixels.data[i];
          const g = pixels.data[i + 1];
          const b = pixels.data[i + 2];

          const isPurple =
            b > 75 &&
            r > 65 &&
            b > g * 1.15 &&
            r > g * 1.1;

          const strength = isPurple
            ? Math.max(r, b)
            : 0;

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

        material.emissive = new THREE.Color("#B58AFF");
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
      <primitive object={model} />
    </Center>
  );
}


function CulturalSculpture() {
  const { scene } = useGLTF(
    "/models/cultural/cultural-world-test.glb"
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
          0,
          0,
          canvas.width,
          canvas.height
        );

        for (let i = 0; i < pixels.data.length; i += 4) {
          const r = pixels.data[i];
          const g = pixels.data[i + 1];
          const b = pixels.data[i + 2];

          const isMintGreen =
            g > 85 &&
            g > r * 1.1 &&
            g > b * 0.9 &&
            b > 55;

          const strength = isMintGreen ? g : 0;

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

        material.emissive = new THREE.Color("#65E6A6");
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
      <primitive object={model} />
    </Center>
  );
}



type FadeMaterialState = {
  material: THREE.Material;
  baseOpacity: number;
  baseTransparent: boolean;
  baseDepthWrite: boolean;
};

function smoothStep(edge0: number, edge1: number, value: number) {
  const t = THREE.MathUtils.clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function RotatingSculpture({
  position,
  clubName,
  index,
  progressRef,
  children,
}: {
  position: [number, number, number];
  clubName: string;
  index: number;
  progressRef: { current: number };
  children: React.ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  const router = useRouter();
  const { size } = useThree();

  useFrame(({ clock }, delta) => {
    const root = group.current;
    if (!root) return;

    const progress = progressRef.current;
    const compact = size.width < 640;
    const focalX = compact ? 0.55 : 2.05;
    const slideSpacing = compact ? 5.8 : 8.5;
    const focusedScale = compact ? 1.72 : 2.18;

    let targetX: number;
    let targetY: number;
    let targetZ: number;
    let targetScale: number;
    let targetOpacity: number;
    let relativeDistance = 0;

    if (progress < 0) {
      // Ease out of the opening constellation and bring Technical forward first.
      // The negative progress range (-1 to 0) is the introductory transition.
      const introBlend = THREE.MathUtils.clamp(progress + 1, 0, 1);
      const destinationX = focalX + index * slideSpacing;

      targetX = THREE.MathUtils.lerp(position[0], destinationX, introBlend);
      targetY = THREE.MathUtils.lerp(
        position[1] + Math.sin(clock.elapsedTime * 1.2 + index) * 0.055,
        0.05,
        introBlend,
      );
      targetZ = THREE.MathUtils.lerp(position[2], 0.2, introBlend);
      targetScale = index === 0
        ? THREE.MathUtils.lerp(1.16, focusedScale, introBlend)
        : THREE.MathUtils.lerp(1.16, focusedScale * 0.68, introBlend);
      targetOpacity = index === 0
        ? 1
        : 1 - smoothStep(0.04, 1, introBlend);
    } else {
      // Follow the fractional scroll progress. Adjacent islands travel apart,
      // cross-fade, and reverse direction naturally when the user scrolls up.
      relativeDistance = index - progress;
      const absoluteDistance = Math.abs(relativeDistance);
      const distanceBlend = THREE.MathUtils.clamp(absoluteDistance, 0, 1);

      targetX = focalX + relativeDistance * slideSpacing;
      targetY = 0.05 + THREE.MathUtils.clamp(relativeDistance, -1, 1) * 0.12;
      targetZ = 0.2 - distanceBlend * 0.45;
      targetScale = focusedScale - distanceBlend * (compact ? 0.54 : 0.72);
      targetOpacity = 1 - smoothStep(0.3, 1.02, absoluteDistance);
    }

    // Smooth both transform and opacity so quick wheel/trackpad movement does
    // not cause an island to pop, snap, or vanish in a single frame.
    const nextOpacity = THREE.MathUtils.damp(
      typeof root.userData.visualOpacity === "number"
        ? root.userData.visualOpacity
        : 1,
      targetOpacity,
      8,
      delta,
    );
    root.userData.visualOpacity = nextOpacity;

    root.position.x = THREE.MathUtils.damp(root.position.x, targetX, 6, delta);
    root.position.y = THREE.MathUtils.damp(root.position.y, targetY, 6, delta);
    root.position.z = THREE.MathUtils.damp(root.position.z, targetZ, 6, delta);

    const scale = THREE.MathUtils.damp(root.scale.x, targetScale, 6, delta);
    root.scale.setScalar(scale);

    const targetRotationY = progress < 0
      ? 0
      : THREE.MathUtils.clamp(relativeDistance, -1, 1) * -0.16;
    const targetRotationZ = progress < 0
      ? 0
      : THREE.MathUtils.clamp(relativeDistance, -1, 1) * 0.035;
    root.rotation.y = THREE.MathUtils.damp(root.rotation.y, targetRotationY, 5, delta);
    root.rotation.z = THREE.MathUtils.damp(root.rotation.z, targetRotationZ, 5, delta);

    // Cache cloned model materials once, then only update their fade values.
    // The GLTF model helpers above clone materials, so these changes are local.
    let fadeMaterials = root.userData.fadeMaterials as FadeMaterialState[] | undefined;
    // A GLTF may still be resolving on the first frame; retry until meshes exist.
    if (!fadeMaterials?.length) {
      // Use a separate, definitely defined array inside the traversal callback.
      // TypeScript cannot safely narrow the outer optional variable in this callback.
      const collectedMaterials: FadeMaterialState[] = [];
      const seen = new Set<THREE.Material>();
      root.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        for (const material of materials) {
          if (seen.has(material)) continue;
          seen.add(material);
          collectedMaterials.push({
            material,
            baseOpacity: material.opacity,
            baseTransparent: material.transparent,
            baseDepthWrite: material.depthWrite,
          });
        }
      });
      fadeMaterials = collectedMaterials;
      root.userData.fadeMaterials = collectedMaterials;
    }

    for (const entry of fadeMaterials) {
      entry.material.opacity = entry.baseOpacity * nextOpacity;

      const shouldBeTransparent = entry.baseTransparent || nextOpacity < 0.999;
      if (entry.material.transparent !== shouldBeTransparent) {
        entry.material.transparent = shouldBeTransparent;
        entry.material.needsUpdate = true;
      }

      entry.material.depthWrite = nextOpacity < 0.999
        ? false
        : entry.baseDepthWrite;
    }

    const shouldBeVisible = targetOpacity > 0.002 || nextOpacity > 0.002;
    root.visible = shouldBeVisible;

    // During the journey, only the island close to the focus remains clickable.
    // The full opening constellation stays interactive before the transition.
    root.userData.interactive = progress < -0.82 || (
      progress >= 0 && Math.abs(relativeDistance) < 0.24 && nextOpacity > 0.8
    );
  });

  return (
    <group
      ref={group}
      position={position}
      scale={1.16}
      onClick={(event) => {
        event.stopPropagation();
        if (!group.current?.userData.interactive) return;
        router.push(
          clubs.find((club) => club.name === clubName)?.href ?? "/clubs",
        );
      }}
      onPointerOver={(event) => {
        if (!group.current?.userData.interactive) return;
        event.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      {children}
    </group>
  );
}

function ClubSculptures({
  progressRef,
}: {
  progressRef: { current: number };
}) {
  const sculptures = [
    {
      club: clubs[0],
      position: [0, 1.45, 0.05] as [number, number, number],
      model: <TechnicalSculpture />,
    },
    {
      club: clubs[1],
      position: [1.52, 0.58, 0.15] as [number, number, number],
      model: <SportsSculpture />,
    },
    {
      club: clubs[2],
      position: [0.95, -1.25, 0.2] as [number, number, number],
      model: <MediaSculpture />,
    },
    {
      club: clubs[3],
      position: [-0.95, -1.25, 0.1] as [number, number, number],
      model: <LiteratureSculpture />,
    },
    {
      club: clubs[4],
      position: [-1.52, 0.58, 0.1] as [number, number, number],
      model: <CulturalSculpture />,
    },
  ];

  return (
    <>
      {sculptures.map(({ club, position, model }, index) => (
        
    <Float
      key={club.name}
      speed={1.8}
      rotationIntensity={club.name === "Technical" ? 0 : 0.65}
      floatIntensity={0.55}
    >
      <RotatingSculpture
        position={position}
        clubName={club.name}
        index={index}
        progressRef={progressRef}
      >
        {model}
      </RotatingSculpture>
    </Float>
    
        ))}
      </>
  );
}




export function SpaceStars() {
  const starsRef = useRef<THREE.Group>(null);

  // Stable particle positions, per-star twinkle phases, and vertex colours.
  const { starGeometry, orangeGeometry } = useMemo(() => {
    const createGeometry = (
      count: number,
      width: number,
      height: number,
      seedStart: number,
    ) => {
      const positions = new Float32Array(count * 3);
      const phases = new Float32Array(count);
      const colors = new Float32Array(count * 3);
      let seed = seedStart;

      const random = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };

      for (let i = 0; i < count; i++) {
        const offset = i * 3;
        positions[offset] = (random() - 0.5) * width;
        positions[offset + 1] = (random() - 0.5) * height;
        positions[offset + 2] = -4 - random() * 9;
        phases[i] = random() * Math.PI * 2;
        colors[offset] = 1;
        colors[offset + 1] = 1;
        colors[offset + 2] = 1;
      }

      const geometry = new THREE.BufferGeometry();
      const positionAttribute = new THREE.BufferAttribute(positions, 3);
      positionAttribute.setUsage(THREE.DynamicDrawUsage);
      const colorAttribute = new THREE.BufferAttribute(colors, 3);
      colorAttribute.setUsage(THREE.DynamicDrawUsage);

      geometry.setAttribute("position", positionAttribute);
      geometry.setAttribute("color", colorAttribute);
      geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
      geometry.userData.basePositions = positions.slice();

      return geometry;
    };

    return {
      starGeometry: createGeometry(200, 40, 28, 71423),
      orangeGeometry: createGeometry(200, 38, 26, 92817),
    };
  }, []);

  // Procedural 4-point star sprite with a bright centre and restrained rays.
  // DataTexture avoids DOM/canvas access and keeps this safe for Next.js rendering.
  const starTexture = useMemo(() => {
    const textureSize = 64;
    const data = new Uint8Array(textureSize * textureSize * 4);
    const center = (textureSize - 1) / 2;

    for (let y = 0; y < textureSize; y++) {
      for (let x = 0; x < textureSize; x++) {
        const dx = (x - center) / center;
        const dy = (y - center) / center;
        const radius = Math.sqrt(dx * dx + dy * dy);

        const core = Math.exp(-radius * radius * 170);
        const halo = Math.exp(-radius * radius * 13) * 0.09;
        const horizontalRay = Math.exp(-Math.abs(dy) * 34) * Math.exp(-Math.abs(dx) * 3.2) * 0.35;
        const verticalRay = Math.exp(-Math.abs(dx) * 34) * Math.exp(-Math.abs(dy) * 3.2) * 0.35;
        const diagonalFade = Math.exp(-radius * radius * 3.5);
        const alpha = Math.min(
          1,
          core + halo + (horizontalRay + verticalRay) * diagonalFade,
        );
        const offset = (y * textureSize + x) * 4;

        data[offset] = 255;
        data[offset + 1] = 255;
        data[offset + 2] = 255;
        data[offset + 3] = Math.round(alpha * 255);
      }
    }

    const texture = new THREE.DataTexture(
      data,
      textureSize,
      textureSize,
      THREE.RGBAFormat,
    );
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;

    return texture;
  }, []);

  useFrame(({ clock }) => {
    const group = starsRef.current;
    if (!group) return;

    const time = clock.elapsedTime;
    const animatedGeometries = new Set<THREE.BufferGeometry>();

    for (const child of group.children) {
      if (!(child instanceof THREE.Points)) continue;

      const geometry = child.geometry;
      // Glow and centre layers share the same geometry; update it once per frame.
      if (animatedGeometries.has(geometry)) continue;
      animatedGeometries.add(geometry);

      const positions = geometry.getAttribute("position") as THREE.BufferAttribute;
      const phases = geometry.getAttribute("aPhase") as THREE.BufferAttribute;
      const colors = geometry.getAttribute("color") as THREE.BufferAttribute;
      const basePositions = geometry.userData.basePositions as Float32Array | undefined;
      if (!basePositions) continue;

      const isOrange = geometry === orangeGeometry;

      for (let i = 0; i < positions.count; i++) {
        const offset = i * 3;
        const phase = phases.getX(i);

        // Tiny independent drift; the field itself never rotates.
        positions.setXYZ(
          i,
          basePositions[offset] + Math.sin(time * 0.22 + phase) * 0.035,
          basePositions[offset + 1] + Math.sin(time * 0.18 + phase * 1.4) * 0.05,
          basePositions[offset + 2] + Math.sin(time * 0.11 + phase * 0.7) * 0.012,
        );

        // Each star twinkles independently and never disappears completely.
        const frequency = isOrange ? 1.15 : 1.7;
        const brightness = 1 + 10 * (0.5 + 0.5 * Math.sin(time * 0.85 + phase));
        colors.setXYZ(i, brightness, brightness, brightness);
      }

      positions.needsUpdate = true;
      colors.needsUpdate = true;
    }
  });

  return (
    <group ref={starsRef}>
      {/* Faint blue-white glow */}
      <points geometry={starGeometry} renderOrder={1} frustumCulled={false}>
        <pointsMaterial
          map={starTexture}
          color="#78BFFF"
          size={0.16}
          sizeAttenuation
          transparent
          opacity={0.14}
          vertexColors
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </points>

      {/* Small, crisp four-point star centres */}
      <points geometry={starGeometry} renderOrder={2} frustumCulled={false}>
        <pointsMaterial
          map={starTexture}
          color="#F4FAFF"
          size={0.085}
          sizeAttenuation
          transparent
          opacity={0.92}
          vertexColors
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </points>

      {/* A small number of warm-orange stars */}
      <points geometry={orangeGeometry} renderOrder={1} frustumCulled={false}>
        <pointsMaterial
          map={starTexture}
          color="#FF9C52"
          size={0.13}
          sizeAttenuation
          transparent
          opacity={0.12}
          vertexColors
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </points>
      <points geometry={orangeGeometry} renderOrder={2} frustumCulled={false}>
        <pointsMaterial
          map={starTexture}
          color="#FFD0A1"
          size={0.075}
          sizeAttenuation
          transparent
          opacity={0.82}
          vertexColors
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </points>
    </group>
  );
}

function Scene({
  progressRef,
}: {
  progressRef: { current: number };
}) {
  return (
    <>
      <ambientLight intensity={1.2} />
      <directionalLight position={[4, 5, 4]} intensity={2.2} />
      <pointLight position={[-3, 2, 2]} intensity={1.5} color="#C7D8FF" />
      <pointLight position={[2, -2, 3]} intensity={1.1} color="#C5F0DE" />
      <SpaceStars />
      <ClubSculptures progressRef={progressRef} />
    </>
  );
}

export default function HeroScene({
  progressRef,
}: {
  progressRef: { current: number };
}) {
  return (
    <div
      className="pointer-events-auto relative h-full min-h-[340px] w-full sm:min-h-[430px] lg:min-h-[540px]"
      role="group"
      aria-label="Interactive 3D sculptures representing the five IET clubs"
    >
      <Canvas
        camera={{ position: [0, 1, 8], fov: 42 }}
        dpr={1}
        gl={{ alpha: true, antialias: true }}
        onCreated={({ gl, scene }) => {
          gl.setClearColor(0x000000, 0);
          scene.background = null;
        }}
        fallback={
          <p className="p-6 text-sm text-neutral-600">
            Your browser could not display the 3D scene.
          </p>
        }
      >
        <Scene progressRef={progressRef} />
        <EffectComposer>
         <Bloom
           intensity={0.6}
           luminanceThreshold={0.9}
           luminanceSmoothing={0.1}
           mipmapBlur
         />
       </EffectComposer> 
      </Canvas>

      <nav aria-label="Explore clubs" className="sr-only">
        {clubs.map((club) => (
          <Link
            key={club.name}
            href={club.href}
            className="focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-20 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Explore {club.name} Club
          </Link>
        ))}
      </nav>
    </div>
  );
}
