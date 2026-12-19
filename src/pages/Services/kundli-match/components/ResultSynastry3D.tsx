import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode, RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  Sparkles,
  useTexture,
} from "@react-three/drei";
import * as THREE from "three";
import ResultSynastryStatic from "./ResultSynastryStatic";

export interface ResultSynastry3DProps {
  isMobile: boolean;
  isNight: boolean;
  scoreRatio: number;
}

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class SynastryErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface AnimationState {
  mountElapsed: number;
  burstElapsed: number;
}

// Keep all orbiting planets in the high celestial arc behind & above characters' hands
interface OrbitingPlanetConfig {
  color: string;
  emissive: string;
  radius: number;
  orbitRadiusX: number;
  orbitRadiusZ: number;
  speed: number;
  phase: number;
  yBase: number;
  yAmp: number;
  hasRing?: boolean;
}

const ORBITING_PLANETS: OrbitingPlanetConfig[] = [
  {
    color: "#F59E0B",
    emissive: "#D97706",
    radius: 0.088,
    orbitRadiusX: 2.45,
    orbitRadiusZ: 0.45,
    speed: 0.36,
    phase: 0.35,
    yBase: 1.24,
    yAmp: 0.14,
    hasRing: true,
  },
  {
    color: "#E2E8F0",
    emissive: "#94A3B8",
    radius: 0.068,
    orbitRadiusX: 1.95,
    orbitRadiusZ: 0.38,
    speed: -0.45,
    phase: 2.15,
    yBase: 1.38,
    yAmp: 0.12,
  },
  {
    color: "#FB7185",
    emissive: "#E11D48",
    radius: 0.072,
    orbitRadiusX: 2.65,
    orbitRadiusZ: 0.42,
    speed: 0.31,
    phase: 3.9,
    yBase: 1.08,
    yAmp: 0.12,
  },
  {
    color: "#FBBF24",
    emissive: "#B45309",
    radius: 0.06,
    orbitRadiusX: 1.65,
    orbitRadiusZ: 0.35,
    speed: -0.4,
    phase: 5.1,
    yBase: 1.48,
    yAmp: 0.1,
  },
];

interface ConfettiSeed {
  vx: number;
  vy: number;
  vz: number;
  color: string;
  scale: number;
}

const CONFETTI_SEEDS: ConfettiSeed[] = Array.from({ length: 16 }, (_, idx) => {
  const angle = (idx / 16) * Math.PI * 2;
  const colors = ["#DC2626", "#F59E0B", "#FB7185", "#FDE047"];
  return {
    vx: Math.cos(angle) * (0.9 + (idx % 3) * 0.32),
    vy: 1.1 + (idx % 4) * 0.25,
    vz: Math.sin(angle) * 0.55,
    color: colors[idx % colors.length],
    scale: 0.048 + (idx % 3) * 0.014,
  };
});

function createRoundedSquareShape(size: number, radius: number): THREE.Shape {
  const half = size / 2;
  const r = Math.min(radius, half * 0.4);
  const shape = new THREE.Shape();
  shape.moveTo(-half + r, -half);
  shape.lineTo(half - r, -half);
  shape.quadraticCurveTo(half, -half, half, -half + r);
  shape.lineTo(half, half - r);
  shape.quadraticCurveTo(half, half, half - r, half);
  shape.lineTo(-half + r, half);
  shape.quadraticCurveTo(-half, half, -half, half - r);
  shape.lineTo(-half, -half + r);
  shape.quadraticCurveTo(-half, -half, -half + r, -half);
  return shape;
}

function createHeartGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0.22);
  s.bezierCurveTo(0, 0.25, -0.05, 0.42, -0.25, 0.42);
  s.bezierCurveTo(-0.55, 0.42, -0.55, 0.07, -0.55, 0.07);
  s.bezierCurveTo(-0.55, -0.15, -0.35, -0.38, 0, -0.56);
  s.bezierCurveTo(0.35, -0.38, 0.55, -0.15, 0.55, 0.07);
  s.bezierCurveTo(0.55, 0.07, 0.55, 0.42, 0.25, 0.42);
  s.bezierCurveTo(0.1, 0.42, 0, 0.25, 0, 0.22);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.16,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.045,
    bevelThickness: 0.045,
  });
  geo.center();
  return geo;
}

