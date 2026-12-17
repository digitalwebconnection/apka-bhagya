import {
  Component,
  type ErrorInfo,
  type ReactNode,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Html,
  Sparkles,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";
import { useReducedMotion } from "framer-motion";

interface HeroAstroSceneProps {
  isMobile: boolean;
  isNight: boolean;
}

// 12 North Indian Kundli house coordinates in local chart space (-0.85..0.85)
const HOUSE_COORDS: Array<[number, number]> = [
  [0, 0.43], // 1: Lagna (top center diamond)
  [-0.43, 0.68], // 2: Top left
  [-0.68, 0.43], // 3: Left upper
  [-0.43, 0], // 4: Left center diamond
  [-0.68, -0.43], // 5: Left lower
  [-0.43, -0.68], // 6: Bottom left
  [0, -0.43], // 7: Bottom center diamond
  [0.43, -0.68], // 8: Bottom right
  [0.68, -0.43], // 9: Right lower
  [0.43, 0], // 10: Right center diamond
  [0.68, 0.43], // 11: Right upper
  [0.43, 0.68], // 12: Top right
];

const KUNDLI_PLANETS = [
  { label: "Su", color: "#f59e0b", initialHouse: 0 },
  { label: "Mo", color: "#f8fafc", initialHouse: 3 },
  { label: "Ma", color: "#ef4444", initialHouse: 9 },
  { label: "Me", color: "#10b981", initialHouse: 1 },
  { label: "Ju", color: "#eab308", initialHouse: 4 },
  { label: "Ve", color: "#fb7185", initialHouse: 6 },
  { label: "Sa", color: "#3b82f6", initialHouse: 10 },
  { label: "Ra", color: "#8b5cf6", initialHouse: 7 },
  { label: "Ke", color: "#a8a29e", initialHouse: 11 },
];

interface OrbitPlanetSpec {
  name: string;
  radius: number;
  orbitR: number;
  speed: number;
  angle: number;
  hasRing?: boolean;
  palette: {
    base: string;
    bandA: string;
    bandB: string;
    accent: string;
  };
}

const ORBITING_PLANETS: OrbitPlanetSpec[] = [
  {
    name: "Mercury",
    radius: 0.11,
    orbitR: 1.55,
    speed: 0.28,
    angle: 0.45,
    palette: {
      base: "#9c958d",
      bandA: "#78716a",
      bandB: "#bdb6ad",
      accent: "#57524c",
    },
  },
  {
    name: "Venus",
    radius: 0.15,
    orbitR: 1.55,
    speed: 0.28,
    angle: 3.6,
    palette: {
      base: "#e2a856",
      bandA: "#c4832d",
      bandB: "#f5d293",
      accent: "#fff1d0",
    },
  },
  {
    name: "Earth",
    radius: 0.17,
    orbitR: 1.85,
    speed: -0.22,
    angle: 0.85,
    palette: {
      base: "#1d63b8",
      bandA: "#2e8b57",
      bandB: "#5ba4e6",
      accent: "#ffffff",
    },
  },
  {
    name: "Mars",
    radius: 0.13,
    orbitR: 1.85,
    speed: -0.22,
    angle: 4.15,
    palette: {
      base: "#c9532b",
      bandA: "#943516",
      bandB: "#e37b52",
      accent: "#f2b89b",
    },
  },
  {
    name: "Moon",
    radius: 0.1,
    orbitR: 2.15,
    speed: 0.18,
    angle: 2.15,
    palette: {
      base: "#d4d6db",
      bandA: "#a3a7b0",
      bandB: "#f1f5f9",
      accent: "#7c818c",
    },
  },
  {
    name: "Jupiter",
    radius: 0.21,
    orbitR: 2.15,
    speed: 0.18,
    angle: 5.35,
    palette: {
      base: "#d6ac7e",
      bandA: "#a3643b",
      bandB: "#f0dec2",
      accent: "#c45e3b",
    },
  },
  {
    name: "Saturn",
    radius: 0.18,
    orbitR: 2.45,
    speed: -0.14,
    angle: 1.45,
    hasRing: true,
    palette: {
      base: "#dfc48e",
      bandA: "#b5965c",
      bandB: "#f5e7c6",
      accent: "#997c48",
    },
  },
  {
    name: "Rahu",
    radius: 0.14,
    orbitR: 2.45,
    speed: -0.14,
    angle: 3.05,
    palette: {
      base: "#5b4b8a",
      bandA: "#3d3163",
      bandB: "#8673b8",
      accent: "#c4b5fd",
    },
  },
  {
    name: "Ketu",
    radius: 0.14,
    orbitR: 2.45,
    speed: -0.14,
    angle: 4.75,
    palette: {
      base: "#2c7a8c",
      bandA: "#1d5463",
      bandB: "#5cb3c4",
      accent: "#bae6fd",
    },
  },
];

const ORBIT_RING_RADII = [1.55, 1.85, 2.15, 2.45];

function createPlanetTexture(spec: OrbitPlanetSpec): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = spec.palette.base;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const bandCount = spec.name === "Jupiter" || spec.name === "Saturn" ? 14 : 6;
  for (let i = 0; i < bandCount; i++) {
    const y = (i / bandCount) * canvas.height;
    const h = canvas.height / bandCount;
    ctx.fillStyle = i % 2 === 0 ? spec.palette.bandA : spec.palette.bandB;
    ctx.globalAlpha = spec.name === "Earth" ? 0.35 : 0.5;
    ctx.fillRect(0, y, canvas.width, h * 0.72);
  }

  ctx.globalAlpha = 0.55;
  for (let i = 0; i < 24; i++) {
    const x = ((i * 73) % 240) + 8;
    const y = ((i * 41) % 104) + 12;
    const rx = spec.name === "Earth" ? 10 + (i % 14) : 4 + (i % 8);
    const ry = spec.name === "Earth" ? 7 + (i % 10) : 3 + (i % 5);
    ctx.fillStyle = i % 3 === 0 ? spec.palette.accent : spec.palette.bandA;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (i * 0.4) % Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  if (spec.name === "Earth" || spec.name === "Venus") {
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      ctx.ellipse(
        (i * 37) % 240,
        (i * 19 + 14) % 110,
        22,
        4,
        0.1,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSaturnRingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 32;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0.0, "rgba(217, 190, 139, 0.0)");
  grad.addColorStop(0.2, "rgba(217, 190, 139, 0.65)");
  grad.addColorStop(0.42, "rgba(248, 232, 196, 0.9)");
  grad.addColorStop(0.58, "rgba(130, 108, 74, 0.25)");
  grad.addColorStop(0.76, "rgba(230, 206, 160, 0.85)");
  grad.addColorStop(0.94, "rgba(184, 155, 100, 0.45)");
  grad.addColorStop(1.0, "rgba(217, 190, 139, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

class ModelErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Fallback cleanly to the illustrated astrologer plane when /models/astrologer.glb is absent
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function AstrologerGLB() {
  const { scene } = useGLTF("/models/astrologer.glb");
  return <primitive object={scene} position={[0, -1.65, 0]} scale={1.15} />;
}

function createHaloTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 128);
  grad.addColorStop(0, "rgba(250, 204, 21, 0.55)");
  grad.addColorStop(0.45, "rgba(245, 158, 11, 0.22)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function AstrologerPlaneFallback({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const entranceRef = useRef(0);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      "/images/astrologer.webp",
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        setTexture(tex);
      },
      undefined,
      () => {
        // Fallback to .png if .webp is not present
        loader.load("/images/astrologer.png", (tex) => {
          if (!active) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          setTexture(tex);
        });
      },
    );
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  useFrame((_, delta) => {
    if (!meshRef.current || reducedMotion) return;
    entranceRef.current = Math.min(1, entranceRef.current + delta * 1.4);
    const ease = 1 - Math.pow(1 - entranceRef.current, 3);
    meshRef.current.position.y = THREE.MathUtils.lerp(-0.55, -0.1, ease);
  });

  if (!texture) return null;

  const imgData = texture.image as
    | { width?: number; height?: number }
    | undefined;
  const aspect =
    imgData?.width && imgData?.height ? imgData.width / imgData.height : 1;
  const planeHeight = 3.45;
  const planeWidth = planeHeight * aspect;

  return (
    <mesh ref={meshRef} position={[0, reducedMotion ? -0.1 : -0.55, 0]}>
      <planeGeometry args={[planeWidth, planeHeight]} />
      <meshBasicMaterial
        map={texture}
        transparent
        alphaTest={0.08}
        toneMapped={false}
      />
    </mesh>
  );
}

function AstrologerFocalPoint({
  reducedMotion,
  isNight,
}: {
  reducedMotion: boolean;
  isNight: boolean;
}) {
  const haloTex = useMemo(() => createHaloTexture(), []);

  useEffect(() => {
    return () => haloTex.dispose();
  }, [haloTex]);

  return (
    <group position={[0.85, 0, 0]}>
      {/* Soft gold rim glow behind the astrologer */}
      <mesh position={[0, 0.15, -0.35]}>
        <planeGeometry args={[4.6, 4.6]} />
        <meshBasicMaterial
          map={haloTex}
          transparent
          depthWrite={false}
          opacity={0.95}
        />
      </mesh>

      {/* Astrologer GLB (if present) or layered 3D-style illustrated plane */}
      <ModelErrorBoundary
        fallback={<AstrologerPlaneFallback reducedMotion={reducedMotion} />}
      >
        <Suspense
          fallback={<AstrologerPlaneFallback reducedMotion={reducedMotion} />}
        >
          <AstrologerGLB />
        </Suspense>
      </ModelErrorBoundary>

      {/* Glossy circular gold platform + halo ring underneath */}
      <group position={[0, -1.78, -0.08]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[1.22, 1.3, 0.09, 64]} />
          <meshPhysicalMaterial
            color={isNight ? "#1c1510" : "#fef3c7"}
            metalness={isNight ? 0.45 : 0.35}
            roughness={0.14}
            clearcoat={1}
            clearcoatRoughness={0.08}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <torusGeometry args={[1.24, 0.028, 24, 96]} />
          <meshPhysicalMaterial
            color="#d4af37"
            metalness={0.94}
            roughness={0.12}
            clearcoat={1}
            emissive="#f59e0b"
            emissiveIntensity={0.14}
          />
        </mesh>
      </group>
    </group>
  );
}

function ArmillaryZodiacWheel({ reducedMotion }: { reducedMotion: boolean }) {
  const outerRef = useRef<THREE.Group>(null);
  const midRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Group>(null);

  const spokes = useMemo(
    () => Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6),
    [],
  );

  useFrame((_, delta) => {
    if (reducedMotion) return;
    if (outerRef.current) outerRef.current.rotation.z += delta * 0.08;
    if (midRef.current) {
      midRef.current.rotation.z -= delta * 0.12;
    }
    if (innerRef.current) {
      innerRef.current.rotation.z += delta * 0.14;
    }
  });

  return (
    <group position={[0.85, 0.22, -1.45]} scale={0.74}>
      {/* Outer 12-house glossy gold zodiac wheel */}
      <group ref={outerRef}>
        <mesh>
          <torusGeometry args={[2.55, 0.045, 24, 128]} />
          <meshPhysicalMaterial
            color="#d4af37"
            metalness={0.95}
            roughness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.08}
            emissive="#f59e0b"
            emissiveIntensity={0.1}
          />
        </mesh>
        <mesh>
          <torusGeometry args={[2.18, 0.024, 20, 128]} />
          <meshPhysicalMaterial
            color="#eab308"
            metalness={0.92}
            roughness={0.16}
            clearcoat={1}
          />
        </mesh>
        {spokes.map((angle, i) => (
          <mesh
            key={i}
            position={[Math.cos(angle) * 2.36, Math.sin(angle) * 2.36, 0]}
            rotation={[0, 0, angle + Math.PI / 2]}
          >
            <cylinderGeometry args={[0.012, 0.012, 0.36, 12]} />
            <meshPhysicalMaterial
              color="#d4af37"
              metalness={0.95}
              roughness={0.14}
              clearcoat={1}
            />
          </mesh>
        ))}
      </group>

      {/* Middle tilted armillary gimbal ring */}
      <group ref={midRef} rotation={[0.45, 0.35, 0]}>
        <mesh>
          <torusGeometry args={[1.85, 0.028, 20, 96]} />
          <meshPhysicalMaterial
            color="#f59e0b"
            metalness={0.92}
            roughness={0.15}
            clearcoat={1}
            emissive="#fbbf24"
            emissiveIntensity={0.08}
          />
        </mesh>
      </group>

      {/* Inner fast-spinning armillary ring */}
      <group ref={innerRef} rotation={[-0.55, 0.2, 0]}>
        <mesh>
          <torusGeometry args={[1.45, 0.02, 16, 96]} />
          <meshPhysicalMaterial
            color="#d4af37"
            metalness={0.94}
            roughness={0.12}
            clearcoat={1}
          />
        </mesh>
      </group>
    </group>
  );
}

