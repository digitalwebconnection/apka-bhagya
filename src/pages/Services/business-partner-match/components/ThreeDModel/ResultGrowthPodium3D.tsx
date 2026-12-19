import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, RoundedBox, Sparkles } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";
import { canRender3D, DEEP_GOLD, GOLD, isLightweightDevice, MERGED_GLOW, SceneBoundary } from "./SceneBoundary";

const BARS = [
  { x: -0.92, h: 0.56 },
  { x: -0.46, h: 0.86 },
  { x: 0.0, h: 1.18 },
  { x: 0.46, h: 1.54 },
  { x: 0.92, h: 1.92 },
];

function createBeveledArrowHead(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.22);
  shape.lineTo(-0.18, -0.12);
  shape.lineTo(0.18, -0.12);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 4,
  });
  geo.center();
  return geo;
}

function PodiumGrowthScene({
  progress,
  animate,
  lightweight,
}: {
  progress: number;
  animate: boolean;
  lightweight: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const orbitRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  const arrowCurve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.18, -0.15, 0.24),
      new THREE.Vector3(-0.35, 0.35, 0.32),
      new THREE.Vector3(0.42, 0.95, 0.28),
      new THREE.Vector3(1.12, 1.55, 0.16),
    ]);
  }, []);

  const arrowTubeGeo = useMemo(() => new THREE.TubeGeometry(arrowCurve, 40, 0.042, 12, false), [arrowCurve]);
  const arrowHeadGeo = useMemo(() => createBeveledArrowHead(), []);

  useFrame(({ clock, pointer }, delta) => {
    if (!animate) return;
    const t = clock.elapsedTime;
    if (rootRef.current) {
      const targetY = Math.sin(t * 0.35) * 0.1 + (lightweight ? 0 : pointer.x * 0.18);
      const targetX = lightweight ? 0 : -pointer.y * 0.1;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetY, 0.05);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetX, 0.05);
    }
    if (orbitRef.current) {
      orbitRef.current.rotation.z += delta * 0.32;
    }
    if (glowRef.current) {
      (glowRef.current.material as THREE.MeshBasicMaterial).opacity = 0.28 + Math.sin(t * 2.1) * 0.1 + progress * 0.12;
    }
  });

  const baseTopY = -1.02;

  return (
    <group ref={rootRef} position={[0, -0.1, 0]}>
      {/* Two-tier circular brushed-gold podium */}
      <group position={[0, baseTopY, 0]}>
        <mesh ref={glowRef} position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.65, 48]} />
          <meshBasicMaterial color={MERGED_GLOW} transparent opacity={0.34} depthWrite={false} />
        </mesh>
        <mesh position={[0, -0.06, 0]}>
          <cylinderGeometry args={[1.32, 1.38, 0.14, 56]} />
          <meshStandardMaterial color={GOLD} emissive={DEEP_GOLD} emissiveIntensity={0.22} metalness={0.94} roughness={0.16} />
        </mesh>
        <mesh position={[0, -0.2, 0]}>
          <cylinderGeometry args={[1.52, 1.56, 0.14, 56]} />
          <meshStandardMaterial color={DEEP_GOLD} emissive="#92400E" emissiveIntensity={0.18} metalness={0.9} roughness={0.22} />
        </mesh>
      </group>

      {/* Five glossy metallic gold bars */}
      {BARS.map((bar, i) => (
        <RoundedBox
          key={i}
          args={[0.32, bar.h, 0.32]}
          radius={0.045}
          smoothness={4}
          position={[bar.x, baseTopY + bar.h / 2, 0]}
        >
          <meshPhysicalMaterial
            color={GOLD}
            emissive={DEEP_GOLD}
            emissiveIntensity={0.24 + progress * 0.14}
            metalness={0.92}
            roughness={0.14}
            clearcoat={1}
            clearcoatRoughness={0.08}
          />
        </RoundedBox>
      ))}

      {/* Sweeping curved golden upward arrow */}
      <mesh geometry={arrowTubeGeo}>
        <meshPhysicalMaterial
          color="#FDE047"
          emissive={GOLD}
          emissiveIntensity={0.45}
          metalness={0.92}
          roughness={0.12}
          clearcoat={1}
        />
      </mesh>
      <mesh geometry={arrowHeadGeo} position={[1.18, 1.62, 0.14]} rotation={[0, 0, -0.68]}>
        <meshPhysicalMaterial
          color="#FDE047"
          emissive={GOLD}
          emissiveIntensity={0.5}
          metalness={0.92}
          roughness={0.12}
          clearcoat={1}
        />
      </mesh>

      {/* Tilted swirling golden orbit ring */}
      <mesh ref={orbitRef} position={[0, -0.08, 0.08]} rotation={[Math.PI / 2.35, -0.22, 0]}>
        <torusGeometry args={[1.65, 0.02, 12, lightweight ? 48 : 84]} />
        <meshStandardMaterial
          color={GOLD}
          emissive={DEEP_GOLD}
          emissiveIntensity={0.7}
          metalness={0.94}
          roughness={0.14}
        />
      </mesh>

      {/* Four glossy floating gold spheres */}
      {!lightweight &&
        [
          [-0.78, 0.92, 0.35, 0.1],
          [1.62, 1.12, 0.2, 0.105],
          [-1.58, -0.95, 0.25, 0.1],
          [1.56, -0.45, 0.3, 0.09],
        ].map(([x, y, z, r], idx) => (
          <Float key={idx} speed={1.5 + idx * 0.25} floatIntensity={0.24} position={[x, y, z]}>
            <mesh>
              <sphereGeometry args={[r, 22, 22]} />
              <meshPhysicalMaterial
                color={GOLD}
                emissive={DEEP_GOLD}
                emissiveIntensity={0.32}
                metalness={0.96}
                roughness={0.08}
                clearcoat={1}
              />
            </mesh>
          </Float>
        ))}

      <Sparkles count={lightweight ? 12 : 28} scale={[4.4, 3.8, 2]} size={1.8} speed={0.35} color={GOLD} />
    </group>
  );
}