function createKundliFaceTexture(isNight: boolean): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Rich luminous golden backdrop inside the chart plaque
    const grad = ctx.createRadialGradient(256, 256, 28, 256, 256, 320);
    if (isNight) {
      grad.addColorStop(0, "#3D2A0D");
      grad.addColorStop(0.55, "#261A08");
      grad.addColorStop(1, "#171005");
    } else {
      grad.addColorStop(0, "#FFFDF0");
      grad.addColorStop(0.6, "#FEF0C3");
      grad.addColorStop(1, "#F5D786");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    const pad = 28;
    const innerPad = 42;
    const size = 512 - pad * 2;
    const innerSize = 512 - innerPad * 2;
    const mid = 256;

    // Outer double metallic gold borders with soft shadow glow
    ctx.shadowColor = "rgba(250, 204, 21, 0.55)";
    ctx.shadowBlur = 12;
    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 10;
    ctx.strokeRect(pad, pad, size, size);

    ctx.shadowBlur = 6;
    ctx.strokeStyle = "#FACC15";
    ctx.lineWidth = 3.5;
    ctx.strokeRect(innerPad, innerPad, innerSize, innerSize);

    // North Indian diamond + diagonal house lines
    ctx.beginPath();
    ctx.moveTo(innerPad, innerPad);
    ctx.lineTo(512 - innerPad, 512 - innerPad);
    ctx.moveTo(512 - innerPad, innerPad);
    ctx.lineTo(innerPad, 512 - innerPad);

    ctx.moveTo(mid, innerPad);
    ctx.lineTo(512 - innerPad, mid);
    ctx.lineTo(mid, 512 - innerPad);
    ctx.lineTo(innerPad, mid);
    ctx.closePath();

    ctx.strokeStyle = isNight ? "#FDE047" : "#B45309";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Small Vedic planet glyphs positioned in houses
    ctx.shadowBlur = 8;
    ctx.shadowColor = "rgba(250, 204, 21, 0.7)";
    ctx.fillStyle = isNight ? "#FEF08A" : "#78350F";
    ctx.font = "bold 28px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const houseGlyphs: [string, number, number][] = [
      ["☉", mid, 146],
      ["☽", 148, mid],
      ["♃", 364, mid],
      ["♀", mid, 366],
      ["☿", 118, 92],
      ["♂", 394, 92],
      ["♄", 90, 256 - 92],
      ["☊", 422, 256 + 92],
      ["☋", 118, 420],
      ["★", 394, 420],
    ];
    for (const [glyph, gx, gy] of houseGlyphs) {
      ctx.fillText(glyph, gx, gy);
    }

    // Center ruby bindu
    ctx.shadowColor = "rgba(220, 38, 38, 0.75)";
    ctx.shadowBlur = 14;
    ctx.fillStyle = "#DC2626";
    ctx.beginPath();
    ctx.arc(mid, mid, 13, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createRadialGlowTexture(
  innerColor: string,
  midColor: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 128);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.45, midColor);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function ZodiacWheel({
  isNight,
  scoreRatio,
}: {
  isNight: boolean;
  scoreRatio: number;
}) {
  const wheelRef = useRef<THREE.Group>(null);
  const clamped = Math.max(0.25, Math.min(1, scoreRatio));

  useFrame((_, delta) => {
    if (wheelRef.current) {
      wheelRef.current.rotation.z += delta * 0.14;
    }
  });

  const spokes = useMemo(() => Array.from({ length: 12 }, (_, i) => i), []);

  return (
    <group ref={wheelRef} position={[0, -0.14, -0.45]}>
      {/* Outer golden mandala ring (top edge stays around y=+0.92, well below heart) */}
      <mesh>
        <torusGeometry args={[1.04, 0.026, 16, 72]} />
        <meshStandardMaterial
          color="#D4AF37"
          emissive="#B8860B"
          emissiveIntensity={0.28 + clamped * 0.25}
          metalness={0.86}
          roughness={0.2}
        />
      </mesh>

      <mesh>
        <torusGeometry args={[0.78, 0.015, 12, 64]} />
        <meshStandardMaterial
          color={isNight ? "#FBBF24" : "#C59B27"}
          emissive="#9A7209"
          emissiveIntensity={0.22 + clamped * 0.2}
          metalness={0.84}
          roughness={0.24}
        />
      </mesh>

      {spokes.map((idx) => {
        const angle = (idx / 12) * Math.PI * 2;
        return (
          <mesh
            key={idx}
            position={[Math.cos(angle) * 0.91, Math.sin(angle) * 0.91, 0]}
            rotation={[0, 0, angle]}
          >
            <boxGeometry args={[0.24, 0.014, 0.014]} />
            <meshStandardMaterial
              color="#D4AF37"
              emissive="#B8860B"
              emissiveIntensity={0.25}
              metalness={0.82}
              roughness={0.24}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function NorthIndianKundliChart({ isNight }: { isNight: boolean }) {
  const chartRef = useRef<THREE.Group>(null);
  const glowMeshRef = useRef<THREE.Mesh>(null);

  const plaqueGeometry = useMemo(() => {
    const shape = createRoundedSquareShape(0.92, 0.08);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.016,
      bevelThickness: 0.016,
    });
    geo.center();
    return geo;
  }, []);

  const chartTexture = useMemo(
    () => createKundliFaceTexture(isNight),
    [isNight]
  );

  const haloTexture = useMemo(
    () =>
      createRadialGlowTexture(
        "rgba(250, 204, 21, 0.55)",
        "rgba(217, 119, 6, 0.18)"
      ),
    []
  );

  useEffect(() => {
    return () => {
      plaqueGeometry.dispose();
    };
  }, [plaqueGeometry]);

  useEffect(() => {
    return () => {
      chartTexture.dispose();
    };
  }, [chartTexture]);

  useEffect(() => {
    return () => {
      haloTexture.dispose();
    };
  }, [haloTexture]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (chartRef.current) {
      chartRef.current.position.y = -0.14 + Math.sin(t * 1.35) * 0.045;
      chartRef.current.rotation.y = Math.sin(t * 0.7) * 0.14;
      chartRef.current.rotation.x = Math.cos(t * 0.85) * 0.04;
    }
    if (glowMeshRef.current) {
      const pulse = 1 + Math.sin(t * 2.1) * 0.05;
      glowMeshRef.current.scale.set(pulse, pulse, 1);
    }
  });

  return (
    <group ref={chartRef} position={[0, -0.14, 0.36]}>
      {/* Soft additive golden halo aura around Kundli chart */}
      <mesh ref={glowMeshRef} position={[0, 0, -0.05]}>
        <planeGeometry args={[1.65, 1.65]} />
        <meshBasicMaterial
          map={haloTexture}
          transparent
          opacity={isNight ? 0.85 : 0.7}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Beveled metallic gold frame */}
      <mesh geometry={plaqueGeometry}>
        <meshStandardMaterial
          color="#D4AF37"
          emissive="#B45309"
          emissiveIntensity={0.42}
          roughness={0.22}
          metalness={0.85}
        />
      </mesh>

      {/* Textured North Indian Chart Face with House Lines & Planet Glyphs */}
      <mesh position={[0, 0, 0.04]}>
        <planeGeometry args={[0.88, 0.88]} />
        <meshStandardMaterial
          map={chartTexture}
          emissive="#F59E0B"
          emissiveMap={chartTexture}
          emissiveIntensity={isNight ? 0.55 : 0.25}
          roughness={0.26}
          metalness={0.22}
        />
      </mesh>
    </group>
  );
}

function FloatingRubyHeart({
  scoreRatio,
  animRef,
}: {
  scoreRatio: number;
  animRef: RefObject<AnimationState>;
}) {
  const heartRef = useRef<THREE.Mesh>(null);
  const clamped = Math.max(0.25, Math.min(1, scoreRatio));

  const heartGeo = useMemo(() => createHeartGeometry(), []);

  useEffect(() => {
    return () => {
      heartGeo.dispose();
    };
  }, [heartGeo]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!heartRef.current) return;

    const anim = animRef.current;
    // Automatic load reaction pop (0.55s..1.75s) OR click burst (0..1.35s)
    const loadPopWindow =
      anim.mountElapsed >= 0.55 && anim.mountElapsed <= 1.75
        ? Math.sin(((anim.mountElapsed - 0.55) / 1.2) * Math.PI)
        : 0;

    const clickPopWindow =
      anim.burstElapsed > 0 && anim.burstElapsed < 1.3
        ? Math.sin((anim.burstElapsed / 1.3) * Math.PI)
        : 0;

    const popFactor = Math.max(loadPopWindow, clickPopWindow);

    // Positioned cleanly ABOVE the outer ring edge (ring top = ~0.92)
    heartRef.current.position.y =
      1.36 + Math.sin(t * 2.1) * 0.055 + popFactor * 0.22;
    heartRef.current.rotation.y = Math.sin(t * 0.9) * 0.34;

    const scale = 0.36 + Math.sin(t * 2.6) * 0.014 + popFactor * 0.14;
    heartRef.current.scale.setScalar(scale);
  });

  return (
    <mesh ref={heartRef} geometry={heartGeo} position={[0, 1.36, 0.44]}>
      <meshPhysicalMaterial
        color="#DC2626"
        emissive="#B91C1C"
        emissiveIntensity={0.32 + clamped * 0.25}
        roughness={0.16}
        metalness={0.12}
        clearcoat={1}
        clearcoatRoughness={0.1}
      />
    </mesh>
  );
}

