import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ErrorInfo,
  type ReactNode,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  OrbitControls,
  RoundedBox,
  Sparkles,
  Text,
} from "@react-three/drei";
import * as THREE from "three";

interface Kundli3DProps {
  isNight: boolean;
  prefersReducedMotion: boolean;
  onCanvasError?: () => void;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; onError?: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Kundli3D Canvas failed to render:", error, info);
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

type ElementKind = "fire" | "earth" | "air" | "water";

interface ZodiacTileSpec {
  symbol: string;
  element: ElementKind;
  angleDeg: number;
}

// Arranged around the golden wheel matching the reference artwork
const ZODIAC_TILES: ZodiacTileSpec[] = [
  { symbol: "♈", element: "fire", angleDeg: 75 },
  { symbol: "♉", element: "earth", angleDeg: 105 },
  { symbol: "♊", element: "air", angleDeg: 135 },
  { symbol: "♋", element: "water", angleDeg: 165 },
  { symbol: "♌", element: "fire", angleDeg: 195 },
  { symbol: "♍", element: "earth", angleDeg: 225 },
  { symbol: "♎", element: "air", angleDeg: 255 },
  { symbol: "♏", element: "water", angleDeg: 285 },
  { symbol: "♐", element: "fire", angleDeg: 315 },
  { symbol: "♑", element: "earth", angleDeg: 345 },
  { symbol: "♒", element: "air", angleDeg: 15 },
  { symbol: "♓", element: "water", angleDeg: 45 },
];

const ELEMENT_PALETTE: Record<
  ElementKind,
  { top: string; bottom: string; glyph: string; emissive: string }
> = {
  fire: {
    top: "#FF6B35",
    bottom: "#D9380C",
    glyph: "#FFFFFF",
    emissive: "#FF5500",
  },
  earth: {
    top: "#FFD54F",
    bottom: "#E58E00",
    glyph: "#FFFFFF",
    emissive: "#FFB002",
  },
  air: {
    top: "#38BDF8",
    bottom: "#0284C7",
    glyph: "#FFFFFF",
    emissive: "#0EA5E9",
  },
  water: {
    top: "#60A5FA",
    bottom: "#1E40AF",
    glyph: "#FFFFFF",
    emissive: "#2563EB",
  },
};

function createFacetedTileTexture(element: ElementKind): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const pal = ELEMENT_PALETTE[element];
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, pal.top);
    grad.addColorStop(1, pal.bottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 3;
    for (let x = -size; x < size * 2; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + size, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + size, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, size - 10, size - 10);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMandalaWheelTexture(isNight: boolean): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 500);
    if (isNight) {
      grad.addColorStop(0, "#1E243B");
      grad.addColorStop(0.55, "#11172B");
      grad.addColorStop(1, "#090D1A");
    } else {
      grad.addColorStop(0, "#FFFDF7");
      grad.addColorStop(0.58, "#FDF2D8");
      grad.addColorStop(1, "#F3DBA8");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const goldStrong = isNight ? "#FFB002" : "#C97A10";
    const goldSoft = isNight
      ? "rgba(255, 193, 34, 0.45)"
      : "rgba(201, 122, 16, 0.36)";

    // Outer double border rings
    [472, 452, 326, 290, 210, 152].forEach((r, idx) => {
      ctx.strokeStyle = idx < 2 ? goldStrong : goldSoft;
      ctx.lineWidth = idx === 0 ? 5 : 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Intricate 16-petal lotus mandala layers around center
    const drawPetalRing = (
      petals: number,
      innerR: number,
      outerR: number,
      width: number,
    ) => {
      ctx.strokeStyle = goldSoft;
      ctx.lineWidth = width;
      for (let i = 0; i < petals; i++) {
        const a = (i * Math.PI * 2) / petals;
        const aNext = ((i + 0.5) * Math.PI * 2) / petals;
        const aPrev = ((i - 0.5) * Math.PI * 2) / petals;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(aPrev) * innerR, cy + Math.sin(aPrev) * innerR);
        ctx.quadraticCurveTo(
          cx + Math.cos(a) * outerR,
          cy + Math.sin(a) * outerR,
          cx + Math.cos(aNext) * innerR,
          cy + Math.sin(aNext) * innerR,
        );
        ctx.stroke();
      }
    };

    drawPetalRing(16, 152, 232, 2.5);
    drawPetalRing(24, 210, 298, 2);
    drawPetalRing(12, 120, 175, 2.5);

    // 72 fine degree ticks
    for (let i = 0; i < 72; i++) {
      const a = (i * Math.PI * 2) / 72;
      const inner = i % 6 === 0 ? 436 : 444;
      ctx.strokeStyle = goldSoft;
      ctx.lineWidth = i % 6 === 0 ? 2.5 : 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * 452, cy + Math.sin(a) * 452);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createOmMedallionTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 124);
    grad.addColorStop(0, "#FFFDF5");
    grad.addColorStop(0.55, "#FDE49B");
    grad.addColorStop(1, "#E5A32E");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 124, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#C97A10";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 114, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = "700 124px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#8C4A00";
    ctx.fillText("ॐ", cx, cy + 8);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRadialGlowTexture(
  innerColor: string,
  midColor: string,
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const c = size / 2;
    const grad = ctx.createRadialGradient(c, c, 2, c, c, c);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.35, midColor);
    grad.addColorStop(1, "rgba(255, 193, 34, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function VedicWheelWithPedestal({
  isNight,
  prefersReducedMotion,
}: {
  isNight: boolean;
  prefersReducedMotion: boolean;
}) {
  const wheelRootRef = useRef<THREE.Group>(null);
  const rotatingWheelRef = useRef<THREE.Group>(null);
  const orbitARef = useRef<THREE.Group>(null);
  const orbitBRef = useRef<THREE.Group>(null);
  const omRef = useRef<THREE.Mesh>(null);
  const omMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const elementTextures = useMemo(
    () => ({
      fire: createFacetedTileTexture("fire"),
      earth: createFacetedTileTexture("earth"),
      air: createFacetedTileTexture("air"),
      water: createFacetedTileTexture("water"),
    }),
    [],
  );
  const wheelTexture = useMemo(
    () => createMandalaWheelTexture(isNight),
    [isNight],
  );
  const omTexture = useMemo(() => createOmMedallionTexture(), []);
  const centerGlowTex = useMemo(
    () =>
      createRadialGlowTexture(
        "rgba(255, 252, 230, 0.95)",
        "rgba(255, 193, 34, 0.45)",
      ),
    [],
  );
  const pedestalGlowTex = useMemo(
    () =>
      createRadialGlowTexture(
        "rgba(255, 255, 255, 1)",
        "rgba(255, 200, 60, 0.65)",
      ),
    [],
  );

  useEffect(() => {
    return () => {
      Object.values(elementTextures).forEach((t) => t.dispose());
      omTexture.dispose();
      centerGlowTex.dispose();
      pedestalGlowTex.dispose();
    };
  }, [elementTextures, omTexture, centerGlowTex, pedestalGlowTex]);

  useEffect(() => {
    return () => {
      wheelTexture.dispose();
    };
  }, [wheelTexture]);

  useFrame((state, delta) => {
    if (prefersReducedMotion) return;
    const t = state.clock.elapsedTime;

    // Gentle front-facing sway + cursor parallax
    if (wheelRootRef.current) {
      const targetX = state.pointer.y * 0.08;
      const targetY = Math.sin(t * 0.45) * 0.06 + state.pointer.x * 0.12;
      wheelRootRef.current.rotation.x = THREE.MathUtils.lerp(
        wheelRootRef.current.rotation.x,
        targetX,
        0.06,
      );
      wheelRootRef.current.rotation.y = THREE.MathUtils.lerp(
        wheelRootRef.current.rotation.y,
        targetY,
        0.06,
      );
    }

    // Slow continuous circular rotation on the wheel & zodiac ring (~45s per turn)
    if (rotatingWheelRef.current) {
      rotatingWheelRef.current.rotation.z -= delta * ((Math.PI * 2) / 45);
    }

    // Slow rotation on the two glowing orbital rings
    if (orbitARef.current) {
      orbitARef.current.rotation.z += delta * 0.25;
    }
    if (orbitBRef.current) {
      orbitBRef.current.rotation.z -= delta * 0.2;
    }

    // Soft glowing pulse on central Om medallion
    if (omRef.current && omMatRef.current) {
      const pulse = 1 + Math.sin(t * 2.2) * 0.04;
      omRef.current.scale.setScalar(pulse);
      omMatRef.current.emissiveIntensity =
        (isNight ? 0.35 : 0.2) + Math.sin(t * 2.2) * 0.1;
    }
  });

  const gold = isNight ? "#FFB002" : "#E59A1A";
  const tileRingRadius = 1.66;

  return (
    <group position={[0, 0.2, 0]}>
      {/* Floating Zodiac Wheel + Orbital Rings */}
      <Float
        speed={prefersReducedMotion ? 0 : 1.2}
        rotationIntensity={0}
        floatIntensity={prefersReducedMotion ? 0 : 0.14}
      >
        <group ref={wheelRootRef}>
          {/* Rotating Zodiac Wheel + Mandala + 12 Tiles */}
          <group ref={rotatingWheelRef}>
            {/* Circular Golden Wheel Base */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[2.16, 2.16, 0.14, 72]} />
              <meshPhysicalMaterial
                map={wheelTexture}
                metalness={0.2}
                roughness={0.18}
                clearcoat={1}
                clearcoatRoughness={0.08}
              />
            </mesh>

            {/* Polished Gold Outer Rim */}
            <mesh>
              <torusGeometry args={[2.18, 0.08, 24, 96]} />
              <meshStandardMaterial
                color={gold}
                metalness={0.95}
                roughness={0.18}
              />
            </mesh>

            {/* 12 Colorful 3D Zodiac Tiles */}
            {ZODIAC_TILES.map((tile) => {
              const rad = (tile.angleDeg * Math.PI) / 180;
              const x = Math.cos(rad) * tileRingRadius;
              const y = Math.sin(rad) * tileRingRadius;
              const pal = ELEMENT_PALETTE[tile.element];

              return (
                <group
                  key={tile.symbol}
                  position={[x, y, 0.1]}
                  rotation={[0, 0, rad - Math.PI / 2]}
                >
                  <RoundedBox
                    args={[0.48, 0.48, 0.11]}
                    radius={0.08}
                    smoothness={4}
                  >
                    <meshPhysicalMaterial
                      map={elementTextures[tile.element]}
                      emissive={pal.emissive}
                      emissiveIntensity={isNight ? 0.34 : 0.18}
                      metalness={0.18}
                      roughness={0.1}
                      clearcoat={1}
                      clearcoatRoughness={0.05}
                    />
                  </RoundedBox>
                  <Text
                    position={[0, 0, 0.066]}
                    fontSize={0.27}
                    color={pal.glyph}
                    anchorX="center"
                    anchorY="middle"
                    outlineWidth={0.014}
                    outlineColor="rgba(15, 23, 42, 0.55)"
                  >
                    {tile.symbol}
                  </Text>
                </group>
              );
            })}
          </group>

          {/* Inner Gold Accent Ring around Om */}
          <mesh position={[0, 0, 0.075]}>
            <torusGeometry args={[0.62, 0.025, 16, 64]} />
            <meshStandardMaterial
              color={gold}
              metalness={0.92}
              roughness={0.2}
            />
          </mesh>

          {/* Center Glowing Om Emblem + Additive Bloom */}
          <mesh position={[0, 0, 0.082]}>
            <planeGeometry args={[1.65, 1.65]} />
            <meshBasicMaterial
              map={centerGlowTex}
              transparent
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh
            ref={omRef}
            position={[0, 0, 0.095]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.56, 0.56, 0.04, 48]} />
            <meshStandardMaterial
              ref={omMatRef}
              map={omTexture}
              emissive="#FFB002"
              emissiveIntensity={isNight ? 0.35 : 0.2}
              metalness={0.22}
              roughness={0.24}
            />
          </mesh>
          <pointLight
            position={[0, 0, 0.75]}
            intensity={isNight ? 2.4 : 1.3}
            distance={6}
            color="#FFC122"
          />

          {/* Subtle Glowing Elliptical Orbital Rings (sleek & non-obstructive) */}
          <group rotation={[1.38, 0.28, -0.22]}>
            <group ref={orbitARef}>
              <mesh>
                <torusGeometry args={[2.68, 0.012, 12, 120]} />
                <meshBasicMaterial
                  color="#FFFBEB"
                  transparent
                  opacity={0.82}
                />
              </mesh>
              <mesh>
                <torusGeometry args={[2.68, 0.028, 12, 120]} />
                <meshBasicMaterial
                  color="#FFC122"
                  transparent
                  opacity={0.2}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
              <mesh position={[2.68, 0, 0]}>
                <sphereGeometry args={[0.055, 12, 12]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
            </group>
          </group>

          <group rotation={[1.38, -0.28, 0.22]}>
            <group ref={orbitBRef}>
              <mesh>
                <torusGeometry args={[2.56, 0.011, 12, 120]} />
                <meshBasicMaterial
                  color="#FFF3D1"
                  transparent
                  opacity={0.75}
                />
              </mesh>
              <mesh>
                <torusGeometry args={[2.56, 0.025, 12, 120]} />
                <meshBasicMaterial
                  color="#FFB002"
                  transparent
                  opacity={0.18}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
              <mesh position={[-2.56, 0, 0]}>
                <sphereGeometry args={[0.045, 12, 12]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
            </group>
          </group>
        </group>
      </Float>

      {/* Premium Two-Tiered Circular 3D Pedestal Underneath the Wheel */}
      <group position={[0, -2.38, 0]}>
        {/* Radiant Sunburst Flare on Top of Pedestal */}
        <mesh position={[0, 0.25, 0.42]}>
          <planeGeometry args={[3.2, 1.5]} />
          <meshBasicMaterial
            map={pedestalGlowTex}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        {/* Concentric golden ripple rings around the pedestal base */}
        {[2.22, 2.52, 2.86].map((r, idx) => (
          <mesh
            key={`pedestal-ripple-${r}`}
            rotation={[Math.PI / 2, 0, 0]}
            position={[0, -0.1, 0]}
          >
            <torusGeometry args={[r, 0.01, 8, 96]} />
            <meshBasicMaterial
              color="#FFE082"
              transparent
              opacity={0.42 - idx * 0.11}
            />
          </mesh>
        ))}
        {/* Upper golden luminous ring */}
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[1.48, 1.56, 0.08, 64]} />
          <meshStandardMaterial
            color={gold}
            emissive="#FFB002"
            emissiveIntensity={0.6}
            metalness={0.9}
            roughness={0.18}
          />
        </mesh>
        {/* Middle ivory/obsidian tier */}
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[1.76, 1.84, 0.12, 64]} />
          <meshPhysicalMaterial
            color={isNight ? "#1E293B" : "#F5F0E4"}
            metalness={0.35}
            roughness={0.22}
            clearcoat={0.8}
          />
        </mesh>
        {/* Lower brushed-gold plinth */}
        <mesh position={[0, -0.06, 0]}>
          <cylinderGeometry args={[1.92, 1.98, 0.12, 64]} />
          <meshStandardMaterial
            color={gold}
            metalness={0.88}
            roughness={0.24}
          />
        </mesh>
      </group>
    </group>
  );
}

