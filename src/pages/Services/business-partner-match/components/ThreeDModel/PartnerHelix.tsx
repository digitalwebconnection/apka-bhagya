import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { DEEP_GOLD, GOLD } from "./SceneBoundary";

export interface PartnerHelixProps {
  progress: number;
  animate: boolean;
  lightweight?: boolean;
}

const HAND_IMG = "/images/business-partner/handshake-only.png"; // 960 x 476
const HAND_ASPECT = 960 / 476;

/**
 * Business-suited handshake above the glowing gold podium, with glossy floating gold spheres.
 */
export default function PartnerHelix({
  animate,
  lightweight = false,
}: PartnerHelixProps) {
  const rawHandTex = useTexture(HAND_IMG);
  const handTex = useMemo(() => {
    const tex = rawHandTex.clone();
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }, [rawHandTex]);

  useEffect(() => {
    return () => {
      handTex.dispose();
    };
  }, [handTex]);

  const handGroupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!animate || !handGroupRef.current) return;
    const t = clock.elapsedTime;
    const pump = Math.sin(t * 2.6);
    handGroupRef.current.position.y = -0.58 + pump * 0.055;
    handGroupRef.current.rotation.z = Math.sin(t * 1.3) * 0.028;
  });

  const handH = 1.32;

  return (
    <group>
      {/* Glossy floating gold spheres */}
      {!lightweight && (
        <>
          <Float speed={animate ? 1.5 : 0} floatIntensity={0.25} position={[-1.35, -1.15, 0.25]}>
            <mesh>
              <sphereGeometry args={[0.105, 24, 24]} />
              <meshPhysicalMaterial
                color={GOLD}
                emissive={DEEP_GOLD}
                emissiveIntensity={0.35}
                metalness={0.95}
                roughness={0.08}
                clearcoat={1}
              />
            </mesh>
          </Float>
          <Float speed={animate ? 1.8 : 0} floatIntensity={0.28} position={[1.25, 1.48, 0.2]}>
            <mesh>
              <sphereGeometry args={[0.095, 24, 24]} />
              <meshPhysicalMaterial
                color={GOLD}
                emissive={DEEP_GOLD}
                emissiveIntensity={0.35}
                metalness={0.95}
                roughness={0.08}
                clearcoat={1}
              />
            </mesh>
          </Float>
        </>
      )}

      {/* Handshake positioned cleanly above the gold podium */}
      <group ref={handGroupRef} position={[0, -0.58, 0.1]}>
        <mesh>
          <planeGeometry args={[handH * HAND_ASPECT, handH]} />
          <meshBasicMaterial map={handTex} transparent alphaTest={0.05} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