export function ResultGrowthPodium3D({
  score = 80.7,
  isNight,
  className = "",
}: {
  score?: number;
  isNight: boolean;
  className?: string;
}) {
  const reduced = Boolean(useReducedMotion());
  const [can3D] = useState(canRender3D);
  const lightweight = isLightweightDevice() || reduced;
  const progress = Math.max(0.25, Math.min(1, score / 100));

  const fallback = (
    <div aria-hidden="true" className={`flex aspect-square w-full items-end justify-center gap-2 p-10 ${className}`}>
      {BARS.map((b, i) => (
        <span
          key={i}
          style={{ height: `${Math.round(b.h * 70)}px` }}
          className="w-7 rounded-t-md bg-linear-to-t from-amber-600 to-gold shadow-[0_0_20px_rgba(250,204,21,0.45)]"
        />
      ))}
    </div>
  );

  if (!can3D) return fallback;

  return (
    <div
      role="img"
      aria-label="3D golden rising bar-chart pillars on a glowing circular podium with a sweeping upward arrow and orbit ring"
      className={`relative aspect-square w-full max-w-[430px] ${className}`}
    >
      <SceneBoundary fallback={fallback}>
        <Canvas
          dpr={lightweight ? [1, 1.25] : [1, 1.5]}
          camera={{ position: [0, 0.25, 4.75], fov: 40 }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={isNight ? 0.65 : 0.9} />
          <pointLight position={[-2.2, 2.0, 3]} intensity={2.2} color={GOLD} />
          <pointLight position={[2.2, 1.5, 3]} intensity={1.8} color={DEEP_GOLD} />
          <Environment resolution={128}>
            <Lightformer form="rect" intensity={2.2} position={[-3, 3, 4]} scale={[4, 2, 1]} color="#FEF3C7" />
            <Lightformer form="rect" intensity={1.8} position={[3, 2, 3]} scale={[4, 2, 1]} color="#FDE68A" />
            <Lightformer form="ring" intensity={1.3} position={[0, 4, -2]} scale={3} color={GOLD} />
          </Environment>
          <PodiumGrowthScene progress={progress} animate={true} lightweight={lightweight} />
        </Canvas>
      </SceneBoundary>
    </div>
  );
}