export default function Kundli3D({
  isNight,
  prefersReducedMotion,
  onCanvasError,
}: Kundli3DProps) {
  return (
    <CanvasErrorBoundary onError={onCanvasError}>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.15, 7.6], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            console.error("Kundli3D WebGL context lost.");
            onCanvasError?.();
          });
        }}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      >
        <ambientLight intensity={isNight ? 0.6 : 0.95} />
        <directionalLight
          position={[4, 6, 6]}
          intensity={isNight ? 1.9 : 2.1}
          color="#FFF8E7"
        />
        <directionalLight
          position={[-4, -2, 4]}
          intensity={isNight ? 0.9 : 1.1}
          color="#FFE082"
        />

        <Suspense fallback={null}>
          <Environment preset="city" />
        </Suspense>

        <Sparkles
          count={isNight ? 44 : 26}
          scale={6.2}
          size={isNight ? 2.2 : 1.7}
          speed={prefersReducedMotion ? 0 : 0.3}
          color="#FFF8E1"
          opacity={0.85}
        />

        <VedicWheelWithPedestal
          isNight={isNight}
          prefersReducedMotion={prefersReducedMotion}
        />

        <ContactShadows
          position={[0, -2.55, 0]}
          opacity={isNight ? 0.4 : 0.22}
          scale={8.5}
          blur={2.2}
          far={4}
          color={isNight ? "#000000" : "#8C5A00"}
        />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minAzimuthAngle={-Math.PI / 10}
          maxAzimuthAngle={Math.PI / 10}
          minPolarAngle={Math.PI / 2.3}
          maxPolarAngle={Math.PI / 1.8}
        />
      </Canvas>
    </CanvasErrorBoundary>
  );
}
