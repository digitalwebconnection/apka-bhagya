import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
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

function createBandedTexture(
  colors: string[],
  size = 256,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    colors.forEach((c, idx) => {
      grad.addColorStop(idx / Math.max(colors.length - 1, 1), c);
    });
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle atmospheric turbulence streaks
    for (let i = 0; i < 18; i++) {
      const y = (i / 18) * size;
      ctx.fillStyle =
        i % 2 === 0 ? "rgba(255,255,255,0.08)" : "rgba(60,30,10,0.08)";
      ctx.fillRect(0, y, size, 4 + (i % 3) * 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCraterTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#9E9589";
    ctx.fillRect(0, 0, size, size);
    const craters = [
      [48, 64, 18],
      [140, 46, 12],
      [195, 110, 22],
      [88, 165, 15],
      [165, 195, 14],
      [42, 200, 10],
      [210, 52, 9],
      [120, 118, 20],
    ];
    for (const [x, y, r] of craters) {
      const g = ctx.createRadialGradient(x - 2, y - 2, 1, x, y, r);
      g.addColorStop(0, "rgba(70,64,58,0.65)");
      g.addColorStop(0.75, "rgba(120,112,102,0.4)");
      g.addColorStop(1, "rgba(220,212,200,0.25)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createKundliGlyphTexture(size = 512): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const bgGrad = ctx.createLinearGradient(0, 0, size, size);
    bgGrad.addColorStop(0, "#FFF9EB");
    bgGrad.addColorStop(0.55, "#F9E7C2");
    bgGrad.addColorStop(1, "#EDD09B");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size, size);

    // Subtle embossed zodiac symbols in the 12 North-Indian houses
    const glyphs = [
      { x: 0.5, y: 0.24, g: "♒︎" },
      { x: 0.25, y: 0.14, g: "♑︎" },
      { x: 0.75, y: 0.14, g: "♈︎" },
      { x: 0.14, y: 0.31, g: "♓︎" },
      { x: 0.86, y: 0.28, g: "♉︎" },
      { x: 0.26, y: 0.5, g: "♋︎" },
      { x: 0.74, y: 0.5, g: "♊︎" },
      { x: 0.14, y: 0.72, g: "♏︎" },
      { x: 0.86, y: 0.7, g: "♌︎" },
      { x: 0.25, y: 0.86, g: "♏︎" },
      { x: 0.5, y: 0.76, g: "♐︎" },
      { x: 0.75, y: 0.86, g: "♎︎" },
    ];

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "600 32px Georgia, serif";
    for (const item of glyphs) {
      ctx.fillStyle = "rgba(140, 82, 10, 0.35)";
      ctx.fillText(item.g, item.x * size + 1.5, item.y * size + 1.5);
      ctx.fillStyle = "#C68116";
      ctx.fillText(item.g, item.x * size, item.y * size);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function KundliAstrolabeSculpture({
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
  const primaryOrbitRef = useRef<THREE.Group>(null);
  const secondaryOrbitRef = useRef<THREE.Group>(null);

  const textures = useMemo(() => {
    const jupiter = createBandedTexture([
      "#F6DFBE",
      "#C97A36",
      "#F4D2A6",
      "#A45922",
      "#E5B278",
      "#8D491B",
      "#F2D6B3",
    ]);
    const saturn = createBandedTexture([
      "#F4D9A0",
      "#D9A85B",
      "#F2CFA0",
      "#C48D42",
      "#E8C284",
    ]);
    const neptune = createBandedTexture([
      "#7CC4FF",
      "#2563EB",
      "#3B82F6",
      "#1D4ED8",
      "#1E3A8A",
    ]);
    const moon = createCraterTexture();
    const kundliFace = createKundliGlyphTexture();
    return { jupiter, saturn, neptune, moon, kundliFace };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((t) => t.dispose());
    };
  }, [textures]);

  const kundliBars = useMemo(
    () => [
      // Outer frame bars
      { pos: [0, 1.05, 0.058] as [number, number, number], rot: [0, 0, 0] as [number, number, number], len: 2.15, thick: 0.052 },
      { pos: [0, -1.05, 0.058] as [number, number, number], rot: [0, 0, 0] as [number, number, number], len: 2.15, thick: 0.052 },
      { pos: [-1.05, 0, 0.058] as [number, number, number], rot: [0, 0, Math.PI / 2] as [number, number, number], len: 2.15, thick: 0.052 },
      { pos: [1.05, 0, 0.058] as [number, number, number], rot: [0, 0, Math.PI / 2] as [number, number, number], len: 2.15, thick: 0.052 },
      // Cross diagonals
      { pos: [0, 0, 0.055] as [number, number, number], rot: [0, 0, Math.PI / 4] as [number, number, number], len: 2.94, thick: 0.022 },
      { pos: [0, 0, 0.055] as [number, number, number], rot: [0, 0, -Math.PI / 4] as [number, number, number], len: 2.94, thick: 0.022 },
      // Inner diamond
      { pos: [-0.525, 0.525, 0.058] as [number, number, number], rot: [0, 0, Math.PI / 4] as [number, number, number], len: 1.48, thick: 0.022 },
      { pos: [0.525, 0.525, 0.058] as [number, number, number], rot: [0, 0, -Math.PI / 4] as [number, number, number], len: 1.48, thick: 0.022 },
      { pos: [-0.525, -0.525, 0.058] as [number, number, number], rot: [0, 0, -Math.PI / 4] as [number, number, number], len: 1.48, thick: 0.022 },
      { pos: [0.525, -0.525, 0.058] as [number, number, number], rot: [0, 0, Math.PI / 4] as [number, number, number], len: 1.48, thick: 0.022 },
    ],
    [],
  );

  const sunRays = useMemo(
    () =>
      Array.from({ length: 18 }, (_, idx) => {
        const angle = (idx / 18) * Math.PI * 2;
        const isMajor = idx % 2 === 0;
        const dist = isMajor ? 0.3 : 0.26;
        return {
          pos: [Math.cos(angle) * dist, Math.sin(angle) * dist, 0.08] as [
            number,
            number,
            number,
          ],
          rotZ: angle - Math.PI / 2,
          height: isMajor ? 0.22 : 0.14,
          radius: isMajor ? 0.026 : 0.017,
        };
      }),
    [],
  );

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const s = delta * speedMultiplier;
    if (tabletGroupRef.current) {
      tabletGroupRef.current.rotation.y =
        -0.22 + Math.sin(state.clock.elapsedTime * 0.5) * 0.12;
      tabletGroupRef.current.rotation.x =
        0.12 + Math.cos(state.clock.elapsedTime * 0.42) * 0.05;
    }
    if (primaryOrbitRef.current) {
      primaryOrbitRef.current.rotation.z += s * 0.22;
    }
    if (secondaryOrbitRef.current) {
      secondaryOrbitRef.current.rotation.z -= s * 0.14;
    }
  });

  return (
    <group position={[0, 0.26, 0]}>
      <Float
        speed={reducedMotion ? 0 : 1.4}
        rotationIntensity={reducedMotion ? 0 : 0.08}
        floatIntensity={reducedMotion ? 0 : 0.18}
      >
        {/* Tilted Golden Kundli Tablet */}
        <group ref={tabletGroupRef} rotation={[0.12, -0.22, 0]}>
          {/* Solid Golden Bevel Backing */}
          <mesh>
            <boxGeometry args={[2.16, 2.16, 0.09]} />
            <meshStandardMaterial
              color="#D99B26"
              metalness={0.88}
              roughness={0.18}
            />
          </mesh>

          {/* Front Embossed Ivory-Gold Kundli Face */}
          <mesh position={[0, 0, 0.048]}>
            <planeGeometry args={[2.06, 2.06]} />
            <meshStandardMaterial
              map={textures.kundliFace}
              roughness={0.32}
              metalness={0.12}
            />
          </mesh>

          {/* Raised 24k Gold Kundli Bars & Double Border */}
          {kundliBars.map((bar, idx) => (
            <mesh key={idx} position={bar.pos} rotation={bar.rot}>
              <boxGeometry args={[bar.len, bar.thick, 0.032]} />
              <meshStandardMaterial
                color="#FFB002"
                metalness={0.92}
                roughness={0.14}
                emissive="#B36B00"
                emissiveIntensity={0.2}
              />
            </mesh>
          ))}

          {/* Radiant Golden Sunburst Center (Surya) */}
          <group position={[0, 0, 0.03]}>
            <mesh position={[0, 0, 0.075]}>
              <sphereGeometry args={[0.18, 32, 32]} />
              <meshPhysicalMaterial
                color="#FFC122"
                emissive={accentColor}
                emissiveIntensity={isNight ? 0.75 : 0.4}
                metalness={0.7}
                roughness={0.12}
                clearcoat={1}
              />
            </mesh>
            <mesh position={[0, 0, 0.06]}>
              <torusGeometry args={[0.2, 0.018, 14, 48]} />
              <meshStandardMaterial
                color="#FFB002"
                metalness={0.92}
                roughness={0.14}
              />
            </mesh>
            {sunRays.map((ray, idx) => (
              <mesh key={idx} position={ray.pos} rotation={[0, 0, ray.rotZ]}>
                <coneGeometry args={[ray.radius, ray.height, 8]} />
                <meshStandardMaterial
                  color="#FFB002"
                  metalness={0.9}
                  roughness={0.14}
                  emissive="#FF8003"
                  emissiveIntensity={0.22}
                />
              </mesh>
            ))}
          </group>
        </group>

        {/* Primary Tilted Orbit Ring + Banded Jupiter, Saturn (with Rings), Mars, Neptune, Moon */}
        <group ref={primaryOrbitRef} rotation={[1.24, 0.28, 0.15]}>
          <mesh>
            <torusGeometry args={[1.92, 0.022, 18, 96]} />
            <meshStandardMaterial
              color="#FFB002"
              metalness={0.92}
              roughness={0.14}
              emissive="#FF8003"
              emissiveIntensity={0.25}
            />
          </mesh>

          {/* Jupiter (top-right, large banded) */}
          <mesh position={[1.42, 1.28, 0]}>
            <sphereGeometry args={[0.26, 32, 32]} />
            <meshStandardMaterial
              map={textures.jupiter}
              roughness={0.42}
              metalness={0.08}
            />
          </mesh>

          {/* Saturn with Rings (top-left) */}
          <group position={[-1.42, 1.26, 0.15]} rotation={[0.45, 0.2, -0.4]}>
            <mesh>
              <sphereGeometry args={[0.17, 28, 28]} />
              <meshStandardMaterial
                map={textures.saturn}
                roughness={0.38}
                metalness={0.1}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.23, 0.42, 64]} />
              <meshStandardMaterial
                color="#F4D59A"
                transparent
                opacity={0.82}
                side={THREE.DoubleSide}
                roughness={0.3}
                metalness={0.2}
              />
            </mesh>
          </group>

          {/* Mars (mid-left, saffron-amber) */}
          <mesh position={[-1.88, 0.36, 0]}>
            <sphereGeometry args={[0.095, 24, 24]} />
            <meshStandardMaterial
              color="#FF8003"
              emissive="#B45309"
              emissiveIntensity={0.3}
              roughness={0.4}
              metalness={0.12}
            />
          </mesh>

          {/* Neptune (bottom-left, deep blue) */}
          <mesh position={[-1.38, -1.32, 0.1]}>
            <sphereGeometry args={[0.145, 28, 28]} />
            <meshPhysicalMaterial
              map={textures.neptune}
              roughness={0.28}
              metalness={0.12}
              clearcoat={0.6}
            />
          </mesh>

          {/* Moon / Mercury (mid-right, cratered grey) */}
          <mesh position={[1.88, -0.35, 0]}>
            <sphereGeometry args={[0.125, 28, 28]} />
            <meshStandardMaterial
              map={textures.moon}
              roughness={0.75}
              metalness={0.05}
            />
          </mesh>
        </group>

        {/* Secondary Fine Gold Orbit Ring */}
        <group ref={secondaryOrbitRef} rotation={[-1.12, -0.32, -0.2]}>
          <mesh>
            <torusGeometry args={[1.76, 0.013, 14, 96]} />
            <meshStandardMaterial
              color="#FFC122"
              metalness={0.9}
              roughness={0.16}
              emissive="#B36B00"
              emissiveIntensity={0.2}
            />
          </mesh>
        </group>
      </Float>

      {/* 3-Tiered Metallic Golden Pedestal Base */}
      <group position={[0, -1.58, 0]}>
        {/* Bottom Tier */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[1.48, 1.56, 0.12, 64]} />
          <meshStandardMaterial
            color="#C98A1A"
            metalness={0.92}
            roughness={0.16}
          />
        </mesh>
        {/* Middle Tier */}
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[1.22, 1.3, 0.1, 64]} />
          <meshStandardMaterial
            color="#E5A92B"
            metalness={0.92}
            roughness={0.14}
          />
        </mesh>
        {/* Top Tier */}
        <mesh position={[0, 0.19, 0]}>
          <cylinderGeometry args={[0.98, 1.06, 0.08, 64]} />
          <meshStandardMaterial
            color="#FFB002"
            metalness={0.94}
            roughness={0.12}
            emissive="#B36B00"
            emissiveIntensity={0.18}
          />
        </mesh>
        {/* Top Rim Specular Ring */}
        <mesh position={[0, 0.235, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.98, 0.012, 12, 64]} />
          <meshBasicMaterial color="#FFFDF5" />
        </mesh>
        {/* Glowing Outer Base Halo Ring */}
        <mesh position={[0, -0.055, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.6, 1.88, 64]} />
          <meshBasicMaterial
            color="#FFC122"
            transparent
            opacity={0.55}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {!reducedMotion && (
        <Sparkles
          count={28}
          scale={4.2}
          size={1.8}
          speed={0.25}
          opacity={0.65}
          color="#FFC122"
        />
      )}

      <ContactShadows
        position={[0, -1.72, 0]}
        opacity={isNight ? 0.5 : 0.22}
        scale={5.6}
        blur={2.5}
        far={3}
        color="#1A1408"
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
      className="relative z-10 h-90 w-full cursor-grab active:cursor-grabbing sm:h-105"
      title="Drag to rotate 3D Celestial Kundli"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.15, 5.75], fov: 40 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={isNight ? 0.95 : 1.25} />
        <directionalLight position={[5, 6, 4]} intensity={2.4} color="#FFFBF2" />
        <pointLight position={[-4, -1, 3]} intensity={1.5} color="#FFB002" />
        <pointLight position={[0, -1.3, 1.8]} intensity={1.4} color="#FFC122" />
        {/* Procedural studio environment (no external HDRI fetch) */}
        <Environment resolution={256}>
          <Lightformer
            form="ring"
            intensity={2.4}
            color="#FFC122"
            scale={[5, 5, 1]}
            position={[0, 4, -3]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.8}
            color="#FFFBF2"
            scale={[6, 2, 1]}
            position={[-4, 2, 4]}
            rotation={[0, Math.PI / 4, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.4}
            color="#FF8003"
            scale={[4, 2, 1]}
            position={[4, -2, 2]}
            rotation={[0, -Math.PI / 3, 0]}
          />
        </Environment>
        <KundliAstrolabeSculpture
          accentColor={accentColor}
          isNight={isNight}
          speedMultiplier={speedMultiplier}
          reducedMotion={prefersReducedMotion}
        />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          autoRotate={false}
          minAzimuthAngle={-Math.PI / 6}
          maxAzimuthAngle={Math.PI / 6}
          minPolarAngle={Math.PI / 2.6}
          maxPolarAngle={Math.PI / 1.85}
        />
      </Canvas>
    </div>
  );
}