function Kundli3DChart({
  reducedMotion,
  isNight,
}: {
  reducedMotion: boolean;
  isNight: boolean;
}) {
  const chartGroupRef = useRef<THREE.Group>(null);
  const [planetHouses, setPlanetHouses] = useState<number[]>(() =>
    KUNDLI_PLANETS.map((p) => p.initialHouse),
  );
  const planetRefs = useRef<Array<THREE.Group | null>>([]);

  // Hop 2 planets to unoccupied houses smoothly every 3.2 seconds
  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      setPlanetHouses((prev) => {
        const next = [...prev];
        for (let i = 0; i < 2; i++) {
          const idx = Math.floor(Math.random() * next.length);
          const occupied = new Set(next);
          const freeHouses = Array.from({ length: 12 }, (_, h) => h).filter(
            (h) => !occupied.has(h),
          );
          if (freeHouses.length > 0) {
            next[idx] =
              freeHouses[Math.floor(Math.random() * freeHouses.length)];
          }
        }
        return next;
      });
    }, 3200);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  const frameShape = useMemo(() => {
    const outer = 0.94;
    const inner = 0.85;
    const s = new THREE.Shape();
    s.moveTo(-outer, -outer);
    s.lineTo(outer, -outer);
    s.lineTo(outer, outer);
    s.lineTo(-outer, outer);
    s.closePath();
    const hole = new THREE.Path();
    hole.moveTo(-inner, -inner);
    hole.lineTo(inner, -inner);
    hole.lineTo(inner, inner);
    hole.lineTo(-inner, inner);
    hole.closePath();
    s.holes.push(hole);
    return s;
  }, []);

  const diamondShape = useMemo(() => {
    const o = 0.86;
    const t = 0.81;
    const s = new THREE.Shape();
    s.moveTo(0, o);
    s.lineTo(o, 0);
    s.lineTo(0, -o);
    s.lineTo(-o, 0);
    s.closePath();
    const hole = new THREE.Path();
    hole.moveTo(0, t);
    hole.lineTo(t, 0);
    hole.lineTo(0, -t);
    hole.lineTo(-t, 0);
    hole.closePath();
    s.holes.push(hole);
    return s;
  }, []);

  useFrame((state, delta) => {
    if (!reducedMotion && chartGroupRef.current) {
      chartGroupRef.current.rotation.y =
        0.24 + Math.sin(state.clock.elapsedTime * 0.7) * 0.06;
    }
    // Smooth glide for planets hopping between houses
    KUNDLI_PLANETS.forEach((_, idx) => {
      const node = planetRefs.current[idx];
      if (!node) return;
      const [tx, ty] = HOUSE_COORDS[planetHouses[idx]];
      if (reducedMotion) {
        node.position.set(tx, ty, 0.09);
      } else {
        const step = Math.min(1, Math.min(delta, 0.05) * 3.5);
        node.position.x = THREE.MathUtils.lerp(node.position.x, tx, step);
        node.position.y = THREE.MathUtils.lerp(node.position.y, ty, step);
        node.position.z = 0.09;
      }
    });
  });

  return (
    <Float
      speed={reducedMotion ? 0 : 1.6}
      rotationIntensity={reducedMotion ? 0 : 0.12}
      floatIntensity={reducedMotion ? 0 : 0.25}
    >
      <group
        ref={chartGroupRef}
        position={[-1.75, -0.05, 1.15]}
        rotation={[-0.04, 0.2, 0.01]}
        scale={0.92}
      >
        {/* Kundli backing plate (pure black in night mode, matte white in day mode) */}
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[1.76, 1.76, 0.04]} />
          {isNight ? (
            <meshBasicMaterial color="#050505" toneMapped={false} />
          ) : (
            <meshStandardMaterial
              color="#ffffff"
              transparent
              opacity={0.98}
              roughness={0.95}
              metalness={0}
              envMapIntensity={0}
            />
          )}
        </mesh>

        {/* Extruded gold outer border */}
        <mesh position={[0, 0, -0.03]}>
          <extrudeGeometry
            args={[
              frameShape,
              {
                depth: 0.06,
                bevelEnabled: true,
                bevelSize: 0.015,
                bevelThickness: 0.015,
              },
            ]}
          />
          <meshStandardMaterial
            color={isNight ? "#d4af37" : "#855206"}
            metalness={isNight ? 0.35 : 0.25}
            roughness={isNight ? 0.42 : 0.55}
            envMapIntensity={isNight ? 0.12 : 0.04}
            emissive={isNight ? "#92400e" : "#5c3603"}
            emissiveIntensity={isNight ? 0.14 : 0.05}
          />
        </mesh>

        {/* Extruded inner North Indian diamond */}
        <mesh position={[0, 0, 0.015]}>
          <extrudeGeometry
            args={[
              diamondShape,
              {
                depth: 0.038,
                bevelEnabled: true,
                bevelSize: 0.008,
                bevelThickness: 0.008,
              },
            ]}
          />
          <meshStandardMaterial
            color={isNight ? "#eab308" : "#855206"}
            metalness={isNight ? 0.35 : 0.25}
            roughness={isNight ? 0.42 : 0.55}
            envMapIntensity={isNight ? 0.12 : 0.04}
            emissive={isNight ? "#92400e" : "#5c3603"}
            emissiveIntensity={isNight ? 0.14 : 0.05}
          />
        </mesh>

        {/* Two diagonal house dividers */}
        {[Math.PI / 4, -Math.PI / 4].map((rot, i) => (
          <mesh key={i} position={[0, 0, 0.032]} rotation={[0, 0, rot]}>
            <boxGeometry args={[2.38, 0.034, 0.024]} />
            <meshStandardMaterial
              color={isNight ? "#d4af37" : "#855206"}
              metalness={isNight ? 0.35 : 0.25}
              roughness={isNight ? 0.42 : 0.55}
              envMapIntensity={isNight ? 0.12 : 0.04}
              emissive={isNight ? "#92400e" : "#5c3603"}
              emissiveIntensity={isNight ? 0.14 : 0.05}
            />
          </mesh>
        ))}

        {/* 9 Planet Orbs sitting cleanly in houses */}
        {KUNDLI_PLANETS.map((planet, idx) => {
          const [ix, iy] = HOUSE_COORDS[planet.initialHouse];
          return (
            <group
              key={planet.label}
              ref={(el) => {
                planetRefs.current[idx] = el;
              }}
              position={[ix, iy, 0.095]}
            >
              <mesh position={[0, 0.055, 0]}>
                <sphereGeometry args={[0.066, 22, 22]} />
                <meshPhysicalMaterial
                  color={planet.color}
                  metalness={0.3}
                  roughness={0.12}
                  clearcoat={1}
                  emissive={planet.color}
                  emissiveIntensity={isNight ? 0.2 : 0.12}
                />
              </mesh>
              <Html
                center
                position={[0, -0.095, 0.02]}
                style={{ pointerEvents: 'none' }}
              >
                <span
                  className={`inline-block rounded border px-1.5 py-0.5 text-[10px] leading-none font-bold tracking-tight whitespace-nowrap shadow-xs ${
                    isNight
                      ? 'border-gold/60 bg-[#14100C]/95 text-[#FAF7F2]'
                      : 'border-[#CA8A04]/70 bg-white/98 text-[#1C1510]'
                  }`}
                >
                  {planet.label}
                </span>
              </Html>
            </group>
          );
        })}
      </group>
    </Float>
  );
}

