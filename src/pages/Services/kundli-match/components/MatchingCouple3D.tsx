import {
  Component,
  type ErrorInfo,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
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
  Lightformer,
  Sparkles,
} from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";
import MatchingStaticVisual from "./MatchingStaticVisual";

interface MatchingCouple3DProps {
  isMobile: boolean;
  isNight: boolean;
  celebrateCount: number;
}

class CoupleErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Gracefully fall back to the static PNG composition if WebGL fails
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const HOUSE_COORDS: Array<[number, number]> = [
  [0, 0.25],
  [-0.25, 0.39],
  [-0.39, 0.25],
  [-0.25, 0],
  [-0.39, -0.25],
  [-0.25, -0.39],
  [0, -0.25],
  [0.25, -0.39],
  [0.39, -0.25],
  [0.25, 0],
  [0.39, 0.25],
  [0.25, 0.39],
];

const KUNDLI_PLANETS = [
  { color: "#F59E0B", house: 0 },
  { color: "#F8FAFC", house: 3 },
  { color: "#EF4444", house: 9 },
  { color: "#10B981", house: 1 },
  { color: "#FACC15", house: 4 },
  { color: "#FB7185", house: 6 },
  { color: "#38BDF8", house: 10 },
];

interface PlanetOrbSpec {
  name: string;
  radius: number;
  orbitR: number;
  speed: number;
  angle: number;
  tiltX: number;
  tiltZ: number;
  color: string;
  emissive: string;
  hasRing?: boolean;
}

const ORBITING_PLANETS: PlanetOrbSpec[] = [
  {
    name: "Sun",
    radius: 0.085,
    orbitR: 2.35,
    speed: 0.28,
    angle: 0.6,
    tiltX: 0.32,
    tiltZ: -0.18,
    color: "#F59E0B",
    emissive: "#D97706",
  },
  {
    name: "Moon",
    radius: 0.068,
    orbitR: 2.35,
    speed: 0.28,
    angle: 3.75,
    tiltX: 0.32,
    tiltZ: -0.18,
    color: "#F8FAFC",
    emissive: "#CBD5E1",
  },
  {
    name: "Venus",
    radius: 0.075,
    orbitR: 2.6,
    speed: -0.22,
    angle: 2.1,
    tiltX: -0.26,
    tiltZ: 0.24,
    color: "#FB7185",
    emissive: "#E11D48",
  },
  {
    name: "Saturn",
    radius: 0.08,
    orbitR: 2.75,
    speed: 0.16,
    angle: 4.9,
    tiltX: 0.2,
    tiltZ: 0.35,
    color: "#E8D5A7",
    emissive: "#B45309",
    hasRing: true,
  },
];

function createHeartGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.12);
  shape.bezierCurveTo(0.06, 0.27, 0.28, 0.28, 0.28, 0.1);
  shape.bezierCurveTo(0.28, -0.05, 0.12, -0.18, 0, -0.28);
  shape.bezierCurveTo(-0.12, -0.18, -0.28, -0.05, -0.28, 0.1);
  shape.bezierCurveTo(-0.28, 0.28, -0.06, 0.27, 0, 0.12);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.032,
    bevelThickness: 0.032,
    curveSegments: 24,
  });
  geo.center();
  return geo;
}

