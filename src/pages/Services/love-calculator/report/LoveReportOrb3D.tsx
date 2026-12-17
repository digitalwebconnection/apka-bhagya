import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  Sparkles as DreiSparkles,
} from "@react-three/drei";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import * as THREE from "three";
import NumberTicker from "../../../../components/ui/NumberTicker";
import type { LoveGender } from "../utils/loveScore";

interface LoveReportOrb3DProps {
  score: number;
  isNight: boolean;
  yourGender?: LoveGender;
  partnerGender?: LoveGender;
  className?: string;
}

class OrbErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function createGemHeartGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.66);
  shape.bezierCurveTo(0.2, -0.52, 0.86, -0.06, 0.86, 0.42);
  shape.bezierCurveTo(0.86, 0.82, 0.5, 1.02, 0.21, 0.86);
  shape.bezierCurveTo(0.07, 0.77, 0, 0.62, 0, 0.57);
  shape.bezierCurveTo(0, 0.62, -0.07, 0.77, -0.21, 0.86);
  shape.bezierCurveTo(-0.5, 1.02, -0.86, 0.82, -0.86, 0.42);
  shape.bezierCurveTo(-0.86, -0.06, -0.2, -0.52, 0, -0.66);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.3,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.11,
    bevelSegments: 8,
    curveSegments: 40,
  });
  geo.center();
  return geo;
}

function createKundliStarFrameGeometry(size: number) {
  const s = size;
  const pts = [
    new THREE.Vector3(-s, -s, 0),
    new THREE.Vector3(s, -s, 0),
    new THREE.Vector3(s, s, 0),
    new THREE.Vector3(-s, s, 0),
  ];
  const curve = new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0.04);
  return new THREE.TubeGeometry(curve, 64, 0.022, 10, true);
}

function createConstellationCrownGeometry(radius: number) {
  const points: THREE.Vector3[] = [];
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const r = i % 2 === 0 ? radius : radius * 0.88;
    points.push(new THREE.Vector3(Math.cos(angle) * r, Math.sin(angle) * r, 0));
  }
  const curve = new THREE.CatmullRomCurve3(points, true, "catmullrom", 0.15);
  return new THREE.TubeGeometry(curve, 96, 0.012, 8, true);
}