function OrbitingPlanets({ reducedMotion }: { reducedMotion: boolean }) {
  const pivotRefs = useRef<Array<THREE.Group | null>>([]);
  const sphereRefs = useRef<Array<THREE.Mesh | null>>([]);
  const elapsedRef = useRef(0);

  const planetTextures = useMemo(
    () => ORBITING_PLANETS.map((spec) => createPlanetTexture(spec)),
    [],
  );
  const saturnRingTex = useMemo(() => createSaturnRingTexture(), []);

  useEffect(() => {
    return () => {
      planetTextures.forEach((t) => t.dispose());
      saturnRingTex.dispose();
    };
  }, [planetTextures, saturnRingTex]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    elapsedRef.current += delta;
    ORBITING_PLANETS.forEach((p, idx) => {
      const pivot = pivotRefs.current[idx];
      const sphere = sphereRefs.current[idx];
      if (pivot) {
        pivot.rotation.z += delta * p.speed;
      }
      if (sphere) {
        sphere.rotation.y += delta * 0.45;
        const delay = idx * 0.08;
        const popT = Math.min(
          1,
          Math.max(0, (elapsedRef.current - delay) / 0.5),
        );
        const ease = 1 - Math.pow(1 - popT, 3);
        sphere.scale.setScalar(ease);
      }
    });
  });

  return (
    <group position={[0.85, 0.18, -0.55]} rotation={[0.24, -0.06, 0]}>
      {/* Concentric glossy gold orbital rings */}
      {ORBIT_RING_RADII.map((r, i) => (
        <mesh key={r}>
          <torusGeometry args={[r, i === 3 ? 0.014 : 0.009, 14, 128]} />
          <meshPhysicalMaterial
            color="#d4af37"
            metalness={0.94}
            roughness={0.14}
            clearcoat={1}
            transparent
            opacity={i % 2 === 0 ? 0.55 : 0.4}
          />
        </mesh>
      ))}

      {/* All 9 glossy textured planets orbiting along the concentric rings */}
      {ORBITING_PLANETS.map((p, idx) => (
        <group
          key={p.name}
          ref={(el) => {
            pivotRefs.current[idx] = el;
          }}
          rotation={[0, 0, p.angle]}
        >
          <group position={[p.orbitR, 0, 0]}>
            <mesh
              ref={(el) => {
                sphereRefs.current[idx] = el;
              }}
              scale={reducedMotion ? 1 : 0}
            >
              <sphereGeometry args={[p.radius, 32, 32]} />
              <meshPhysicalMaterial
                map={planetTextures[idx]}
                metalness={0.18}
                roughness={0.18}
                clearcoat={1}
                clearcoatRoughness={0.08}
              />
            </mesh>
            {p.hasRing && (
              <mesh rotation={[Math.PI / 2.6, 0.22, 0]}>
                <ringGeometry args={[p.radius * 1.35, p.radius * 2.1, 64]} />
                <meshBasicMaterial
                  map={saturnRingTex}
                  transparent
                  opacity={0.92}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
            )}
          </group>
        </group>
      ))}
    </group>
  );
}