function CharacterCutoutPlane({
  url,
  side,
  shouldAnimate,
  celebrateRef,
  pointerRef,
}: {
  url: string;
  side: "left" | "right";
  shouldAnimate: boolean;
  celebrateRef: React.RefObject<number>;
  pointerRef: React.RefObject<{ x: number; y: number }>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Mesh>(null);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const entranceRef = useRef(shouldAnimate ? 0 : 1);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(url, (tex) => {
      if (!active) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      setTexture(tex);
    });
    return () => {
      active = false;
    };
  }, [url]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  const targetX = side === "left" ? -1.42 : 1.42;
  const startX = side === "left" ? -3.1 : 3.1;
  const baseYaw = side === "left" ? 0.16 : -0.16;
  const swayPhase = side === "left" ? 0 : Math.PI;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const grp = groupRef.current;
    const mesh = bodyRef.current;
    if (!grp || !mesh) return;

    // 1. Entrance slide-in from left/right
    if (shouldAnimate && entranceRef.current < 1) {
      entranceRef.current = Math.min(1, entranceRef.current + dt * 1.25);
    }
    const ease = 1 - Math.pow(1 - entranceRef.current, 3);
    const currentX = THREE.MathUtils.lerp(startX, targetX, ease);

    // 2. Celebration jump arc (0 -> 1s)
    let jumpY = 0;
    let jumpTilt = 0;
    if (celebrateRef.current > 0) {
      const elapsed = Math.min(1, t - celebrateRef.current);
      if (elapsed >= 0 && elapsed < 1) {
        jumpY = Math.sin(elapsed * Math.PI) * 0.34;
        jumpTilt =
          Math.sin(elapsed * Math.PI * 2) * (side === "left" ? -0.06 : 0.06);
      }
    }

    grp.position.x = currentX;
    grp.position.y = -0.18 + jumpY;

    if (!shouldAnimate) {
      grp.rotation.set(0, baseYaw, 0);
      mesh.scale.set(1, 1, 1);
      return;
    }

    // 3. Looping idle breathing, gentle body sway & look toward cursor
    const pointerX = pointerRef.current?.x ?? 0;
    const pointerY = pointerRef.current?.y ?? 0;

    const breath = 1 + Math.sin(t * 2.1 + swayPhase * 0.5) * 0.014;
    mesh.scale.set(1 - (breath - 1) * 0.35, breath, 1);

    const swayZ = Math.sin(t * 1.35 + swayPhase) * 0.024 + jumpTilt;
    const targetYaw = baseYaw + pointerX * 0.14;
    const targetPitch = -pointerY * 0.06;

    grp.rotation.y = THREE.MathUtils.lerp(
      grp.rotation.y,
      targetYaw,
      Math.min(1, dt * 5),
    );
    grp.rotation.x = THREE.MathUtils.lerp(
      grp.rotation.x,
      targetPitch,
      Math.min(1, dt * 5),
    );
    grp.rotation.z = swayZ;
  });

  if (!texture) return null;

  const imgData = texture.image as
    | { width?: number; height?: number }
    | undefined;
  const aspect =
    imgData?.width && imgData?.height ? imgData.width / imgData.height : 0.5;
  const planeHeight = 3.05;
  const planeWidth = planeHeight * aspect;

  return (
    <group
      ref={groupRef}
      position={[shouldAnimate ? startX : targetX, -0.18, 0.12]}
      rotation={[0, baseYaw, 0]}
    >
      <mesh ref={bodyRef}>
        <planeGeometry args={[planeWidth, planeHeight]} />
        <meshBasicMaterial
          map={texture}
          transparent
          alphaTest={0.08}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function CenterFloatingKundli({
  isNight,
  shouldAnimate,
}: {
  isNight: boolean;
  shouldAnimate: boolean;
}) {
  const chartRef = useRef<THREE.Group>(null);
  const wheelRef = useRef<THREE.Group>(null);
  const ticksRef = useRef<THREE.InstancedMesh>(null);

  const { frameShape, diamondShape } = useMemo(() => {
    const outer = 0.56;
    const inner = 0.5;
    const f = new THREE.Shape();
    f.moveTo(-outer, -outer);
    f.lineTo(outer, -outer);
    f.lineTo(outer, outer);
    f.lineTo(-outer, outer);
    f.closePath();
    const hole = new THREE.Path();
    hole.moveTo(-inner, -inner);
    hole.lineTo(inner, -inner);
    hole.lineTo(inner, inner);
    hole.lineTo(-inner, inner);
    hole.closePath();
    f.holes.push(hole);

    const dOuter = 0.51;
    const dInner = 0.47;
    const d = new THREE.Shape();
    d.moveTo(0, dOuter);
    d.lineTo(dOuter, 0);
    d.lineTo(0, -dOuter);
    d.lineTo(-dOuter, 0);
    d.closePath();
    const dHole = new THREE.Path();
    dHole.moveTo(0, dInner);
    dHole.lineTo(dInner, 0);
    dHole.lineTo(0, -dInner);
    dHole.lineTo(-dInner, 0);
    dHole.closePath();
    d.holes.push(dHole);

    return { frameShape: f, diamondShape: d };
  }, []);

  useEffect(() => {
    const mesh = ticksRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0);
      dummy.rotation.set(0, 0, a + Math.PI / 2);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!shouldAnimate) return;
    if (wheelRef.current) {
      wheelRef.current.rotation.z += dt * 0.16;
    }
    if (chartRef.current) {
      chartRef.current.rotation.y =
        Math.sin(state.clock.elapsedTime * 0.9) * 0.16;
    }
  });

  return (
    <group position={[0, 0.08, 0.25]}>
      {/* Small Golden Zodiac Wheel Behind Kundli Chart */}
      <group ref={wheelRef} position={[0, 0, -0.42]}>
        <mesh>
          <torusGeometry args={[0.92, 0.025, 16, 72]} />
          <meshPhysicalMaterial
            color="#D4AF37"
            metalness={0.94}
            roughness={0.14}
            clearcoat={1}
          />
        </mesh>
        <mesh>
          <torusGeometry args={[0.74, 0.012, 12, 64]} />
          <meshPhysicalMaterial
            color="#FACC15"
            metalness={0.9}
            roughness={0.18}
            clearcoat={1}
            transparent
            opacity={0.75}
          />
        </mesh>
        <instancedMesh ref={ticksRef} args={[undefined, undefined, 12]}>
          <boxGeometry args={[0.015, 0.09, 0.018]} />
          <meshPhysicalMaterial color="#FEF08A" metalness={0.9} roughness={0.15} />
        </instancedMesh>
      </group>

      {/* Floating 3D North Indian Diamond Kundli Chart */}
      <Float
        speed={shouldAnimate ? 1.8 : 0}
        rotationIntensity={shouldAnimate ? 0.1 : 0}
        floatIntensity={shouldAnimate ? 0.22 : 0}
      >
        <group ref={chartRef}>
          {/* Backing Plate */}
          <mesh position={[0, 0, -0.015]}>
            <boxGeometry args={[1.05, 1.05, 0.028]} />
            {isNight ? (
              <meshStandardMaterial
                color="#14100C"
                roughness={0.45}
                metalness={0.2}
              />
            ) : (
              <meshStandardMaterial
                color="#FFFDF7"
                roughness={0.65}
                metalness={0.05}
              />
            )}
          </mesh>

          {/* Outer Frame */}
          <mesh position={[0, 0, -0.018]}>
            <extrudeGeometry
              args={[
                frameShape,
                {
                  depth: 0.04,
                  bevelEnabled: true,
                  bevelSize: 0.01,
                  bevelThickness: 0.01,
                },
              ]}
            />
            <meshPhysicalMaterial
              color={isNight ? "#FACC15" : "#B45309"}
              metalness={0.85}
              roughness={0.18}
              clearcoat={1}
            />
          </mesh>

          {/* Inner Diamond */}
          <mesh position={[0, 0, 0.012]}>
            <extrudeGeometry
              args={[
                diamondShape,
                {
                  depth: 0.024,
                  bevelEnabled: true,
                  bevelSize: 0.006,
                  bevelThickness: 0.006,
                },
              ]}
            />
            <meshPhysicalMaterial
              color={isNight ? "#FDE047" : "#9A5E34"}
              metalness={0.82}
              roughness={0.2}
              clearcoat={1}
            />
          </mesh>

          {/* Diagonal House Dividers */}
          {[Math.PI / 4, -Math.PI / 4].map((rot, idx) => (
            <mesh key={idx} position={[0, 0, 0.024]} rotation={[0, 0, rot]}>
              <boxGeometry args={[1.42, 0.022, 0.018]} />
              <meshPhysicalMaterial
                color={isNight ? "#FACC15" : "#9A5E34"}
                metalness={0.82}
                roughness={0.2}
              />
            </mesh>
          ))}

          {/* Miniature Planet Spheres in Houses */}
          {KUNDLI_PLANETS.map((p, i) => {
            const [px, py] = HOUSE_COORDS[p.house];
            return (
              <mesh key={i} position={[px, py, 0.052]}>
                <sphereGeometry args={[0.04, 16, 16]} />
                <meshPhysicalMaterial
                  color={p.color}
                  emissive={p.color}
                  emissiveIntensity={0.25}
                  roughness={0.12}
                  clearcoat={1}
                />
              </mesh>
            );
          })}
        </group>
      </Float>
    </group>
  );
}

