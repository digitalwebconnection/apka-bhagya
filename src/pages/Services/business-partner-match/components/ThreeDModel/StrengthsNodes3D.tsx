import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";
import { canRender3D, DEEP_GOLD, GOLD, INDIGO, isLightweightDevice, SceneBoundary, VIOLET } from "./SceneBoundary";

interface StrengthsNodes3DProps {
  strengthsCount: number;
  watchoutsCount: number;
  isNight: boolean;
}

function NodesBridgeScene({
  strengthsCount,
  watchoutsCount,
  animate,
}: {
  strengthsCount: number;
  watchoutsCount: number;
  animate: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const p1Ref = useRef<THREE.Mesh>(null);
  const p2Ref = useRef<THREE.Mesh>(null);

  const strengthPositions = useMemo(() => {
    const count = Math.max(1, strengthsCount);
    return Array.from({ length: count }, (_, i) => {
      const t = (i + 1) / (count + 1);
      const x = THREE.MathUtils.lerp(-1.65, 1.65, t);
      const y = 0.24 + Math.sin(t * Math.PI) * 0.18;
      return [x, y, 0.05] as [number, number, number];
    });
  }, [strengthsCount]);

  const watchoutPositions = useMemo(() => {
    const count = Math.max(1, watchoutsCount);
    return Array.from({ length: count }, (_, i) => {
      const t = (i + 1) / (count + 1);
      const x = THREE.MathUtils.lerp(-1.65, 1.65, t);
      const y = -0.24 - Math.sin(t * Math.PI) * 0.18;
      return [x, y, 0.05] as [number, number, number];
    });
  }, [watchoutsCount]);

  useFrame(({ clock }) => {
    if (!animate) return;
    const t = clock.elapsedTime;
    if (p1Ref.current) p1Ref.current.position.y = Math.sin(t * 1.4) * 0.05;
    if (p2Ref.current) p2Ref.current.position.y = Math.sin(t * 1.4 + 1.5) * 0.05;
    if (groupRef.current) groupRef.current.rotation.y = Math.sin(t * 0.45) * 0.08;
  });

  return (
    <group ref={groupRef}>
      {/* Partner 1 Gold Orb */}
      <mesh ref={p1Ref} position={[-2.25, 0, 0]}>
        <sphereGeometry args={[0.38, 24, 24]} />
        <meshStandardMaterial color={GOLD} emissive={DEEP_GOLD} emissiveIntensity={0.85} metalness={0.6} roughness={0.2} />
      </mesh>
      <mesh position={[-2.25, 0, 0]}>
        <sphereGeometry args={[0.52, 20, 20]} />
        <meshBasicMaterial color={GOLD} transparent opacity={0.16} depthWrite={false} />
      </mesh>

      {/* Partner 2 Violet Orb */}
      <mesh ref={p2Ref} position={[2.25, 0, 0]}>
        <sphereGeometry args={[0.38, 24, 24]} />
        <meshStandardMaterial color={VIOLET} emissive={INDIGO} emissiveIntensity={0.85} metalness={0.6} roughness={0.2} />
      </mesh>
      <mesh position={[2.25, 0, 0]}>
        <sphereGeometry args={[0.52, 20, 20]} />
        <meshBasicMaterial color={VIOLET} transparent opacity={0.16} depthWrite={false} />
      </mesh>

      {/* Thin linking line */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.02, 0.02, 4.1, 10]} />
        <meshStandardMaterial color="#E2E8F0" emissive="#FDE68A" emissiveIntensity={0.45} transparent opacity={0.75} />
      </mesh>

      {/* Green Strength Nodes */}
      {strengthPositions.map((pos, i) => (
        <group key={`s-${i}`} position={pos}>
          <mesh>
            <sphereGeometry args={[0.11, 16, 16]} />
            <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={1.1} toneMapped={false} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.18, 12, 12]} />
            <meshBasicMaterial color="#10B981" transparent opacity={0.18} depthWrite={false} />
          </mesh>
        </group>
      ))}

      {/* Amber Watchout Nodes */}
      {watchoutPositions.map((pos, i) => (
        <group key={`w-${i}`} position={pos}>
          <mesh>
            <sphereGeometry args={[0.11, 16, 16]} />
            <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={1.0} toneMapped={false} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.18, 12, 12]} />
            <meshBasicMaterial color="#F59E0B" transparent opacity={0.18} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function StrengthsNodes3D({ strengthsCount, watchoutsCount, isNight }: StrengthsNodes3DProps) {
  const reduced = Boolean(useReducedMotion());
  const [can3D] = useState(canRender3D);
  const lightweight = isLightweightDevice();

  const fallback = (
    <div
      aria-hidden="true"
      className="flex h-20 w-full items-center justify-center gap-3 rounded-2xl border border-(--tone-border)/60 bg-(--tone-card)/60 px-6"
    >
      <span className="h-5 w-5 rounded-full bg-gold shadow-[0_0_16px_rgba(250,204,21,0.7)]" />
      <span className="h-1 flex-1 rounded-full bg-linear-to-r from-gold via-emerald-400 to-violet-500" />
      <span className="h-5 w-5 rounded-full bg-violet-500 shadow-[0_0_16px_rgba(139,92,246,0.7)]" />
    </div>
  );

  if (!can3D) return fallback;

  return (
    <div
      role="img"
      aria-label="3D visualization of Partner 1 gold orb and Partner 2 violet orb linked by green strength nodes and amber watchout nodes"
      className="mx-auto h-32 w-full max-w-2xl sm:h-36"
    >
      <SceneBoundary fallback={fallback}>
        <Canvas
          dpr={lightweight ? [1, 1.2] : [1, 1.5]}
          camera={{ position: [0, 0, 4.3], fov: 36 }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={isNight ? 0.75 : 0.95} />
          <pointLight position={[-2.5, 1, 2.5]} intensity={1.8} color={GOLD} />
          <pointLight position={[2.5, 1, 2.5]} intensity={1.8} color={VIOLET} />
          <NodesBridgeScene
            strengthsCount={strengthsCount}
            watchoutsCount={watchoutsCount}
            animate={!reduced}
          />
        </Canvas>
      </SceneBoundary>
    </div>
  );
}