function OrbitingPlanets() {
  const refs = useRef<(THREE.Group | null)[]>([]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    ORBITING_PLANETS.forEach((p, idx) => {
      const grp = refs.current[idx];
      if (!grp) return;
      const angle = t * p.speed + p.phase;
      grp.position.set(
        Math.cos(angle) * p.orbitRadiusX,
        p.yBase + Math.sin(angle * 1.4) * p.yAmp,
        Math.sin(angle) * p.orbitRadiusZ - 0.52
      );
      grp.rotation.y += 0.012;
    });
  });

  return (
    <group>
      {ORBITING_PLANETS.map((planet, idx) => (
        <group
          key={idx}
          ref={(el) => {
            refs.current[idx] = el;
          }}
        >
          <mesh>
            <sphereGeometry args={[planet.radius, 20, 20]} />
            <meshStandardMaterial
              color={planet.color}
              emissive={planet.emissive}
              emissiveIntensity={0.38}
              roughness={0.22}
              metalness={0.35}
            />
          </mesh>
          {planet.hasRing && (
            <mesh rotation={[Math.PI / 2.6, 0.25, 0]}>
              <torusGeometry args={[planet.radius * 1.65, 0.01, 10, 32]} />
              <meshStandardMaterial
                color="#FDE047"
                emissive="#CA8A04"
                emissiveIntensity={0.32}
                metalness={0.75}
                roughness={0.25}
              />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

function CoupleCharacters({
  animRef,
  isNight,
}: {
  animRef: RefObject<AnimationState>;
  isNight: boolean;
}) {
  const boyRef = useRef<THREE.Mesh>(null);
  const girlRef = useRef<THREE.Mesh>(null);

  const [boyTexture, girlTexture] = useTexture(
    [
      "/images/kundli-matching/boy-character.png",
      "/images/kundli-matching/girl-character.png",
    ],
    (loaded) => {
      const list = Array.isArray(loaded) ? loaded : [loaded];
      list.forEach((tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
      });
    }
  );

  const groundGlowTex = useMemo(
    () =>
      createRadialGlowTexture(
        isNight ? "rgba(250, 204, 21, 0.48)" : "rgba(251, 191, 36, 0.42)",
        isNight ? "rgba(217, 119, 6, 0.16)" : "rgba(180, 83, 9, 0.1)"
      ),
    [isNight]
  );

  useEffect(() => {
    return () => {
      groundGlowTex.dispose();
    };
  }, [groundGlowTex]);

  // Scaled ~17% larger than before (2.68 -> 3.14) while preserving aspect ratios
  const boyHeight = 3.14;
  const boyWidth = boyHeight * (352 / 768);
  const girlHeight = 3.12;
  const girlWidth = girlHeight * (429 / 768);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const anim = animRef.current;

    const slideProgress = Math.min(1, anim.mountElapsed * 1.9);
    const ease = 1 - Math.pow(1 - slideProgress, 3);
    const slideOffset = (1 - ease) * 0.92;

    // Cheerful welcome wave & hop right after entrance (0.55s..1.9s)
    const loadWaveProgress =
      anim.mountElapsed >= 0.55 && anim.mountElapsed <= 1.9
        ? (anim.mountElapsed - 0.55) / 1.35
        : 0;
    const loadHop =
      loadWaveProgress > 0
        ? Math.abs(Math.sin(loadWaveProgress * Math.PI * 2)) * 0.1
        : 0;
    const loadWaveTilt =
      loadWaveProgress > 0
        ? Math.sin(loadWaveProgress * Math.PI * 3) * 0.06
        : 0;

    // Interactive click jump
    const clickBounce =
      anim.burstElapsed > 0 && anim.burstElapsed < 1.15
        ? Math.abs(Math.sin((anim.burstElapsed / 1.15) * Math.PI * 2)) * 0.15
        : 0;

    if (boyRef.current) {
      boyRef.current.position.x = -1.52 - slideOffset;
      boyRef.current.position.y =
        -0.02 + Math.sin(t * 1.6) * 0.026 + loadHop + clickBounce;
      boyRef.current.rotation.y =
        0.18 + Math.sin(t * 0.8) * 0.04 + loadWaveTilt * 0.6;
      boyRef.current.rotation.z = Math.sin(t * 1.1) * 0.015 + loadWaveTilt;
    }

    if (girlRef.current) {
      girlRef.current.position.x = 1.52 + slideOffset;
      girlRef.current.position.y =
        -0.01 + Math.sin(t * 1.6 + 0.8) * 0.026 + loadHop + clickBounce;
      girlRef.current.rotation.y =
        -0.18 + Math.sin(t * 0.8 + 1.0) * 0.04 - loadWaveTilt * 0.6;
      girlRef.current.rotation.z =
        Math.sin(t * 1.1 + 1.2) * 0.015 - loadWaveTilt;
    }
  });

  return (
    <group>
      {/* Warm Golden Ground Glow directly beneath characters */}
      <mesh position={[0, -1.56, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.4, 2.2]} />
        <meshBasicMaterial
          map={groundGlowTex}
          transparent
          opacity={isNight ? 0.9 : 0.78}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={boyRef} position={[-1.52, -0.02, 0.18]}>
        <planeGeometry args={[boyWidth, boyHeight]} />
        <meshStandardMaterial
          map={boyTexture}
          transparent
          alphaTest={0.08}
          roughness={0.52}
          metalness={0.04}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh ref={girlRef} position={[1.52, -0.01, 0.18]}>
        <planeGeometry args={[girlWidth, girlHeight]} />
        <meshStandardMaterial
          map={girlTexture}
          transparent
          alphaTest={0.08}
          roughness={0.52}
          metalness={0.04}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function CelebrationConfetti({
  animRef,
}: {
  animRef: RefObject<AnimationState>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const matRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  useFrame(() => {
    const grp = groupRef.current;
    if (!grp) return;

    const anim = animRef.current;
    // Play brief sparkle burst during both load heart-pop (0.7s..1.85s) & click burst
    let p = 0;
    if (anim.burstElapsed > 0 && anim.burstElapsed <= 1.45) {
      p = anim.burstElapsed;
    } else if (anim.mountElapsed >= 0.7 && anim.mountElapsed <= 1.85) {
      p = anim.mountElapsed - 0.7;
    }

    if (p <= 0 || p > 1.45) {
      grp.visible = false;
      return;
    }

    grp.visible = true;
    const opacity = Math.max(0, 1 - p / 1.45);

    CONFETTI_SEEDS.forEach((seed, idx) => {
      const m = meshRefs.current[idx];
      const mat = matRefs.current[idx];
      if (m) {
        m.position.set(
          seed.vx * p,
          seed.vy * p - 0.9 * p * p,
          seed.vz * p
        );
        m.rotation.set(p * 6 + idx, p * 4, p * 5);
      }
      if (mat) {
        mat.opacity = opacity;
      }
    });
  });

  return (
    <group ref={groupRef} position={[0, 0.95, 0.55]} visible={false}>
      {CONFETTI_SEEDS.map((seed, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
        >
          <boxGeometry args={[seed.scale, seed.scale * 0.65, 0.01]} />
          <meshStandardMaterial
            ref={(el) => {
              matRefs.current[idx] = el;
            }}
            color={seed.color}
            emissive={seed.color}
            emissiveIntensity={0.45}
            transparent
            opacity={1}
          />
        </mesh>
      ))}
    </group>
  );
}

interface SceneRigProps {
  isNight: boolean;
  scoreRatio: number;
  pointerTargetRef: RefObject<{ x: number; y: number }>;
  burstTrigger: number;
}

function SynastryScene({
  isNight,
  scoreRatio,
  pointerTargetRef,
  burstTrigger,
}: SceneRigProps) {
  const rigRef = useRef<THREE.Group>(null);
  const lastTriggerRef = useRef(0);
  const animRef = useRef<AnimationState>({
    mountElapsed: 0,
    burstElapsed: 0,
  });

  useEffect(() => {
    if (burstTrigger > 0 && burstTrigger !== lastTriggerRef.current) {
      lastTriggerRef.current = burstTrigger;
      animRef.current.burstElapsed = 0.01;
    }
  }, [burstTrigger]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    animRef.current.mountElapsed += dt;

    if (animRef.current.burstElapsed > 0) {
      const next = animRef.current.burstElapsed + dt;
      animRef.current.burstElapsed = next > 1.5 ? 0 : next;
    }

    if (rigRef.current) {
      const targetRotY = pointerTargetRef.current.x * 0.16;
      const targetRotX = -pointerTargetRef.current.y * 0.08;
      rigRef.current.rotation.y = THREE.MathUtils.lerp(
        rigRef.current.rotation.y,
        targetRotY,
        0.08
      );
      rigRef.current.rotation.x = THREE.MathUtils.lerp(
        rigRef.current.rotation.x,
        targetRotX,
        0.08
      );
    }
  });

  return (
    <>
      <ambientLight intensity={isNight ? 0.98 : 1.18} />
      <directionalLight
        position={[3.5, 4.5, 5]}
        intensity={isNight ? 1.4 : 1.68}
        color="#FFF5E1"
      />
      <pointLight
        position={[-3, 1.8, 2.5]}
        intensity={0.95}
        color="#FBBF24"
        distance={9}
      />
      <pointLight
        position={[3, 1.5, 2.5]}
        intensity={0.85}
        color="#FB7185"
        distance={9}
      />

      {/* Procedural reflections without network HDR fetch */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#FFF7E6"
          position={[0, 4, 3]}
          scale={[6, 2, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="circle"
          intensity={1.6}
          color="#FDE68A"
          position={[-4, 1, 2]}
          scale={2.5}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="circle"
          intensity={1.5}
          color="#FCA5A5"
          position={[4, 1, 2]}
          scale={2.5}
          target={[0, 0, 0]}
        />
      </Environment>

      <group ref={rigRef}>
        <ZodiacWheel isNight={isNight} scoreRatio={scoreRatio} />
        <CoupleCharacters animRef={animRef} isNight={isNight} />
        <NorthIndianKundliChart isNight={isNight} />
        <FloatingRubyHeart scoreRatio={scoreRatio} animRef={animRef} />
        <OrbitingPlanets />
        <CelebrationConfetti animRef={animRef} />
        <Sparkles
          count={26}
          scale={[5.0, 3.0, 1.8]}
          size={isNight ? 2.5 : 1.9}
          speed={0.32}
          color={isNight ? "#FDE047" : "#D97706"}
          opacity={0.78}
        />
      </group>

      <ContactShadows
        position={[0, -1.58, 0]}
        opacity={isNight ? 0.52 : 0.3}
        scale={7.4}
        blur={2.3}
        far={2.6}
      />
    </>
  );
}

export default function ResultSynastry3D({
  isMobile,
  isNight,
  scoreRatio,
}: ResultSynastry3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [burstTrigger, setBurstTrigger] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      setTabVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const shouldRender = inView && tabVisible;

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        pointerTargetRef.current.x = Math.max(-1, Math.min(1, nx));
        pointerTargetRef.current.y = Math.max(-1, Math.min(1, ny));
      }}
      onPointerLeave={() => {
        pointerTargetRef.current.x = 0;
        pointerTargetRef.current.y = 0;
      }}
      onClick={() => setBurstTrigger((prev) => prev + 1)}
      className="relative h-[300px] w-full cursor-pointer select-none sm:h-[360px] lg:h-[395px]"
      title="Click to celebrate compatibility"
    >
      <SynastryErrorBoundary
        fallback={<ResultSynastryStatic isNight={isNight} />}
      >
        <Canvas
          dpr={isMobile ? [1, 1.25] : [1, 1.5]}
          camera={{ position: [0, 0.12, 6.7], fov: 36 }}
          frameloop={shouldRender ? "always" : "never"}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
          }}
        >
          <Suspense fallback={null}>
            <SynastryScene
              isNight={isNight}
              scoreRatio={scoreRatio}
              pointerTargetRef={pointerTargetRef}
              burstTrigger={burstTrigger}
            />
          </Suspense>
        </Canvas>
      </SynastryErrorBoundary>
    </div>
  );
}