function CelebrationBurst({
  celebrateRef,
}: {
  celebrateRef: React.RefObject<number>;
}) {
  const heartRef = useRef<THREE.Mesh>(null);
  const confettiRefs = useRef<Array<THREE.Mesh | null>>([]);
  const heartGeo = useMemo(() => createHeartGeometry(), []);

  const confettiSpecs = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        const speed = 1.4 + (i % 4) * 0.45;
        return {
          vx: Math.cos(angle) * speed * 0.85,
          vy: 1.5 + (i % 3) * 0.45,
          vz: Math.sin(angle) * speed * 0.35,
          color: i % 3 === 0 ? "#FACC15" : i % 3 === 1 ? "#FB7185" : "#34D399",
        };
      }),
    [],
  );

  useEffect(() => {
    return () => {
      heartGeo.dispose();
    };
  }, [heartGeo]);

  useFrame((state) => {
    const start = celebrateRef.current;
    const elapsed = start > 0 ? state.clock.elapsedTime - start : -1;
    const active = elapsed >= 0 && elapsed < 1.35;

    if (heartRef.current) {
      if (!active) {
        heartRef.current.visible = false;
      } else {
        heartRef.current.visible = true;
        const p = elapsed / 1.35;
        const scale = Math.sin(Math.min(1, p * 1.4) * Math.PI) * 1.1;
        heartRef.current.scale.setScalar(Math.max(0.01, scale));
        heartRef.current.position.y = 0.88 + p * 0.65;
        heartRef.current.rotation.y = p * Math.PI * 2;
      }
    }

    confettiRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      if (!active) {
        mesh.visible = false;
        return;
      }
      mesh.visible = true;
      const spec = confettiSpecs[idx];
      const t = elapsed;
      mesh.position.set(
        spec.vx * t,
        0.3 + spec.vy * t - 1.4 * t * t,
        0.35 + spec.vz * t,
      );
      mesh.rotation.x += 0.14;
      mesh.rotation.y += 0.12;
      const fadeScale = Math.max(0.01, 1 - elapsed / 1.35);
      mesh.scale.setScalar(fadeScale);
    });
  });

  return (
    <group>
      <mesh ref={heartRef} geometry={heartGeo} visible={false} position={[0, 1, 0.45]}>
        <meshPhysicalMaterial
          color="#DC2626"
          emissive="#B91C1C"
          emissiveIntensity={0.45}
          roughness={0.1}
          clearcoat={1}
        />
      </mesh>
      {confettiSpecs.map((c, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            confettiRefs.current[idx] = el;
          }}
          visible={false}
        >
          <octahedronGeometry args={[0.045, 0]} />
          <meshBasicMaterial color={c.color} />
        </mesh>
      ))}
    </group>
  );
}

