import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  Sparkles as DreiSparkles,
} from "@react-three/drei";
import * as THREE from "three";

interface LoveSynastry3DProps {
  isNight: boolean;
  reducedMotion: boolean;
  className?: string;
}

class LoveSceneErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function createHeartGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.58);
  shape.bezierCurveTo(0.16, -0.46, 0.74, -0.05, 0.74, 0.36);
  shape.bezierCurveTo(0.74, 0.7, 0.43, 0.88, 0.18, 0.74);
  shape.bezierCurveTo(0.06, 0.66, 0, 0.53, 0, 0.49);
  shape.bezierCurveTo(0, 0.53, -0.06, 0.66, -0.18, 0.74);
  shape.bezierCurveTo(-0.43, 0.88, -0.74, 0.7, -0.74, 0.36);
  shape.bezierCurveTo(-0.74, -0.05, -0.16, -0.46, 0, -0.58);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.07,
    bevelSegments: 6,
    curveSegments: 32,
  });
  geo.center();
  return geo;
}

function createCutoutTexture(image: HTMLImageElement): THREE.Texture {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth || image.width;
  canvas.height = image.naturalHeight || image.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    const fallbackTex = new THREE.Texture(image);
    fallbackTex.colorSpace = THREE.SRGBColorSpace;
    fallbackTex.needsUpdate = true;
    return fallbackTex;
  }

  ctx.drawImage(image, 0, 0);
  const w = canvas.width;
  const h = canvas.height;
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const visited = new Uint8Array(w * h);

  const isNearWhite = (idx: number) => {
    const p = idx * 4;
    return data[p] > 236 && data[p + 1] > 236 && data[p + 2] > 236;
  };

  // Flood-fill from outer borders so interior cream/white clothing stays opaque
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const pushIfWhite = (x: number, y: number) => {
    const idx = y * w + x;
    if (visited[idx] || !isNearWhite(idx)) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < w; x++) {
    pushIfWhite(x, 0);
    pushIfWhite(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushIfWhite(0, y);
    pushIfWhite(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    data[idx * 4 + 3] = 0;
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) pushIfWhite(x - 1, y);
    if (x + 1 < w) pushIfWhite(x + 1, y);
    if (y > 0) pushIfWhite(x, y - 1);
    if (y + 1 < h) pushIfWhite(x, y + 1);
  }

  ctx.putImageData(imgData, 0, 0);

  // Tightly crop to non-transparent pixels so both characters share true scale
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  let outputCanvas = canvas;
  if (maxX >= minX && maxY >= minY) {
    const cw = maxX - minX + 1;
    const ch = maxY - minY + 1;
    const cropped = document.createElement("canvas");
    cropped.width = cw;
    cropped.height = ch;
    const cctx = cropped.getContext("2d");
    if (cctx) {
      cctx.drawImage(canvas, minX, minY, cw, ch, 0, 0, cw, ch);
      outputCanvas = cropped;
    }
  }

  const tex = new THREE.CanvasTexture(outputCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function PartnerCutoutPlane({
  url,
  side,
  shouldAnimate,
  pointerRef,
}: {
  url: string;
  side: "left" | "right";
  shouldAnimate: boolean;
  pointerRef: React.RefObject<{ x: number; y: number }>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Mesh>(null);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const entranceRef = useRef(shouldAnimate ? 0 : 1);

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!active) return;
      setTexture(createCutoutTexture(img));
    };
    img.src = url;
    return () => {
      active = false;
    };
  }, [url]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  const planeHeight = side === "left" ? 3.0 : 2.86;
  const baseY = -0.16 - (3.0 - planeHeight) * 0.5;
  const targetX = side === "left" ? -1.42 : 1.42;
  const startX = side === "left" ? -2.9 : 2.9;
  const baseYaw = side === "left" ? 0.16 : -0.16;
  const swayPhase = side === "left" ? 0 : Math.PI;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const grp = groupRef.current;
    const mesh = bodyRef.current;
    if (!grp || !mesh) return;

    if (shouldAnimate && entranceRef.current < 1) {
      entranceRef.current = Math.min(1, entranceRef.current + dt * 1.3);
    }
    const ease = 1 - Math.pow(1 - entranceRef.current, 3);
    grp.position.x = THREE.MathUtils.lerp(startX, targetX, ease);
    grp.position.y = baseY;

    if (!shouldAnimate) {
      grp.rotation.set(0, baseYaw, 0);
      mesh.scale.set(1, 1, 1);
      return;
    }

    const px = pointerRef.current?.x ?? 0;
    const py = pointerRef.current?.y ?? 0;

    const breath = 1 + Math.sin(t * 2.1 + swayPhase * 0.5) * 0.014;
    mesh.scale.set(1 - (breath - 1) * 0.35, breath, 1);

    grp.rotation.y = THREE.MathUtils.lerp(
      grp.rotation.y,
      baseYaw + px * 0.14,
      Math.min(1, dt * 5),
    );
    grp.rotation.x = THREE.MathUtils.lerp(
      grp.rotation.x,
      -py * 0.06,
      Math.min(1, dt * 5),
    );
    grp.rotation.z = Math.sin(t * 1.35 + swayPhase) * 0.022;
  });

  if (!texture) return null;

  const imgData = texture.image as
    | { width?: number; height?: number }
    | undefined;
  const aspect =
    imgData?.width && imgData?.height ? imgData.width / imgData.height : 0.5;
  const planeWidth = planeHeight * aspect;

  return (
    <group
      ref={groupRef}
      position={[shouldAnimate ? startX : targetX, baseY, 0.12]}
      rotation={[0, baseYaw, 0]}
    >
      <mesh ref={bodyRef}>
        <planeGeometry args={[planeWidth, planeHeight]} />
        <meshBasicMaterial
          map={texture}
          transparent
          alphaTest={0.08}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function CenterHeartAndRings({ shouldAnimate }: { shouldAnimate: boolean }) {
  const heartRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const orbitsRef = useRef<THREE.Group>(null);
  const heartGeometry = useMemo(() => createHeartGeometry(), []);

  useFrame((state, delta) => {
    if (!shouldAnimate) return;
    const t = state.clock.elapsedTime;
    if (heartRef.current) {
      const beat = 0.52 + Math.sin(t * 2.4) * 0.03;
      heartRef.current.scale.setScalar(beat);
      heartRef.current.rotation.y += delta * 0.55;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.25;
    }
    if (orbitsRef.current) {
      orbitsRef.current.rotation.z += delta * 0.35;
    }
  });

  return (
    <Float
      speed={shouldAnimate ? 1.8 : 0}
      rotationIntensity={shouldAnimate ? 0.12 : 0}
      floatIntensity={shouldAnimate ? 0.22 : 0}
    >
      <group position={[0, 0.36, 0.25]}>
        {/* Glowing Crystalline Ruby-Rose Heart */}
        <mesh ref={heartRef} geometry={heartGeometry} scale={0.54}>
          <meshPhysicalMaterial
            color="#FF4D79"
            emissive="#FB7185"
            emissiveIntensity={0.85}
            metalness={0.22}
            roughness={0.1}
            clearcoat={1}
            clearcoatRoughness={0.06}
            iridescence={0.65}
            iridescenceIOR={1.3}
          />
        </mesh>

        {/* Golden Halo Ring around Heart */}
        <mesh ref={ringRef} rotation={[0.35, 0.2, 0]}>
          <torusGeometry args={[0.74, 0.024, 16, 72]} />
          <meshPhysicalMaterial
            color="#FACC15"
            emissive="#D97706"
            emissiveIntensity={0.48}
            metalness={0.88}
            roughness={0.16}
          />
        </mesh>

        {/* Secondary Rose-Pink Synastry Halo */}
        <mesh rotation={[-0.45, -0.3, 0.2]}>
          <torusGeometry args={[0.88, 0.014, 14, 72]} />
          <meshPhysicalMaterial
            color="#F472B6"
            emissive="#EC4899"
            emissiveIntensity={0.45}
            metalness={0.55}
            roughness={0.18}
          />
        </mesh>

        {/* Orbiting Venus & Sun Nodes */}
        <group ref={orbitsRef} rotation={[0.35, 0.2, 0]}>
          <mesh position={[0.72, 0, 0]}>
            <sphereGeometry args={[0.075, 20, 20]} />
            <meshPhysicalMaterial
              color="#FACC15"
              emissive="#F59E0B"
              emissiveIntensity={0.7}
              clearcoat={1}
            />
          </mesh>
          <mesh position={[-0.72, 0, 0]}>
            <sphereGeometry args={[0.075, 20, 20]} />
            <meshPhysicalMaterial
              color="#EC4899"
              emissive="#DB2777"
              emissiveIntensity={0.7}
              clearcoat={1}
            />
          </mesh>
        </group>
      </group>
    </Float>
  );
}

function StaticCoupleFallback() {
  return (
    <div className="relative flex h-full w-full items-center justify-center gap-4 px-4">
      <img
        src="/images/love-calculator/boy-love.jpg"
        alt="Male partner"
        className="h-60 w-44 rounded-3xl object-cover shadow-lg sm:h-82 sm:w-52"
      />
      <img
        src="/images/love-calculator/girl-love.jpg"
        alt="Female partner"
        className="h-60 w-44 rounded-3xl object-cover shadow-lg sm:h-72 sm:w-52"
      />
    </div>
  );
}

export default function LoveSynastry3D({
  isNight,
  reducedMotion,
  className = "",
}: LoveSynastry3DProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const shouldAnimate = !reducedMotion;

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
      y: ((e.clientY - rect.top) / rect.height) * 2 - 1,
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current = { x: 0, y: 0 };
  };

  return (
    <div
      ref={wrapperRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative h-full w-full ${className}`.trim()}
      role="region"
      aria-label="Interactive 3D couple compatibility characters with floating heart"
    >
      <LoveSceneErrorBoundary fallback={<StaticCoupleFallback />}>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.05, 6.4], fov: 36 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
          }}
        >
          <ambientLight intensity={isNight ? 0.65 : 0.85} color="#FFFBEB" />
          <directionalLight position={[4, 5, 5]} intensity={2.2} color="#FFF1D0" />
          <directionalLight position={[-4, 2, -3]} intensity={1.0} color="#FBCFE8" />
          <pointLight position={[0, 0.6, 1.6]} intensity={1.8} color="#FACC15" />

          <Environment resolution={128}>
            <Lightformer
              form="rect"
              intensity={2}
              color="#FFFBEB"
              scale={[6, 3, 1]}
              position={[0, 4, 4]}
            />
          </Environment>

          <group scale={0.94}>
            <PartnerCutoutPlane
              url="/images/love-calculator/boy-love.jpg"
              side="left"
              shouldAnimate={shouldAnimate}
              pointerRef={pointerRef}
            />
            <CenterHeartAndRings shouldAnimate={shouldAnimate} />
            <PartnerCutoutPlane
              url="/images/love-calculator/girl-love.jpg"
              side="right"
              shouldAnimate={shouldAnimate}
              pointerRef={pointerRef}
            />
          </group>

          {shouldAnimate && (
            <DreiSparkles
              count={24}
              scale={[5.2, 3.6, 2]}
              size={1.4}
              speed={0.3}
              color={isNight ? "#FDE68A" : "#EC4899"}
              opacity={0.55}
            />
          )}

          <ContactShadows
            position={[0, -1.7, 0]}
            opacity={isNight ? 0.45 : 0.28}
            scale={6}
            blur={2.2}
          />
        </Canvas>
      </LoveSceneErrorBoundary>
    </div>
  );
}
