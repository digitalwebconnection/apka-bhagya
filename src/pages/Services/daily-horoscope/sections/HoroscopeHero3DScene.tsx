import { useMemo, useRef, useState } from "react";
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
import type { ZodiacSlug } from "../../../../data/horoscope/signs";

interface HoroscopeHero3DSceneProps {
  slug: ZodiacSlug;
  signIndex: number;
  isNight: boolean;
}

function GlassyHoroscopeChakra({
  signIndex,
  isNight,
  reducedMotion,
}: {
  signIndex: number;
  isNight: boolean;
  reducedMotion: boolean;
}) {
  const tabletRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Group>(null);

  const goldHex = isNight ? "#FACC15" : "#CA8A04";

  // 12 radial house dividers on the glass disc
  const spokes = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const angle = (i / 12) * Math.PI * 2;
      return {
        pos: [Math.cos(angle) * 0.9, Math.sin(angle) * 0.9, 0.05] as [
          number,
          number,
          number,
        ],
        rotZ: angle + Math.PI / 2,
      };
    });
  }, []);

  // 12 Rashi gems around the outer bezel
  const rashiGems = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const isCurrent = i === signIndex;
      return {
        pos: [Math.cos(angle) * 1.18, Math.sin(angle) * 1.18, 0.065] as [
          number,
          number,
          number,
        ],
        isCurrent,
        r: isCurrent ? 0.085 : 0.042,
        color: isCurrent ? "#FEF08A" : i % 2 === 0 ? "#FACC15" : "#FAF7F2",
        emissive: isCurrent ? "#FACC15" : "#CA8A04",
      };
    });
  }, [signIndex]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    if (tabletRef.current) {
      tabletRef.current.rotation.y =
        -0.22 + Math.sin(state.clock.elapsedTime * 0.55) * 0.16;
      tabletRef.current.rotation.x =
        0.16 + Math.cos(state.clock.elapsedTime * 0.45) * 0.07;
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.25;
    }
  });

  return (
    <group position={[0, 0.05, 0]}>
      <Float
        speed={reducedMotion ? 0 : 1.6}
        rotationIntensity={reducedMotion ? 0 : 0.1}
        floatIntensity={reducedMotion ? 0 : 0.24}
      >
        <group ref={tabletRef} rotation={[0.16, -0.22, 0]}>
          {/* Crystal-Clear Frosted Glass Horoscope Disc */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[1.32, 1.32, 0.07, 64]} />
            <meshPhysicalMaterial
              color={isNight ? "#FFFBEB" : "#FFFFFF"}
              transparent
              opacity={isNight ? 0.16 : 0.34}
              roughness={0.08}
              metalness={0.04}
              clearcoat={1}
              clearcoatRoughness={0.04}
              reflectivity={0.95}
            />
          </mesh>

          {/* Outer Metallic Gold Bezel */}
          <mesh position={[0, 0, 0.04]}>
            <torusGeometry args={[1.32, 0.024, 16, 96]} />
            <meshStandardMaterial
              color={goldHex}
              metalness={0.92}
              roughness={0.16}
              emissive={goldHex}
              emissiveIntensity={isNight ? 0.28 : 0.1}
            />
          </mesh>

          {/* Inner Concentric Gold Ring */}
          <mesh position={[0, 0, 0.045]}>
            <torusGeometry args={[0.98, 0.014, 16, 96]} />
            <meshStandardMaterial
              color={goldHex}
              metalness={0.9}
              roughness={0.18}
            />
          </mesh>

          {/* Central Gold Ring */}
          <mesh position={[0, 0, 0.048]}>
            <torusGeometry args={[0.48, 0.014, 16, 80]} />
            <meshStandardMaterial
              color={goldHex}
              metalness={0.9}
              roughness={0.18}
            />
          </mesh>

          {/* 12 Radial House Divider Bars */}
          {spokes.map((s, i) => (
            <mesh key={i} position={s.pos} rotation={[0, 0, s.rotZ]}>
              <boxGeometry args={[0.016, 0.64, 0.014]} />
              <meshStandardMaterial
                color={goldHex}
                metalness={0.88}
                roughness={0.2}
              />
            </mesh>
          ))}

          {/* 8-Point Vedic Star (Two Interlocking Gold Frames) */}
          {[0, Math.PI / 4].map((rotZ, idx) => (
            <group key={idx} rotation={[0, 0, rotZ]} position={[0, 0, 0.052]}>
              {[
                [0, 0.34, 0],
                [0, -0.34, 0],
                [-0.34, 0, Math.PI / 2],
                [0.34, 0, Math.PI / 2],
              ].map(([x, y, rz], bIdx) => (
                <mesh key={bIdx} position={[x, y, 0]} rotation={[0, 0, rz]}>
                  <boxGeometry args={[0.695, 0.018, 0.018]} />
                  <meshStandardMaterial
                    color={goldHex}
                    metalness={0.92}
                    roughness={0.16}
                    emissive={goldHex}
                    emissiveIntensity={isNight ? 0.25 : 0.08}
                  />
                </mesh>
              ))}
            </group>
          ))}

          {/* Central Glowing Sun/Atma Gem */}
          <mesh position={[0, 0, 0.08]}>
            <sphereGeometry args={[0.14, 32, 32]} />
            <meshStandardMaterial
              color="#FACC15"
              emissive="#EAB308"
              emissiveIntensity={isNight ? 0.85 : 0.4}
              metalness={0.65}
              roughness={0.18}
            />
          </mesh>

          {/* 12 Rashi Gems around the Dial */}
          {rashiGems.map((gem, i) => (
            <mesh key={i} position={gem.pos}>
              <sphereGeometry args={[gem.r, 24, 24]} />
              <meshStandardMaterial
                color={gem.color}
                emissive={gem.emissive}
                emissiveIntensity={
                  gem.isCurrent ? 1.15 : isNight ? 0.35 : 0.14
                }
                metalness={0.7}
                roughness={0.2}
              />
            </mesh>
          ))}
        </group>

        {/* Outer Tilted Celestial Orbit Ring */}
        <group ref={outerRingRef} rotation={[Math.PI / 2.6, 0.24, 0]}>
          <mesh>
            <torusGeometry args={[1.66, 0.012, 16, 96]} />
            <meshStandardMaterial
              color={goldHex}
              metalness={0.88}
              roughness={0.2}
              transparent
              opacity={0.65}
            />
          </mesh>
        </group>
      </Float>

      <Sparkles
        count={isNight ? 44 : 26}
        scale={[4.5, 4.0, 2.5]}
        size={isNight ? 2.2 : 1.8}
        speed={reducedMotion ? 0 : 0.24}
        color={goldHex}
        opacity={isNight ? 0.72 : 0.5}
      />

      <ContactShadows
        position={[0, -1.65, 0]}
        opacity={isNight ? 0.35 : 0.18}
        scale={5.5}
        blur={2.4}
        far={4}
      />
    </group>
  );
}

