import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { DEEP_GOLD, GOLD, MERGED_GLOW } from "./SceneBoundary";

export interface GrowthStairsProps {
  progress: number;
  animate: boolean;
  lightweight?: boolean;
  isNight: boolean;
}

// 5 glossy golden bars stepping up from left to right (matching reference 1:1)
const FIVE_GOLD_BARS = [
  { x: -0.76, h: 0.28 },
  { x: -0.38, h: 0.44 },
  { x: 0.0, h: 0.62 },
  { x: 0.38, h: 0.84 },
  { x: 0.76, h: 1.12 },
];

const ARROW_POINTS: Array<[number, number, number]> = [
  [-0.78, 0.48, 0.14],
  [-0.1, 0.82, 0.14],
  [0.14, 0.74, 0.14],
  [0.82, 1.34, 0.14],
];

function createBeveledArrowHead(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.17);
  shape.lineTo(-0.14, -0.1);
  shape.lineTo(0.14, -0.1);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 4,
  });
  geo.center();
  return geo;
}

/**
 * 5 glossy golden bar-chart columns with rising gold arrow,
 * glowing gold podium/platter, and swirling golden orbit ring around the handshake.
 */
export default function GrowthStairs({
  progress,
  animate,
  lightweight = false,
}: GrowthStairsProps) {
  const chartRef = useRef<THREE.Group>(null);
  const orbitRingRef = useRef<THREE.Mesh>(null);
  const podiumGlowRef = useRef<THREE.Mesh>(null);

  const clamped = Math.max(0.25, Math.min(1, progress));

  const arrowTube = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      ARROW_POINTS.map((p) => new THREE.Vector3(...p)),
      false,
      "catmullrom",
      0.06,
    );
    return new THREE.TubeGeometry(curve, 32, 0.036, 10, false);
  }, []);

  const arrowHeadGeo = useMemo(() => createBeveledArrowHead(), []);

  useFrame(({ clock }, delta) => {
    if (!animate) return;
    const t = clock.elapsedTime;
    if (chartRef.current) {
      chartRef.current.position.y = 0.22 + Math.sin(t * 1.25 + 0.6) * 0.035;
    }
    if (orbitRingRef.current) {
      orbitRingRef.current.rotation.z += delta * 0.35;
    }
    if (podiumGlowRef.current) {
      const pulse = 0.34 + Math.sin(t * 2.0) * 0.12 + clamped * 0.12;
      (podiumGlowRef.current.material as THREE.MeshBasicMaterial).opacity = pulse;
    }
  });

  return (
    <group>
      {/* 5 Glossy Golden Bar-Chart Columns + Rising Gold Arrow above the handshake */}
      <group ref={chartRef} position={[0, 0.22, -0.04]}>
        {FIVE_GOLD_BARS.map((bar, i) => (
          <RoundedBox
            key={i}
            args={[0.26, bar.h, 0.24]}
            radius={0.045}
            smoothness={4}
            position={[bar.x, bar.h / 2, 0]}
          >
            <meshPhysicalMaterial
              color={GOLD}
              emissive={DEEP_GOLD}
              emissiveIntensity={0.28 + clamped * 0.15}
              metalness={0.85}
              roughness={0.16}
              clearcoat={1}
            />
          </RoundedBox>
        ))}

        {/* Golden zigzag rising arrow */}
        <mesh geometry={arrowTube}>
          <meshPhysicalMaterial
            color="#FDE047"
            emissive={GOLD}
            emissiveIntensity={0.45}
            metalness={0.88}
            roughness={0.14}
            clearcoat={1}
          />
        </mesh>
        <mesh geometry={arrowHeadGeo} position={[0.85, 1.38, 0.14]} rotation={[0, 0, -0.72]}>
          <meshPhysicalMaterial
            color="#FDE047"
            emissive={GOLD}
            emissiveIntensity={0.5}
            metalness={0.88}
            roughness={0.14}
            clearcoat={1}
          />
        </mesh>
      </group>

      {/* Golden Orbit Ring swirling around the handshake */}
      <mesh
        ref={orbitRingRef}
        position={[0, -0.52, 0.05]}
        rotation={[Math.PI / 2.35, -0.18, 0]}
      >
        <torusGeometry args={[1.68, 0.022, 12, lightweight ? 48 : 84]} />
        <meshStandardMaterial
          color={GOLD}
          emissive={DEEP_GOLD}
          emissiveIntensity={0.65 + clamped * 0.4}
          metalness={0.92}
          roughness={0.14}
        />
      </mesh>

      {/* Glowing Gold Podium / Platter at the bottom */}
      <group position={[0, -1.48, 0]}>
        <mesh ref={podiumGlowRef} position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.38, 40]} />
          <meshBasicMaterial color={MERGED_GLOW} transparent opacity={0.38} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[1.08, 1.14, 0.1, 48]} />
          <meshStandardMaterial
            color={GOLD}
            emissive={DEEP_GOLD}
            emissiveIntensity={0.28}
            metalness={0.92}
            roughness={0.18}
          />
        </mesh>
        <mesh position={[0, -0.04, 0]}>
          <cylinderGeometry args={[1.22, 1.26, 0.08, 48]} />
          <meshStandardMaterial
            color={DEEP_GOLD}
            emissive="#92400E"
            emissiveIntensity={0.2}
            metalness={0.88}
            roughness={0.24}
          />
        </mesh>
      </group>
    </group>
  );
}
