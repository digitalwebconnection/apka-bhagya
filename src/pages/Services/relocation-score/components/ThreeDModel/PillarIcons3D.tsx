import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import { Briefcase, HeartHandshake, Home, ShieldCheck } from "lucide-react";
import * as THREE from "three";
import { canRender3D, DEEP_GOLD, EMERALD, GOLD, SceneBoundary, VIOLET, VIOLET_DEEP } from "./SceneBoundary";

export type RelocationPillarKind = "career" | "home" | "relationship" | "health";

const FALLBACK_ICONS: Record<RelocationPillarKind, typeof Briefcase> = {
  career: Briefcase,
  home: Home,
  relationship: HeartHandshake,
  health: ShieldCheck,
};

function CareerCoinsMesh({ animate }: { animate: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (animate && ref.current) ref.current.rotation.y = clock.elapsedTime * 0.75;
  });
  return (
    <group ref={ref} position={[0, -0.08, 0]}>
      <mesh position={[-0.22, -0.25, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.1, 20]} />
        <meshStandardMaterial color={GOLD} emissive={DEEP_GOLD} emissiveIntensity={0.45} metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.1, 20]} />
        <meshStandardMaterial color={VIOLET} emissive={VIOLET_DEEP} emissiveIntensity={0.45} metalness={0.8} roughness={0.22} />
      </mesh>
      <mesh position={[0.22, 0.15, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.1, 20]} />
        <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.6} metalness={0.9} roughness={0.15} />
      </mesh>
      <mesh position={[0.22, 0.46, 0]}>
        <coneGeometry args={[0.16, 0.32, 8]} />
        <meshStandardMaterial color="#FFFBEB" emissive={GOLD} emissiveIntensity={0.85} metalness={0.8} roughness={0.15} />
      </mesh>
    </group>
  );
}

function HomeMesh({ animate }: { animate: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (animate && ref.current) ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.9) * 0.4;
  });
  return (
    <group ref={ref} position={[0, -0.08, 0]}>
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[0.72, 0.56, 0.64]} />
        <meshStandardMaterial color="#FFFBEB" emissive={DEEP_GOLD} emissiveIntensity={0.28} metalness={0.35} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.38, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.62, 0.44, 4]} />
        <meshStandardMaterial color={GOLD} emissive={DEEP_GOLD} emissiveIntensity={0.45} metalness={0.75} roughness={0.2} />
      </mesh>
      <mesh position={[0, -0.2, 0.33]}>
        <boxGeometry args={[0.2, 0.34, 0.04]} />
        <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.85} />
      </mesh>
    </group>
  );
}

function RelationshipNodesMesh({ animate }: { animate: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (animate && ref.current) {
      ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.85) * 0.45;
      ref.current.rotation.z = Math.sin(clock.elapsedTime * 1.1) * 0.08;
    }
  });
  return (
    <group ref={ref}>
      <mesh position={[-0.36, 0.12, 0]}>
        <sphereGeometry args={[0.28, 18, 18]} />
        <meshStandardMaterial color={GOLD} emissive={DEEP_GOLD} emissiveIntensity={0.55} metalness={0.75} roughness={0.2} />
      </mesh>
      <mesh position={[0.36, -0.12, 0]}>
        <sphereGeometry args={[0.28, 18, 18]} />
        <meshStandardMaterial color={VIOLET} emissive={VIOLET_DEEP} emissiveIntensity={0.55} metalness={0.75} roughness={0.2} />
      </mesh>
      <mesh rotation={[0, 0, -0.32]}>
        <cylinderGeometry args={[0.05, 0.05, 0.78, 12]} />
        <meshStandardMaterial color="#FDE68A" emissive={GOLD} emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

function HealthShieldMesh({ animate }: { animate: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (animate && ref.current) ref.current.rotation.y = Math.sin(clock.elapsedTime * 1.1) * 0.38;
  });
  return (
    <group ref={ref}>
      <mesh scale={[1, 1.18, 0.35]}>
        <octahedronGeometry args={[0.68, 0]} />
        <meshStandardMaterial color={GOLD} emissive={DEEP_GOLD} emissiveIntensity={0.45} metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0, 0.24]}>
        <octahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial color={EMERALD} emissive={EMERALD} emissiveIntensity={0.65} metalness={0.6} roughness={0.2} />
      </mesh>
    </group>
  );
}

export function PillarIcon3D({ kind }: { kind: RelocationPillarKind }) {
  const reduced = Boolean(useReducedMotion());
  const Fallback = FALLBACK_ICONS[kind];
  const webgl = canRender3D();

  if (!webgl) {
    return (
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/40 bg-gold/15 text-amber-600 dark:text-gold">
        <Fallback className="h-6 w-6" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="h-14 w-14 shrink-0" aria-hidden="true">
      <SceneBoundary
        fallback={
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/40 bg-gold/15 text-amber-600 dark:text-gold">
            <Fallback className="h-6 w-6" />
          </div>
        }
      >
        <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 2.6], fov: 38 }} gl={{ antialias: true, alpha: true }}>
          <ambientLight intensity={0.9} />
          <pointLight position={[2, 2, 3]} intensity={2} color={GOLD} />
          <pointLight position={[-2, -1, 2]} intensity={1.2} color={VIOLET} />
          {kind === "career" && <CareerCoinsMesh animate={!reduced} />}
          {kind === "home" && <HomeMesh animate={!reduced} />}
          {kind === "relationship" && <RelationshipNodesMesh animate={!reduced} />}
          {kind === "health" && <HealthShieldMesh animate={!reduced} />}
        </Canvas>
      </SceneBoundary>
    </div>
  );
}
