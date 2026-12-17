import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";
import { DEEP_GOLD, GOLD, isLightweightDevice, SceneBoundary } from "./SceneBoundary";

function BgAstroScene({ isNight, lightweight }: { isNight: boolean; lightweight: boolean }) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const leftDiamondRef = useRef<THREE.Mesh>(null);
  const rightDiamondRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock, pointer }, delta) => {
    if (outerRingRef.current) outerRingRef.current.rotation.z += delta * 0.08;
    if (innerRingRef.current) innerRingRef.current.rotation.z -= delta * 0.12;
    if (leftDiamondRef.current) leftDiamondRef.current.rotation.y = clock.elapsedTime * 0.45;
    if (rightDiamondRef.current) rightDiamondRef.current.rotation.y = -clock.elapsedTime * 0.45;
    if (!lightweight && outerRingRef.current) {
      outerRingRef.current.rotation.x = THREE.MathUtils.lerp(
        outerRingRef.current.rotation.x,
        0.35 + pointer.y * 0.12,
        0.03,
      );
      outerRingRef.current.rotation.y = THREE.MathUtils.lerp(
        outerRingRef.current.rotation.y,
        -0.2 + pointer.x * 0.15,
        0.03,
      );
    }
  });

  const ringColor = isNight ? GOLD : DEEP_GOLD;

  return (
    <group>
      <mesh ref={outerRingRef} position={[0, 0, -2.2]} rotation={[0.35, -0.2, 0]}>
        <torusGeometry args={[3.4, 0.018, 12, lightweight ? 48 : 88]} />
        <meshStandardMaterial color={ringColor} transparent opacity={0.28} metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh ref={innerRingRef} position={[0, 0, -2.2]} rotation={[-0.28, 0.25, 0]}>
        <torusGeometry args={[2.55, 0.014, 12, lightweight ? 40 : 72]} />
        <meshStandardMaterial color={GOLD} transparent opacity={0.22} metalness={0.9} roughness={0.2} />
      </mesh>

      <Float speed={1.4} floatIntensity={0.35} position={[-3.2, 1.15, -1.2]}>
        <mesh ref={leftDiamondRef} rotation={[0, Math.PI / 4, 0]}>
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial color={GOLD} emissive={DEEP_GOLD} emissiveIntensity={0.4} metalness={0.9} roughness={0.18} />
        </mesh>
      </Float>
      <Float speed={1.6} floatIntensity={0.35} position={[3.2, -1.05, -1.2]}>
        <mesh ref={rightDiamondRef} rotation={[0, Math.PI / 4, 0]}>
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial color={GOLD} emissive={DEEP_GOLD} emissiveIntensity={0.4} metalness={0.9} roughness={0.18} />
        </mesh>
      </Float>

      {!lightweight && (
        <>
          <Float speed={1.8} floatIntensity={0.3} position={[-3.6, -1.1, -0.8]}>
            <mesh>
              <sphereGeometry args={[0.15, 20, 20]} />
              <meshPhysicalMaterial color={GOLD} emissive={DEEP_GOLD} emissiveIntensity={0.3} metalness={0.95} roughness={0.1} clearcoat={1} />
            </mesh>
          </Float>
          <Float speed={1.5} floatIntensity={0.3} position={[3.6, 1.2, -0.8]}>
            <mesh>
              <sphereGeometry args={[0.14, 20, 20]} />
              <meshPhysicalMaterial color={GOLD} emissive={DEEP_GOLD} emissiveIntensity={0.3} metalness={0.95} roughness={0.1} clearcoat={1} />
            </mesh>
          </Float>
        </>
      )}

      <Sparkles count={lightweight ? 14 : 36} scale={[9, 5, 2]} size={2} speed={0.35} color={GOLD} />
    </group>
  );
}

export function FormBackground3D({ isNight }: { isNight: boolean }) {
  const reduced = Boolean(useReducedMotion());
  const lightweight = isLightweightDevice() || reduced;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 opacity-65">
      <SceneBoundary fallback={null}>
        <Canvas
          dpr={lightweight ? [1, 1.2] : [1, 1.5]}
          camera={{ position: [0, 0, 5.5], fov: 45 }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={isNight ? 0.6 : 0.9} />
          <pointLight position={[-3, 2, 3]} intensity={1.8} color={GOLD} />
          <pointLight position={[3, -2, 3]} intensity={1.5} color={DEEP_GOLD} />
          <BgAstroScene isNight={isNight} lightweight={lightweight} />
        </Canvas>
      </SceneBoundary>
    </div>
  );
}