function CelestialHeartAstrolabe({
  pulseKey,
  pointerRef,
  onHeartClick,
  onHoverChange,
}: {
  pulseKey: number;
  pointerRef: React.RefObject<{ x: number; y: number }>;
  onHeartClick: () => void;
  onHoverChange: (hovered: boolean) => void;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const heartRef = useRef<THREE.Mesh>(null);
  const innerHeartRef = useRef<THREE.Mesh>(null);
  const yantraRef = useRef<THREE.Group>(null);
  const crownRef = useRef<THREE.Group>(null);
  const planetsRef = useRef<THREE.Group>(null);
  const shockRef = useRef<THREE.Mesh>(null);
  const burstRef = useRef(0);
  const [hovered, setHovered] = useState(false);

  const heartGeo = useMemo(() => createGemHeartGeometry(), []);
  const squareFrameGeo = useMemo(() => createKundliStarFrameGeometry(1.12), []);
  const crownGeo = useMemo(() => createConstellationCrownGeometry(1.94), []);

  const zodiacStars = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        const r = i % 2 === 0 ? 1.94 : 1.71;
        return {
          x: Math.cos(angle) * r,
          y: Math.sin(angle) * r,
          isMajor: i % 2 === 0,
        };
      }),
    [],
  );

  useEffect(() => {
    if (pulseKey > 0) {
      burstRef.current = 1;
    }
  }, [pulseKey]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (burstRef.current > 0) {
      burstRef.current = Math.max(0, burstRef.current - dt * 1.15);
    }
    const burst = burstRef.current;
    const pop = Math.sin(burst * Math.PI) * 0.15;

    const px = pointerRef.current?.x ?? 0;
    const py = pointerRef.current?.y ?? 0;

    if (rootRef.current) {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        px * 0.28,
        Math.min(1, dt * 4.5),
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        -py * 0.2,
        Math.min(1, dt * 4.5),
      );
    }

    if (heartRef.current && innerHeartRef.current) {
      const hoverBoost = hovered ? 0.05 : 0;
      const pulse =
        0.92 + hoverBoost + pop + Math.sin(t * 2.2) * 0.028;
      heartRef.current.scale.setScalar(pulse);
      heartRef.current.rotation.y = Math.sin(t * 0.9) * 0.18;
      innerHeartRef.current.scale.setScalar(pulse * 0.68);
      innerHeartRef.current.rotation.y = heartRef.current.rotation.y;
    }

    const speedBoost = 1 + burst * 3.2;
    if (yantraRef.current) {
      yantraRef.current.rotation.z += dt * 0.14 * speedBoost;
      const yScale = 1 + Math.sin(t * 1.6) * 0.025 + burst * 0.08;
      yantraRef.current.scale.setScalar(yScale);
    }
    if (crownRef.current) {
      crownRef.current.rotation.z -= dt * 0.1 * speedBoost;
    }
    if (planetsRef.current) {
      planetsRef.current.rotation.z += dt * 0.42 * speedBoost;
      planetsRef.current.rotation.x = 0.28 + Math.sin(t * 0.6) * 0.08;
    }

    if (shockRef.current) {
      if (burst > 0.01) {
        const progress = 1 - burst;
        shockRef.current.visible = true;
        shockRef.current.scale.setScalar(0.85 + progress * 1.9);
        const mat = shockRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = burst * 0.72;
      } else {
        shockRef.current.visible = false;
      }
    }
  });

  return (
    <group ref={rootRef}>
      <Float speed={1.5} rotationIntensity={0.08} floatIntensity={0.18}>
        {/* Central Ruby-Rose Crystal Heart + Inner Gold Core */}
        <group
          onClick={(e) => {
            e.stopPropagation();
            onHeartClick();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            onHoverChange(true);
          }}
          onPointerOut={() => {
            setHovered(false);
            onHoverChange(false);
          }}
        >
          <mesh ref={heartRef} geometry={heartGeo}>
            <meshPhysicalMaterial
              color="#F43F5E"
              emissive="#BE185D"
              emissiveIntensity={hovered ? 0.62 : 0.44}
              metalness={0.18}
              roughness={0.12}
              clearcoat={1}
              clearcoatRoughness={0.08}
              iridescence={0.45}
              iridescenceIOR={1.3}
            />
          </mesh>

          <mesh ref={innerHeartRef} geometry={heartGeo} position={[0, 0, 0.04]}>
            <meshPhysicalMaterial
              color="#FACC15"
              emissive="#F59E0B"
              emissiveIntensity={0.55}
              metalness={0.9}
              roughness={0.15}
            />
          </mesh>
        </group>

        {/* Sacred 8-Point Vedic Kundli Star Frame (Ashtakoot Yantra) */}
        <group ref={yantraRef} position={[0, 0, -0.14]}>
          <mesh geometry={squareFrameGeo}>
            <meshPhysicalMaterial
              color="#FACC15"
              emissive="#D97706"
              emissiveIntensity={0.48}
              metalness={0.9}
              roughness={0.16}
            />
          </mesh>
          <mesh geometry={squareFrameGeo} rotation={[0, 0, Math.PI / 4]}>
            <meshPhysicalMaterial
              color="#FDA4AF"
              emissive="#E11D48"
              emissiveIntensity={0.42}
              metalness={0.68}
              roughness={0.18}
              clearcoat={0.9}
            />
          </mesh>
        </group>

        {/* 12-House Zodiac Constellation Polygon & Stars */}
        <group ref={crownRef} position={[0, 0, -0.26]}>
          <mesh geometry={crownGeo}>
            <meshPhysicalMaterial
              color="#FDE68A"
              emissive="#B45309"
              emissiveIntensity={0.32}
              metalness={0.85}
              roughness={0.22}
              transparent
              opacity={0.78}
            />
          </mesh>
          {zodiacStars.map((star, i) => (
            <mesh key={i} position={[star.x, star.y, 0]}>
              <octahedronGeometry args={[star.isMajor ? 0.075 : 0.045, 0]} />
              <meshPhysicalMaterial
                color={star.isMajor ? "#FACC15" : "#FDA4AF"}
                emissive={star.isMajor ? "#F59E0B" : "#F43F5E"}
                emissiveIntensity={0.8}
                metalness={0.65}
                roughness={0.14}
              />
            </mesh>
          ))}
        </group>

        {/* Orbiting Venus (Love) & Moon (Mind) Planets */}
        <group ref={planetsRef}>
          {/* Venus (Shukra) — Rose-Ruby Planet */}
          <group position={[1.56, 0, 0.18]}>
            <mesh>
              <sphereGeometry args={[0.14, 28, 28]} />
              <meshPhysicalMaterial
                color="#FB7185"
                emissive="#E11D48"
                emissiveIntensity={0.72}
                metalness={0.25}
                roughness={0.12}
                clearcoat={1}
              />
            </mesh>
            <mesh rotation={[0.9, 0.3, 0]}>
              <torusGeometry args={[0.21, 0.012, 12, 48]} />
              <meshBasicMaterial color="#FDE68A" transparent opacity={0.8} />
            </mesh>
          </group>

          {/* Moon (Chandra) — Luminous Pearl-Gold Planet */}
          <group position={[-1.56, 0, -0.18]}>
            <mesh>
              <sphereGeometry args={[0.12, 28, 28]} />
              <meshPhysicalMaterial
                color="#FEF9C3"
                emissive="#FACC15"
                emissiveIntensity={0.65}
                metalness={0.35}
                roughness={0.14}
                clearcoat={0.9}
              />
            </mesh>
          </group>
        </group>

        {/* Click Shockwave Halo */}
        <mesh ref={shockRef} visible={false}>
          <torusGeometry args={[1.15, 0.03, 14, 72]} />
          <meshBasicMaterial
            color="#FACC15"
            transparent
            opacity={0}
            toneMapped={false}
          />
        </mesh>
      </Float>
    </group>
  );
}