function CoupleHeroStage({
  isMobile,
  isNight,
  shouldAnimate,
  celebrateCount,
  pointerRef,
}: {
  isMobile: boolean;
  isNight: boolean;
  shouldAnimate: boolean;
  celebrateCount: number;
  pointerRef: React.RefObject<{ x: number; y: number }>;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const planetPivots = useRef<Array<THREE.Group | null>>([]);
  const celebrateTimeRef = useRef(0);
  const lastCountRef = useRef(celebrateCount);
  const clockRef = useRef(0);

  useEffect(() => {
    if (celebrateCount > lastCountRef.current) {
      lastCountRef.current = celebrateCount;
      celebrateTimeRef.current = clockRef.current || 0.001;
    }
  }, [celebrateCount]);

  useFrame((state, delta) => {
    clockRef.current = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (shouldAnimate) {
      ORBITING_PLANETS.forEach((p, idx) => {
        const pivot = planetPivots.current[idx];
        if (pivot) pivot.rotation.z += dt * p.speed;
      });
    }

    if (!isMobile && shouldAnimate && rootRef.current && pointerRef.current) {
      const maxTilt = THREE.MathUtils.degToRad(6);
      const targetY = THREE.MathUtils.clamp(
        pointerRef.current.x * maxTilt,
        -maxTilt,
        maxTilt,
      );
      const targetX = THREE.MathUtils.clamp(
        -pointerRef.current.y * (maxTilt * 0.7),
        -maxTilt,
        maxTilt,
      );
      const step = Math.min(1, dt * 4);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetY,
        step,
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetX,
        step,
      );
    }
  });

  return (
    <group
      ref={rootRef}
      scale={isMobile ? 0.78 : 0.94}
      onClick={() => {
        celebrateTimeRef.current = clockRef.current || 0.001;
      }}
    >
      {/* Boy Character (Left) */}
      <CharacterCutoutPlane
        url="/images/kundli-matching/boy-character.png"
        side="left"
        shouldAnimate={shouldAnimate}
        celebrateRef={celebrateTimeRef}
        pointerRef={pointerRef}
      />

      {/* Center Floating Kundli + Small Zodiac Wheel Behind + 28/36 Badge */}
      <CenterFloatingKundli isNight={isNight} shouldAnimate={shouldAnimate} />

      {/* Girl Character (Right) */}
      <CharacterCutoutPlane
        url="/images/kundli-matching/girl-character.png"
        side="right"
        shouldAnimate={shouldAnimate}
        celebrateRef={celebrateTimeRef}
        pointerRef={pointerRef}
      />

      {/* Slowly Orbiting Planet Symbols */}
      {ORBITING_PLANETS.map((p, idx) => (
        <group key={p.name} rotation={[p.tiltX, 0, p.tiltZ]}>
          <group
            ref={(el) => {
              planetPivots.current[idx] = el;
            }}
            rotation={[0, 0, p.angle]}
          >
            <group position={[p.orbitR, 0, -0.35]}>
              <mesh>
                <sphereGeometry args={[p.radius, 20, 20]} />
                <meshPhysicalMaterial
                  color={p.color}
                  emissive={p.emissive}
                  emissiveIntensity={0.25}
                  roughness={0.14}
                  clearcoat={1}
                />
              </mesh>
              {p.hasRing && (
                <mesh rotation={[Math.PI / 2.6, 0.2, 0]}>
                  <torusGeometry args={[p.radius * 1.65, 0.01, 10, 40]} />
                  <meshPhysicalMaterial
                    color="#D4AF37"
                    metalness={0.9}
                    roughness={0.15}
                  />
                </mesh>
              )}
            </group>
          </group>
        </group>
      ))}

      {/* Click Celebration Burst (Jump + Ruby Heart + Confetti) */}
      <CelebrationBurst celebrateRef={celebrateTimeRef} />
    </group>
  );
}

