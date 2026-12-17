import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  OrbitControls,
  Sparkles,
} from "@react-three/drei";
import * as THREE from "three";
import { useReducedMotion } from "framer-motion";

interface FinalCTA3DSceneProps {
  accentColor: string;
  isNight: boolean;
  speedMultiplier?: number;
}

function GlassyKundliSculpture({
  accentColor,
  isNight,
  speedMultiplier = 1,
  reducedMotion,
}: {
  accentColor: string;
  isNight: boolean;
  speedMultiplier: number;
  reducedMotion: boolean;
}) {
  const tabletGroupRef = useRef<THREE.Group>(null);
  const orbitGroupRef = useRef<THREE.Group>(null);

  // Diagonal & diamond Kundli bars on a 2.1 x 2.1 glass slate
  const kundliBars = useMemo(
    () => [
      // Outer border bars
      { pos: [0, 1.05, 0.055] as [number, number, number], rot: [0, 0, 0] as [number, number, number], len: 2.13 },
      { pos: [0, -1.05, 0.055] as [number, number, number], rot: [0, 0, 0] as [number, number, number], len: 2.13 },
      { pos: [-1.05, 0, 0.055] as [number, number, number], rot: [0, 0, Math.PI / 2] as [number, number, number], len: 2.13 },
      { pos: [1.05, 0, 0.055] as [number, number, number], rot: [0, 0, Math.PI / 2] as [number, number, number], len: 2.13 },
      // Cross diagonals
      { pos: [0, 0, 0.058] as [number, number, number], rot: [0, 0, Math.PI / 4] as [number, number, number], len: 2.94 },
      { pos: [0, 0, 0.058] as [number, number, number], rot: [0, 0, -Math.PI / 4] as [number, number, number], len: 2.94 },
      // Inner diamond
      { pos: [-0.525, 0.525, 0.062] as [number, number, number], rot: [0, 0, Math.PI / 4] as [number, number, number], len: 1.48 },
      { pos: [0.525, 0.525, 0.062] as [number, number, number], rot: [0, 0, -Math.PI / 4] as [number, number, number], len: 1.48 },
      { pos: [-0.525, -0.525, 0.062] as [number, number, number], rot: [0, 0, -Math.PI / 4] as [number, number, number], len: 1.48 },
      { pos: [0.525, -0.525, 0.062] as [number, number, number], rot: [0, 0, Math.PI / 4] as [number, number, number], len: 1.48 },
    ],
    [],
  );

  // Harmonized Gold, Pearl & Amber planet gems positioned cleanly in Bhava houses
  const planetGems = useMemo(
    () => [
      { pos: [0, 0.56, 0.13] as [number, number, number], r: 0.1, color: "#FACC15", emissive: "#EAB308" },
      { pos: [-0.56, 0, 0.13] as [number, number, number], r: 0.08, color: "#FAF7F2", emissive: "#E2E8F0" },
      { pos: [0, -0.56, 0.13] as [number, number, number], r: 0.09, color: "#FDE047", emissive: "#CA8A04" },
      { pos: [0.56, 0, 0.13] as [number, number, number], r: 0.08, color: "#F59E0B", emissive: "#B45309" },
      { pos: [-0.56, 0.72, 0.12] as [number, number, number], r: 0.06, color: "#FEF3C7", emissive: "#CA8A04" },
      { pos: [0.56, -0.72, 0.12] as [number, number, number], r: 0.06, color: "#FACC15", emissive: "#CA8A04" },
    ],
    [],
  );

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const s = delta * speedMultiplier;
    if (tabletGroupRef.current) {
      tabletGroupRef.current.rotation.y =
        -0.25 + Math.sin(state.clock.elapsedTime * 0.55) * 0.16;
      tabletGroupRef.current.rotation.x =
        0.16 + Math.cos(state.clock.elapsedTime * 0.45) * 0.07;
    }
    if (orbitGroupRef.current) {
      orbitGroupRef.current.rotation.z += s * 0.32;
    }
  });

  return (
    <group position={[0, 0.05, 0]}>
      <Float
        speed={reducedMotion ? 0 : 1.6}
        rotationIntensity={reducedMotion ? 0 : 0.12}
        floatIntensity={reducedMotion ? 0 : 0.25}
      >
        {/* Tilted Crystal-Clear Frosted Glass Kundli Tablet */}
        <group ref={tabletGroupRef} rotation={[0.16, -0.25, 0]}>
          {/* Clear Frosted Glass Slate (no muddy backing, no double refraction) */}
          <mesh>
            <boxGeometry args={[2.1, 2.1, 0.08]} />
            <meshPhysicalMaterial
              color={isNight ? "#FFFBEB" : "#FFFFFF"}
              transparent
              opacity={isNight ? 0.16 : 0.34}
              roughness={0.08}
              metalness={0.04}
              clearcoat={1}
              clearcoatRoughness={0.04}
              reflectivity={0.95}
              ior={1.45}
              depthWrite={false}
            />
          </mesh>

          {/* Subtle inner glow plane */}
          <mesh position={[0, 0, -0.045]}>
            <planeGeometry args={[2.06, 2.06]} />
            <meshBasicMaterial
              color={isNight ? "#FACC15" : "#FEF3C7"}
              transparent
              opacity={isNight ? 0.05 : 0.18}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>

          {/* Raised 24k Champagne-Gold Kundli Geometry Bars */}
          {kundliBars.map((bar, idx) => (
            <mesh key={idx} position={bar.pos} rotation={bar.rot}>
              <boxGeometry args={[bar.len, 0.026, 0.022]} />
              <meshStandardMaterial
                color="#FACC15"
                metalness={0.86}
                roughness={0.16}
                emissive="#CA8A04"
                emissiveIntensity={isNight ? 0.25 : 0.12}
              />
            </mesh>
          ))}

          {/* Center Bindu Jewel (reflects selected intent accent) */}
          <mesh position={[0, 0, 0.11]}>
            <octahedronGeometry args={[0.11, 0]} />
            <meshPhysicalMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={isNight ? 1.1 : 0.65}
              metalness={0.4}
              roughness={0.08}
              clearcoat={1}
            />
          </mesh>

          {/* Cohesive Gold & Pearl Planet Gems in Bhavas */}
          {planetGems.map((gem, idx) => (
            <mesh key={idx} position={gem.pos}>
              <sphereGeometry args={[gem.r, 24, 24]} />
              <meshPhysicalMaterial
                color={gem.color}
                metalness={0.35}
                roughness={0.08}
                clearcoat={1}
                clearcoatRoughness={0.04}
                emissive={gem.emissive}
                emissiveIntensity={isNight ? 0.35 : 0.18}
              />
            </mesh>
          ))}
        </group>

        {/* Orbiting Gold Ring + Surya & Chandra */}
        <group ref={orbitGroupRef} rotation={[1.18, 0.25, 0]}>
          <mesh>
            <torusGeometry args={[1.68, 0.022, 18, 96]} />
            <meshStandardMaterial
              color="#FACC15"
              metalness={0.88}
              roughness={0.16}
              emissive="#CA8A04"
              emissiveIntensity={0.15}
            />
          </mesh>

          {/* Surya Sphere */}
          <mesh position={[1.68, 0, 0]}>
            <sphereGeometry args={[0.14, 24, 24]} />
            <meshStandardMaterial
              color="#FACC15"
              emissive="#F59E0B"
              emissiveIntensity={isNight ? 1.2 : 0.75}
              metalness={0.3}
              roughness={0.15}
            />
          </mesh>

          {/* Chandra Pearl Sphere */}
          <mesh position={[-1.68, 0, 0]}>
            <sphereGeometry args={[0.11, 24, 24]} />
            <meshPhysicalMaterial
              color="#FAF7F2"
              metalness={0.15}
              roughness={0.06}
              clearcoat={1}
              emissive="#E2E8F0"
              emissiveIntensity={isNight ? 0.35 : 0.15}
            />
          </mesh>
        </group>
      </Float>

      {/* Subtle golden cosmic dust */}
      {!reducedMotion && (
        <Sparkles
          count={24}
          scale={3.8}
          size={1.6}
          speed={0.28}
          opacity={isNight ? 0.5 : 0.35}
          color={isNight ? "#FACC15" : "#CA8A04"}
        />
      )}

      <ContactShadows
        position={[0, -1.75, 0]}
        opacity={isNight ? 0.42 : 0.18}
        scale={5.4}
        blur={2.6}
        far={3}
        color={isNight ? "#000000" : "#7C4D2B"}
      />
    </group>
  );
}

export default function FinalCTA3DScene({
  accentColor,
  isNight,
  speedMultiplier = 1,
}: FinalCTA3DSceneProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <div
      className="h-[340px] w-full cursor-grab active:cursor-grabbing sm:h-[390px]"
      title="Drag to rotate 3D Glassy Kundli"
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.3, 5.4], fov: 40 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={isNight ? 0.85 : 1.15} />
        <directionalLight
          position={[5, 6, 4]}
          intensity={isNight ? 2.2 : 2.4}
          color="#FFFBEB"
        />
        <pointLight position={[-4, -2, 3]} intensity={1.4} color="#FACC15" />
        <Environment preset={isNight ? "city" : "sunset"} />
        <GlassyKundliSculpture
          accentColor={accentColor}
          isNight={isNight}
          speedMultiplier={speedMultiplier}
          reducedMotion={prefersReducedMotion}
        />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={!prefersReducedMotion}
          autoRotateSpeed={0.45}
          minPolarAngle={Math.PI / 3.2}
          maxPolarAngle={Math.PI / 1.7}
        />
      </Canvas>
    </div>
  );
}
