import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, Sparkles, Stars } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";
import GrowthStairs from "./GrowthStairs";
import PartnerHelix from "./PartnerHelix";
import { GOLD, isLightweightDevice, SceneBoundary, VIOLET } from "./SceneBoundary";

interface ThreeDModelProps {
  isNight: boolean;
  /** 0-100 compatibility score (result page). Defaults to showcase height (85) on hero. */
  score?: number;
  /** 0-1 legacy intensity prop */
  intensity?: number;
  className?: string;
}

function TwoPillarsScene({
  isNight,
  progress,
  animate,
  lightweight,
}: {
  isNight: boolean;
  progress: number;
  animate: boolean;
  lightweight: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);

  useFrame(({ clock, pointer }) => {
    if (!rootRef.current) return;
    if (!animate) return;
    const t = clock.elapsedTime;
    // Slow auto-rotate + smooth mouse-move parallax
    const targetY = Math.sin(t * 0.28) * 0.14 + (lightweight ? 0 : pointer.x * 0.28);
    const targetX = lightweight ? 0 : -pointer.y * 0.16;
    rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetY, 0.05);
    rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetX, 0.05);
  });

  return (
    <group ref={rootRef} position={[0, -0.15, 0]}>
      <GrowthStairs progress={progress} animate={animate} lightweight={lightweight} isNight={isNight} />
      <PartnerHelix progress={progress} animate={animate} lightweight={lightweight} />
      <Sparkles
        count={lightweight ? 14 : 34}
        scale={[5.2, 4, 2.5]}
        size={lightweight ? 1.6 : 2.1}
        speed={animate ? (lightweight ? 0.2 : 0.4) : 0}
        color={GOLD}
      />
      {isNight && !lightweight && (
        <Stars radius={12} depth={10} count={220} factor={2.2} saturation={0.2} fade speed={animate ? 0.6 : 0} />
      )}
    </group>
  );
}

export function ThreeDFallback({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`relative flex aspect-square w-full items-center justify-center p-6 ${className}`}
    >
      <div className="absolute inset-8 rounded-full bg-radial from-gold/25 via-brown/15 to-transparent blur-2xl" />
      <img
        src="/images/business-partner/handshake-growth.png"
        alt=""
        className="relative h-[86%] w-auto animate-[bounce_3s_ease-in-out_infinite] object-contain drop-shadow-[0_18px_32px_rgba(0,0,0,0.16)]"
      />
    </div>
  );
}

export default function ThreeDModel({
  isNight,
  score,
  intensity,
  className = "",
}: ThreeDModelProps) {
  const reduced = Boolean(useReducedMotion());
  const lightweight = isLightweightDevice();
  const progress =
    typeof score === "number"
      ? Math.max(0, Math.min(1, score / 100))
      : typeof intensity === "number"
        ? Math.max(0.4, Math.min(1, intensity))
        : 0.85;

  return (
    <div
      role="img"
      aria-label="3D Business Partner Match icon: clasped handshake in gold and brown suit cuffs beneath rising gold and brown growth bars with an upward golden trend arrow"
      className={`relative aspect-square w-full max-w-130 ${className}`}
    >
      <SceneBoundary fallback={<ThreeDFallback />}>
        <Canvas
          dpr={lightweight ? [1, 1.25] : [1, 1.6]}
          camera={{ position: [0, 0.1, 4.95], fov: 40 }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={isNight ? 0.65 : 0.9} />
          <pointLight position={[-2.2, 1.2, 3]} intensity={2.1} color={GOLD} />
          <pointLight position={[2.2, 1.8, 3]} intensity={1.7} color="#D97706" />
          <Environment resolution={128}>
            <Lightformer form="rect" intensity={2} position={[-3, 3, 4]} scale={[4, 2, 1]} color="#FEF3C7" />
            <Lightformer form="rect" intensity={1.6} position={[3, 2, 3]} scale={[4, 2, 1]} color="#FDE68A" />
            <Lightformer form="ring" intensity={1.2} position={[0, 4, -2]} scale={3} color={GOLD} />
          </Environment>
          <TwoPillarsScene
            isNight={isNight}
            progress={progress}
            animate={true}
            lightweight={lightweight || reduced}
          />
        </Canvas>
      </SceneBoundary>
    </div>
  );
}

export { canRender3D } from "./SceneBoundary";
export { FormBackground3D } from "./FormBackground3D";
export { ResultGrowthPodium3D } from "./ResultGrowthPodium3D";
export { PillarIcon3D, type PillarIconKind } from "./PillarIcons3D";
export { StrengthsNodes3D } from "./StrengthsNodes3D";