export default function MatchingCouple3D({
  isMobile,
  isNight,
  celebrateCount,
}: MatchingCouple3DProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isVisible, setIsVisible] = useState(true);
  const [isTabHidden, setIsTabHidden] = useState(false);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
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

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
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
      className="relative h-[320px] w-full max-w-full overflow-hidden sm:h-[420px] lg:h-[490px]"
      role="region"
      aria-label="Interactive 3D Indian couple with floating Kundli compatibility chart"
    >
      <CoupleErrorBoundary fallback={<MatchingStaticVisual isNight={isNight} />}>
        <Canvas
          dpr={isMobile ? [1, 1.25] : [1, 1.5]}
          frameloop={shouldAnimate ? "always" : "demand"}
          camera={{ position: [0, 0.05, 6.7], fov: 36 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
          }}
        >
          <ambientLight intensity={isNight ? 0.65 : 0.85} color="#FFFBEB" />
          <directionalLight
            position={[4, 5, 5]}
            intensity={isNight ? 2.1 : 2.3}
            color="#FFF1D0"
          />
          <directionalLight
            position={[-4, 2, -3]}
            intensity={1.0}
            color="#DBEAFE"
          />
          <pointLight position={[0, 0.6, 1.4]} intensity={1.8} color="#FACC15" />

          <Environment resolution={128}>
            <Lightformer
              form="rect"
              intensity={2.2}
              color="#FFF7ED"
              position={[0, 5, 3]}
              scale={[8, 4, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="circle"
              intensity={1.8}
              color="#FACC15"
              position={[-4, 2, 4]}
              scale={3}
              target={[0, 0, 0]}
            />
          </Environment>

          <CoupleHeroStage
            isMobile={isMobile}
            isNight={isNight}
            shouldAnimate={shouldAnimate}
            celebrateCount={celebrateCount}
            pointerRef={pointerRef}
          />

          <Sparkles
            count={isMobile ? 16 : 32}
            scale={[6.2, 4.2, 3]}
            size={isMobile ? 1.8 : 2.4}
            speed={shouldAnimate ? 0.3 : 0}
            opacity={isNight ? 0.78 : 0.52}
            color={isNight ? "#FACC15" : "#D97706"}
          />

          <ContactShadows
            position={[0, -1.72, 0]}
            opacity={isNight ? 0.5 : 0.28}
            scale={7.2}
            blur={2.4}
            far={3.5}
            color={isNight ? "#000000" : "#7C4D2B"}
          />
        </Canvas>
      </CoupleErrorBoundary>
    </div>
  );
}
