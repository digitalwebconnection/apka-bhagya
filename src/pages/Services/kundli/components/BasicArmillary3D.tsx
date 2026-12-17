import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";

interface BasicArmillary3DProps {
  isNight: boolean;
}

function ArmillaryMesh({
  isNight,
  reducedMotion,
}: {
  isNight: boolean;
  reducedMotion: boolean;
}) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const midRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const planetGroupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    if (outerRingRef.current) outerRingRef.current.rotation.z += delta * 0.18;
    if (midRingRef.current) midRingRef.current.rotation.x += delta * 0.24;
    if (innerRingRef.current) innerRingRef.current.rotation.y += delta * 0.32;
    if (planetGroupRef.current) planetGroupRef.current.rotation.y -= delta * 0.35;
  });

  const brassColor = isNight ? "#FACC15" : "#8B5A2B";
  const ringSecondary = isNight ? "#D97706" : "#A67C52";
  const coreColor = isNight ? "#FDE047" : "#D97706";

  return (
    <Float
      speed={reducedMotion ? 0 : 1.8}
      rotationIntensity={reducedMotion ? 0 : 0.25}
      floatIntensity={reducedMotion ? 0 : 0.35}
    >
      <group scale={1.08}>
        {/* Central Celestial Core */}
        <mesh>
          <icosahedronGeometry args={[0.36, 2]} />
          <meshStandardMaterial
            color={coreColor}
            emissive={isNight ? "#CA8A04" : "#92400E"}
            emissiveIntensity={isNight ? 0.65 : 0.25}
            roughness={0.28}
            metalness={0.85}
          />
        </mesh>

        {/* Outer Ecliptic Ring */}
        <mesh ref={outerRingRef} rotation={[Math.PI / 3, 0.2, 0]}>
          <torusGeometry args={[1.38, 0.028, 16, 72]} />
          <meshStandardMaterial
            color={brassColor}
            roughness={0.25}
            metalness={0.88}
          />
        </mesh>

        {/* Middle Meridian Ring */}
        <mesh ref={midRingRef} rotation={[0.45, Math.PI / 4, 0.3]}>
          <torusGeometry args={[1.08, 0.022, 16, 64]} />
          <meshStandardMaterial
            color={ringSecondary}
            roughness={0.3}
            metalness={0.85}
          />
        </mesh>

        {/* Inner Nakshatra Ring */}
        <mesh ref={innerRingRef} rotation={[Math.PI / 2.2, -0.35, 0]}>
          <torusGeometry args={[0.78, 0.018, 16, 56]} />
          <meshStandardMaterial
            color={brassColor}
            roughness={0.25}
            metalness={0.9}
          />
        </mesh>

        {/* Orbiting Graha (Planet) Nodes */}
        <group ref={planetGroupRef}>
          <mesh position={[1.38, 0, 0]}>
            <sphereGeometry args={[0.095, 20, 20]} />
            <meshStandardMaterial
              color={isNight ? "#FEF08A" : "#7C4D2B"}
              emissive={isNight ? "#FACC15" : "#7C4D2B"}
              emissiveIntensity={isNight ? 0.5 : 0.15}
              metalness={0.6}
              roughness={0.3}
            />
          </mesh>
          <mesh position={[-0.95, 0.68, 0.4]}>
            <sphereGeometry args={[0.075, 20, 20]} />
            <meshStandardMaterial
              color={isNight ? "#F59E0B" : "#B45309"}
              metalness={0.7}
              roughness={0.28}
            />
          </mesh>
        </group>
      </group>
    </Float>
  );
}

export default function BasicArmillary3D({ isNight }: BasicArmillary3DProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <div
      className="relative h-52 w-full cursor-grab active:cursor-grabbing sm:h-56"
      aria-label="Interactive 3D Vedic Armillary Sphere"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.35, 4.1], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={isNight ? 0.65 : 0.9} />
        <directionalLight
          position={[4, 5, 4]}
          intensity={isNight ? 1.8 : 2.1}
          color={isNight ? "#FEF08A" : "#FFF7ED"}
        />
        <pointLight
          position={[-3, -2, 3]}
          intensity={isNight ? 0.9 : 0.7}
          color={isNight ? "#FACC15" : "#D97706"}
        />
        <ArmillaryMesh
          isNight={isNight}
          reducedMotion={prefersReducedMotion}
        />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={!prefersReducedMotion}
          autoRotateSpeed={0.9}
        />
      </Canvas>
      <span className="pointer-events-none absolute right-2 bottom-1 text-[10px] tracking-wider text-(--tone-body)/75 uppercase">
        Drag to rotate
      </span>
    </div>
  );
}