export default function HoroscopeHero3DScene({
  signIndex,
  isNight,
}: HoroscopeHero3DSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const [webglAvailable] = useState(() => {
    try {
      const c = document.createElement("canvas");
      return Boolean(
        c.getContext("webgl2") ||
          c.getContext("webgl") ||
          c.getContext("experimental-webgl"),
      );
    } catch {
      return false;
    }
  });

  if (!webglAvailable) {
    return null;
  }

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.1, 4.6], fov: 40 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      }}
      style={{ background: "transparent" }}
      className="h-full w-full cursor-grab active:cursor-grabbing"
    >
      <ambientLight intensity={isNight ? 0.65 : 1.05} />
      <directionalLight
        position={[4, 4, 5]}
        intensity={isNight ? 2.3 : 2.0}
        color="#FFFBEB"
      />
      <pointLight
        position={[-3, -2, 3]}
        intensity={isNight ? 1.4 : 0.85}
        color="#FACC15"
      />
      <Environment preset="city" environmentIntensity={isNight ? 0.55 : 0.8} />

      <GlassyHoroscopeChakra
        signIndex={signIndex}
        isNight={isNight}
        reducedMotion={Boolean(prefersReducedMotion)}
      />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        rotateSpeed={0.65}
      />
    </Canvas>
  );
}