export default function LoveReportOrb3D({
  score,
  isNight,
  className = "",
}: LoveReportOrb3DProps) {
  const pointerRef = useRef({ x: 0, y: 0 });
  const [pulseKey, setPulseKey] = useState(0);
  const [heartHovered, setHeartHovered] = useState(false);

  const handleHeartClick = () => {
    setPulseKey((k) => k + 1);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
      y: ((e.clientY - rect.top) / rect.height) * 2 - 1,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current = { x: 0, y: 0 };
    setHeartHovered(false);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ cursor: heartHovered ? "pointer" : "default" }}
      className={`relative h-full w-full ${className}`.trim()}
      role="region"
      aria-label="Interactive 3D Celestial Heart Astrolabe with love score"
    >
      <OrbErrorBoundary
        fallback={
          <div className="flex h-full w-full items-center justify-center">
            <div className="flex h-48 w-48 flex-col items-center justify-center rounded-full border border-rose-400/35 bg-rose-500/12 shadow-lg">
              <Heart
                className="h-14 w-14 fill-rose-500 text-rose-500"
                aria-hidden="true"
              />
              <span className="mt-2 font-heading text-2xl font-bold text-(--tone-text) tabular-nums">
                {Math.round(score)}%
              </span>
            </div>
          </div>
        }
      >
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.05, 5.6], fov: 40 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
          }}
        >
          <ambientLight intensity={isNight ? 0.55 : 0.78} color="#FFFBEB" />
          <directionalLight position={[4, 5, 5]} intensity={2.4} color="#FFF1D0" />
          <directionalLight position={[-4, -2, 3]} intensity={1.1} color="#F43F5E" />
          <pointLight position={[0, 0, 2.4]} intensity={2.0} color="#FACC15" />

          <Environment resolution={128}>
            <Lightformer
              form="rect"
              intensity={2.4}
              color="#FFFBEB"
              scale={[6, 3, 1]}
              position={[0, 4, 4]}
            />
            <Lightformer
              form="ring"
              intensity={1.6}
              color="#FDA4AF"
              scale={3}
              position={[-3, -2, 2]}
            />
          </Environment>

          <CelestialHeartAstrolabe
            pulseKey={pulseKey}
            pointerRef={pointerRef}
            onHeartClick={handleHeartClick}
            onHoverChange={setHeartHovered}
          />

          <DreiSparkles
            count={32}
            scale={[4.6, 3.6, 2.2]}
            size={1.6}
            speed={0.35}
            color={isNight ? "#FDE68A" : "#EC4899"}
            opacity={0.65}
          />

          <ContactShadows
            position={[0, -2.05, 0]}
            opacity={isNight ? 0.42 : 0.24}
            scale={5.5}
            blur={2.4}
          />
        </Canvas>
      </OrbErrorBoundary>

      {/* Score centered directly over the 3D Crystal Heart */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
        <motion.button
          type="button"
          onClick={handleHeartClick}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className="pointer-events-auto flex cursor-pointer flex-col items-center justify-center text-center drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)] select-none"
          title="Click heart to pulse astrolabe"
        >
          <span className="font-heading text-3xl leading-none font-extrabold text-white tabular-nums sm:text-4xl">
            <NumberTicker value={Math.round(score)} />%
          </span>
          <span className="mt-1 text-[9px] font-bold tracking-[0.2em] text-amber-200 uppercase">
            Love Score
          </span>
        </motion.button>
      </div>
    </div>
  );
}