function ParallaxScene({
  isMobile,
  isNight,
  reducedMotion,
  pointerRef,
}: {
  isMobile: boolean;
  isNight: boolean;
  reducedMotion: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const entranceRef = useRef(reducedMotion ? 1 : 0);
  const maxTilt = THREE.MathUtils.degToRad(8);

  useFrame((_, delta) => {
    if (!rootRef.current) return;
    const dt = Math.min(delta, 0.05);
    if (!reducedMotion && entranceRef.current < 1) {
      entranceRef.current = Math.min(1, entranceRef.current + dt * 1.25);
      const ease = 1 - Math.pow(1 - entranceRef.current, 3);
      rootRef.current.scale.setScalar(THREE.MathUtils.lerp(0.88, 1, ease));
    }

    if (!isMobile && !reducedMotion) {
      const targetRotY = THREE.MathUtils.clamp(
        pointerRef.current.x * maxTilt,
        -maxTilt,
        maxTilt,
      );
      const targetRotX = THREE.MathUtils.clamp(
        -pointerRef.current.y * (maxTilt * 0.7),
        -maxTilt,
        maxTilt,
      );
      const step = Math.min(1, dt * 4);
      rootRef.current.rotation.y = THREE.MathUtils.clamp(
        THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, step),
        -maxTilt,
        maxTilt,
      );
      rootRef.current.rotation.x = THREE.MathUtils.clamp(
        THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, step),
        -maxTilt,
        maxTilt,
      );
    }
  });

  return (
    <group ref={rootRef} scale={isMobile ? 0.78 : 0.96}>
      <ArmillaryZodiacWheel reducedMotion={reducedMotion} />
      <AstrologerFocalPoint reducedMotion={reducedMotion} isNight={isNight} />
      <OrbitingPlanets reducedMotion={reducedMotion} />
      <Kundli3DChart reducedMotion={reducedMotion} isNight={isNight} />
    </group>
  );
}

