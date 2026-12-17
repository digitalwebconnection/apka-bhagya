import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import { Coins, MessageSquareText, Scale, ShieldCheck } from "lucide-react";
import * as THREE from "three";
import { canRender3D, DEEP_GOLD, GOLD, INDIGO, SceneBoundary, VIOLET } from "./SceneBoundary";

export type PillarIconKind = "trust" | "growth" | "strategy" | "execution";

const FALLBACK_ICONS: Record<PillarIconKind, typeof ShieldCheck> = {
  trust: ShieldCheck,
  growth: Coins,
  strategy: MessageSquareText,
  execution: Scale,
};

function TrustShieldMesh({ animate }: { animate: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (animate && ref.current) ref.current.rotation.y = Math.sin(clock.elapsedTime * 1.1) * 0.35;
  });
  return (
    <group ref={ref}>
      {/* Shield body */}
      <mesh scale={[1, 1.18, 0.35]}>
        <octahedronGeometry args={[0.72, 0]} />
        <meshStandardMaterial color={GOLD} emissive={DEEP_GOLD} emissiveIntensity={0.45} metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Lock / core */}
      <mesh position={[0, -0.05, 0.25]}>
        <boxGeometry args={[0.38, 0.34, 0.18]} />
        <meshStandardMaterial color={VIOLET} emissive={INDIGO} emissiveIntensity={0.5} metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.2, 0.25]}>
        <torusGeometry args={[0.13, 0.04, 10, 20, Math.PI]} />
        <meshStandardMaterial color="#FFFBEB" emissive={GOLD} emissiveIntensity={0.6} metalness={0.9} roughness={0.15} />
      </mesh>
    </group>
  );
}

function GrowthCoinsMesh({ animate }: { animate: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (animate && ref.current) ref.current.rotation.y = clock.elapsedTime * 0.7;
  });
  return (
    <group ref={ref} position={[0, -0.1, 0]}>
      {/* Rising coin stack */}
      <mesh position={[-0.22, -0.28, 0]}>
        <cylinderGeometry args={[0.26, 0.26, 0.1, 20]} />
        <meshStandardMaterial color={GOLD} emissive={DEEP_GOLD} emissiveIntensity={0.45} metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh position={[0, -0.08, 0]}>
        <cylinderGeometry args={[0.26, 0.26, 0.1, 20]} />
        <meshStandardMaterial color="#C084FC" emissive={VIOLET} emissiveIntensity={0.45} metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0.22, 0.12, 0]}>
        <cylinderGeometry args={[0.26, 0.26, 0.1, 20]} />
        <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.6} metalness={0.9} roughness={0.15} />
      </mesh>
      {/* Upward growth arrow */}
      <mesh position={[0.22, 0.45, 0]}>
        <coneGeometry args={[0.18, 0.34, 8]} />
        <meshStandardMaterial color="#FFFBEB" emissive={GOLD} emissiveIntensity={0.85} metalness={0.8} roughness={0.15} />
      </mesh>
    </group>
  );
}

function StrategyNodesMesh({ animate }: { animate: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (animate && ref.current) {
      ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.9) * 0.4;
      ref.current.rotation.z = Math.sin(clock.elapsedTime * 1.2) * 0.08;
    }
  });
  return (
    <group ref={ref}>
      {/* Gold speech node */}
      <mesh position={[-0.42, 0.14, 0]} scale={[1.15, 0.9, 0.8]}>
        <sphereGeometry args={[0.3, 18, 18]} />
        <meshStandardMaterial color={GOLD} emissive={DEEP_GOLD} emissiveIntensity={0.55} metalness={0.75} roughness={0.2} />
      </mesh>
      {/* Violet speech node */}
      <mesh position={[0.42, -0.14, 0]} scale={[1.15, 0.9, 0.8]}>
        <sphereGeometry args={[0.3, 18, 18]} />
        <meshStandardMaterial color={VIOLET} emissive={INDIGO} emissiveIntensity={0.6} metalness={0.75} roughness={0.2} />
      </mesh>
      {/* Linking bridge */}
      <mesh rotation={[0, 0, -0.32]}>
        <cylinderGeometry args={[0.055, 0.055, 0.86, 12]} />
        <meshStandardMaterial color="#FDE68A" emissive={GOLD} emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

function ExecutionScaleMesh({ animate }: { animate: boolean }) {
  const beamRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (animate && beamRef.current) {
      beamRef.current.rotation.z = Math.sin(clock.elapsedTime * 1.5) * 0.12;
    }
  });
  return (
    <group>
      {/* Center pillar */}
      <mesh position={[0, -0.12, 0]}>
        <cylinderGeometry args={[0.05, 0.12, 0.82, 12]} />
        <meshStandardMaterial color={GOLD} emissive={DEEP_GOLD} emissiveIntensity={0.45} metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Base */}
      <mesh position={[0, -0.52, 0]}>
        <cylinderGeometry args={[0.34, 0.38, 0.08, 18]} />
        <meshStandardMaterial color={GOLD} emissive={DEEP_GOLD} emissiveIntensity={0.35} metalness={0.85} roughness={0.25} />
      </mesh>
      {/* Tilting beam + pans */}
      <group ref={beamRef} position={[0, 0.28, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.035, 0.035, 1.15, 10]} />
          <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.5} metalness={0.9} roughness={0.18} />
        </mesh>
        <mesh position={[-0.5, -0.24, 0]}>
          <cylinderGeometry args={[0.2, 0.14, 0.1, 16]} />
          <meshStandardMaterial color={GOLD} emissive={DEEP_GOLD} emissiveIntensity={0.6} metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0.5, -0.24, 0]}>
          <cylinderGeometry args={[0.2, 0.14, 0.1, 16]} />
          <meshStandardMaterial color={VIOLET} emissive={INDIGO} emissiveIntensity={0.6} metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

export function PillarIcon3D({ kind }: { kind: PillarIconKind }) {
  const reduced = Boolean(useReducedMotion());
  const [can3D] = useState(canRender3D);
  const FallbackIcon = FALLBACK_ICONS[kind];

  const fallback = (
    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/15 text-gold">
      <FallbackIcon className="h-6 w-6" aria-hidden="true" />
    </span>
  );

  if (!can3D) return fallback;

  return (
    <div className="h-14 w-14 shrink-0" aria-hidden="true">
      <SceneBoundary fallback={fallback}>
        <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.1, 2.5], fov: 38 }} gl={{ antialias: true, alpha: true }}>
          <ambientLight intensity={0.95} />
          <pointLight position={[1.5, 2, 2]} intensity={2.2} color={GOLD} />
          <pointLight position={[-1.5, -1, 2]} intensity={1.4} color={VIOLET} />
          {kind === "trust" && <TrustShieldMesh animate={!reduced} />}
          {kind === "growth" && <GrowthCoinsMesh animate={!reduced} />}
          {kind === "strategy" && <StrategyNodesMesh animate={!reduced} />}
          {kind === "execution" && <ExecutionScaleMesh animate={!reduced} />}
        </Canvas>
      </SceneBoundary>
    </div>
  );
}