export default function HeroAstroScene({
  isMobile,
  isNight,
}: HeroAstroSceneProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isVisible, setIsVisible] = useState(true);
  const [isTabHidden, setIsTabHidden] = useState(false);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setIsTabHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile || prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerRef.current = { x, y };
  };

  const handlePointerLeave = () => {
    pointerRef.current = { x: 0, y: 0 };
  };

  const shouldAnimate = isVisible && !isTabHidden && !prefersReducedMotion;

  return (
    <div
      ref={wrapperRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative h-[400px] w-full sm:h-[480px] lg:h-[560px]"
    >
      <Canvas
        dpr={isMobile ? [1, 1.25] : [1, 1.5]}
        frameloop={shouldAnimate ? "always" : "demand"}
        camera={{ position: [-0.1, 0.12, 8.5], fov: 38 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        }}
      >
        {/* Warm key light + soft cool rim light */}
        <ambientLight intensity={0.65} color="#fffbeb" />
        <directionalLight
          position={[4, 5, 5]}
          intensity={2.2}
          color="#fff1d0"
          castShadow
        />
        <directionalLight
          position={[-5, 3, -3]}
          intensity={1.1}
          color="#dbeafe"
        />
        <pointLight position={[0, 1.2, -1.5]} intensity={1.8} color="#fbbf24" />

        <Environment preset="studio" />

        <ParallaxScene
          isMobile={isMobile}
          isNight={isNight}
          reducedMotion={prefersReducedMotion}
          pointerRef={pointerRef}
        />

        <Sparkles
          count={isMobile ? 24 : 56}
          scale={[7, 5, 4]}
          size={isMobile ? 2 : 2.8}
          speed={prefersReducedMotion ? 0 : 0.35}
          opacity={isNight ? 0.85 : 0.65}
          color={isNight ? "#facc15" : "#eab308"}
        />

        <ContactShadows
          position={[0.85, -1.96, 0]}
          opacity={isNight ? 0.55 : 0.32}
          scale={8.5}
          blur={2.4}
          far={4}
          color={isNight ? "#000000" : "#78350f"}
        />
      </Canvas>
    </div>
  );
}
