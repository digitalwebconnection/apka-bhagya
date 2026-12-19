import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sparkles, Stars } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";
import { useInViewport } from "../../lib/devicePerf";

export interface KundliGlobePlanet {
  name: string;
  angleRad: number;
  house: number;
}

interface CelestialGlobe3DProps {
  isNight: boolean;
  selectedPlanet: string;
  subLordPlanet: string;
  planets?: KundliGlobePlanet[];
  onSelectPlanet?: (planet: string) => void;
  className?: string;
}

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext("2d")! };
}

function finalizeTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createSunTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#EA580C");
  grad.addColorStop(0.5, "#F59E0B");
  grad.addColorStop(1, "#DC2626");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Solar granulation cells & bright plasma flares
  for (let i = 0; i < 180; i++) {
    const x = (i * 73) % 512;
    const y = (i * 41) % 256;
    const r = 6 + (i % 18);
    ctx.fillStyle = i % 3 === 0 ? "#FEF08A" : i % 2 === 0 ? "#FACC15" : "#C2410C";
    ctx.globalAlpha = 0.38;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(canvas);
}

function createMercuryTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 128);
  ctx.fillStyle = "#8B8884";
  ctx.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 85; i++) {
    const x = (i * 53) % 256;
    const y = (i * 37) % 128;
    const r = 2 + (i % 7);
    ctx.fillStyle = i % 2 === 0 ? "#686460" : "#B0ABA4";
    ctx.globalAlpha = 0.52;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(canvas);
}

function createVenusTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 128);
  ctx.fillStyle = "#E6BA7A";
  ctx.fillRect(0, 0, 256, 128);
  const palette = ["#F7DFB2", "#D39D58", "#C88A41", "#F2CE96"];
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = palette[i % palette.length];
    ctx.globalAlpha = 0.45;
    ctx.fillRect(0, (i / 16) * 128, 256, 10);
  }
  return finalizeTexture(canvas);
}

function createEarthTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);
  // Deep sapphire ocean
  ctx.fillStyle = "#0F4C81";
  ctx.fillRect(0, 0, 512, 256);

  // Continents
  const continents = [
    [95, 95, 42, 30, 0.2],
    [135, 165, 28, 36, -0.3],
    [255, 85, 58, 32, 0.1],
    [290, 145, 36, 40, 0.25],
    [390, 92, 64, 34, -0.15],
    [420, 180, 28, 20, 0.2],
  ];
  for (const [x, y, rx, ry, rot] of continents) {
    ctx.fillStyle = "#2E7D4B";
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#B89A58";
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.ellipse(x + 6, y - 4, rx * 0.45, ry * 0.4, rot, 0, Math.PI * 2);
    ctx.fill();
  }

  // Polar ice caps
  ctx.fillStyle = "#F8FAFC";
  ctx.globalAlpha = 0.85;
  ctx.fillRect(0, 0, 512, 16);
  ctx.fillRect(0, 240, 512, 16);

  // Wispy cloud streaks
  for (let i = 0; i < 28; i++) {
    ctx.fillStyle = "#FFFFFF";
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.ellipse((i * 47) % 512, 28 + ((i * 29) % 200), 28, 5, 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(canvas);
}

function createMoonTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 128);
  ctx.fillStyle = "#CBD5E1";
  ctx.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 60; i++) {
    const x = (i * 61) % 256;
    const y = (i * 43) % 128;
    const r = 3 + (i % 10);
    ctx.fillStyle = i % 3 === 0 ? "#64748B" : "#94A3B8";
    ctx.globalAlpha = 0.48;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(canvas);
}

function createMarsTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 128);
  ctx.fillStyle = "#B84729";
  ctx.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 45; i++) {
    const x = (i * 59) % 256;
    const y = 14 + ((i * 31) % 100);
    ctx.fillStyle = i % 2 === 0 ? "#7C2D12" : "#EA7B52";
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.ellipse(x, y, 10 + (i % 12), 5 + (i % 6), 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Polar ice caps
  ctx.fillStyle = "#F8FAFC";
  ctx.globalAlpha = 0.8;
  ctx.fillRect(0, 0, 256, 7);
  ctx.fillRect(0, 121, 256, 7);
  return finalizeTexture(canvas);
}

function createJupiterTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);
  const bands = [
    "#D9B48F",
    "#A86942",
    "#F0DEC2",
    "#C17E52",
    "#E7C9A3",
    "#8D5132",
    "#F3E3CA",
    "#B66E44",
    "#DEC09A",
  ];
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = bands[i % bands.length];
    ctx.fillRect(0, (i / 18) * 256, 512, 256 / 18 + 2);
  }
  // Great Red Spot
  ctx.fillStyle = "#C2412D";
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  ctx.ellipse(310, 158, 28, 16, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#FDE68A";
  ctx.lineWidth = 2;
  ctx.stroke();
  return finalizeTexture(canvas);
}

function createSaturnTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);
  const bands = ["#E8D5A7", "#CBB279", "#F3E6C4", "#B7995B", "#DFC68E"];
  for (let i = 0; i < 20; i++) {
    ctx.fillStyle = bands[i % bands.length];
    ctx.fillRect(0, (i / 20) * 256, 512, 256 / 20 + 2);
  }
  return finalizeTexture(canvas);
}

function createSaturnRingTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 32);
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0.0, "rgba(214, 190, 140, 0.0)");
  grad.addColorStop(0.14, "rgba(214, 190, 140, 0.45)");
  grad.addColorStop(0.32, "rgba(244, 229, 190, 0.9)");
  grad.addColorStop(0.55, "rgba(232, 208, 158, 0.85)");
  grad.addColorStop(0.62, "rgba(30, 25, 20, 0.12)"); // Cassini division
  grad.addColorStop(0.68, "rgba(235, 214, 168, 0.78)");
  grad.addColorStop(0.88, "rgba(196, 172, 128, 0.5)");
  grad.addColorStop(1.0, "rgba(196, 172, 128, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 32);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createNodeTexture(primary: string, secondary: string): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 128);
  ctx.fillStyle = primary;
  ctx.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = secondary;
    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    ctx.ellipse((i * 49) % 256, (i * 33) % 128, 18, 7, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(canvas);
}

class UniverseErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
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

function UniverseFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#060913]">
      <svg viewBox="0 0 220 220" className="h-52 w-52 opacity-85" fill="none" aria-hidden="true">
        <circle cx="110" cy="110" r="90" stroke="#FACC15" strokeOpacity="0.25" strokeDasharray="3 4" />
        <circle cx="110" cy="110" r="64" stroke="#94A3B8" strokeOpacity="0.35" />
        <circle cx="110" cy="110" r="38" stroke="#38BDF8" strokeOpacity="0.4" />
        <circle cx="110" cy="110" r="14" fill="#F59E0B" />
      </svg>
    </div>
  );
}

interface OrbitSpec {
  name: string;
  orbitRadius: number;
  size: number;
  orbitSpeed: number;
  spinSpeed: number;
  defaultAngle: number;
  tiltZ?: number;
  inclinationX?: number;
}

const SOLAR_PLANET_SPECS: OrbitSpec[] = [
  { name: "Mercury", orbitRadius: 1.45, size: 0.13, orbitSpeed: 0.22, spinSpeed: 0.35, defaultAngle: 0.8 },
  { name: "Venus", orbitRadius: 2.0, size: 0.19, orbitSpeed: 0.16, spinSpeed: -0.2, defaultAngle: 2.1 },
  { name: "Mars", orbitRadius: 3.3, size: 0.17, orbitSpeed: 0.11, spinSpeed: 0.42, defaultAngle: 4.9 },
  { name: "Jupiter", orbitRadius: 4.35, size: 0.44, orbitSpeed: 0.065, spinSpeed: 0.65, defaultAngle: 1.5, tiltZ: 0.05 },
  { name: "Saturn", orbitRadius: 5.4, size: 0.37, orbitSpeed: 0.048, spinSpeed: 0.55, defaultAngle: 5.4, tiltZ: 0.42 },
  { name: "Rahu", orbitRadius: 6.25, size: 0.17, orbitSpeed: -0.038, spinSpeed: 0.5, defaultAngle: 5.8, inclinationX: 0.15 },
  { name: "Ketu", orbitRadius: 6.25, size: 0.17, orbitSpeed: -0.038, spinSpeed: -0.5, defaultAngle: 2.66, inclinationX: -0.15 },
];

function SelectionReticle({
  radius,
  color,
}: {
  radius: number;
  color: string;
}) {
  return (
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[radius, 0.018, 12, 40]} />
      <meshBasicMaterial color={color} transparent opacity={0.92} />
    </mesh>
  );
}

function SolarSystemScene({
  selectedPlanet,
  subLordPlanet,
  planets,
  onSelectPlanet,
  reducedMotion,
}: {
  selectedPlanet: string;
  subLordPlanet: string;
  planets?: KundliGlobePlanet[];
  onSelectPlanet?: (planet: string) => void;
  reducedMotion: boolean;
}) {
  const sunRef = useRef<THREE.Mesh>(null);
  const earthRef = useRef<THREE.Mesh>(null);
  const earthOrbitRef = useRef<THREE.Group>(null);
  const moonPivotRef = useRef<THREE.Group>(null);
  const asteroidRef = useRef<THREE.Points>(null);
  const planetOrbitRefs = useRef<Record<string, THREE.Group | null>>({});
  const planetSpinRefs = useRef<Record<string, THREE.Mesh | null>>({});
  const [hovered, setHovered] = useState<string | null>(null);

  const angleMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of planets ?? []) {
      map.set(p.name.trim().toLowerCase(), p.angleRad);
    }
    return map;
  }, [planets]);

  const textures = useMemo(() => {
    return {
      sun: createSunTexture(),
      mercury: createMercuryTexture(),
      venus: createVenusTexture(),
      earth: createEarthTexture(),
      moon: createMoonTexture(),
      mars: createMarsTexture(),
      jupiter: createJupiterTexture(),
      saturn: createSaturnTexture(),
      saturnRing: createSaturnRingTexture(),
      rahu: createNodeTexture("#1E1B4B", "#6366F1"),
      ketu: createNodeTexture("#2E1065", "#A855F7"),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((tex) => tex.dispose());
    };
  }, [textures]);

  // Asteroid Belt between Mars (3.3) and Jupiter (4.35)
  const asteroidPositions = useMemo(() => {
    const count = 420;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = (i / count) * Math.PI * 2 + (i % 7) * 0.03;
      const r = 3.68 + ((i * 19) % 34) * 0.01;
      const y = (((i * 13) % 17) - 8) * 0.014;
      arr[i * 3] = Math.cos(theta) * r;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = Math.sin(theta) * r;
    }
    return new THREE.BufferAttribute(arr, 3);
  }, []);

  const earthInitialAngle = angleMap.get("moon") ?? 3.6;

  useFrame((_, delta) => {
    if (reducedMotion) return;

    if (sunRef.current) sunRef.current.rotation.y += delta * 0.12;
    if (earthRef.current) earthRef.current.rotation.y += delta * 0.45;
    if (earthOrbitRef.current) earthOrbitRef.current.rotation.y += delta * 0.13;
    if (moonPivotRef.current) moonPivotRef.current.rotation.y += delta * 0.75;
    if (asteroidRef.current) asteroidRef.current.rotation.y += delta * 0.03;

    for (const spec of SOLAR_PLANET_SPECS) {
      const orbitGrp = planetOrbitRefs.current[spec.name];
      const spinMesh = planetSpinRefs.current[spec.name];
      if (orbitGrp) orbitGrp.rotation.y += delta * spec.orbitSpeed;
      if (spinMesh) spinMesh.rotation.y += delta * spec.spinSpeed;
    }
  });

  const texByName: Record<string, THREE.CanvasTexture> = {
    Mercury: textures.mercury,
    Venus: textures.venus,
    Mars: textures.mars,
    Jupiter: textures.jupiter,
    Saturn: textures.saturn,
    Rahu: textures.rahu,
    Ketu: textures.ketu,
  };

  const makePointerProps = (planetName: string) => ({
    onClick: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onSelectPlanet?.(planetName);
    },
    onPointerOver: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      setHovered(planetName);
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      setHovered(null);
      document.body.style.cursor = "auto";
    },
  });

  return (
    <>
      {/* Deep Space Starfield & Faint Galactic Dust */}
      <Stars
        radius={70}
        depth={45}
        count={3200}
        factor={3.4}
        saturation={0.35}
        fade
        speed={reducedMotion ? 0 : 0.4}
      />
      <Sparkles
        count={70}
        scale={[16, 3.5, 16]}
        size={1.8}
        opacity={0.35}
        color="#CBD5E1"
        speed={reducedMotion ? 0 : 0.15}
      />

      {/* Realistic Solar Point Light + Soft Galactic Bounce */}
      <ambientLight intensity={0.34} color="#B8CCF0" />
      <hemisphereLight args={["#DCE8FF", "#161122", 0.35]} />
      <pointLight
        position={[0, 0, 0]}
        intensity={44}
        distance={34}
        decay={1.45}
        color="#FFF3D6"
      />

      {/* Central Blazing Sun */}
      <group>
        <mesh
          ref={sunRef}
          scale={selectedPlanet === "Sun" || hovered === "Sun" ? 1.09 : 1}
          {...makePointerProps("Sun")}
        >
          <sphereGeometry args={[0.72, 40, 40]} />
          <meshBasicMaterial map={textures.sun} />
        </mesh>

        {/* Sun Corona Layers */}
        <mesh>
          <sphereGeometry args={[0.84, 32, 32]} />
          <meshBasicMaterial
            color="#F59E0B"
            transparent
            opacity={0.22}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.02, 32, 32]} />
          <meshBasicMaterial
            color="#EA580C"
            transparent
            opacity={0.11}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {selectedPlanet === "Sun" && (
          <SelectionReticle radius={1.12} color="#FACC15" />
        )}
        {subLordPlanet === "Sun" && selectedPlanet !== "Sun" && (
          <SelectionReticle radius={1.06} color="#34D399" />
        )}
      </group>

      {/* Concentric Orbital Tracks */}
      {[1.45, 2.0, 2.65, 3.3, 4.35, 5.4].map((r) => (
        <mesh key={r} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r, 0.006, 8, 128]} />
          <meshBasicMaterial color="#94A3B8" transparent opacity={0.18} />
        </mesh>
      ))}
      <mesh rotation={[Math.PI / 2 + 0.15, 0, 0]}>
        <torusGeometry args={[6.25, 0.005, 8, 128]} />
        <meshBasicMaterial color="#818CF8" transparent opacity={0.18} />
      </mesh>
      <mesh rotation={[Math.PI / 2 - 0.15, 0, 0]}>
        <torusGeometry args={[6.25, 0.005, 8, 128]} />
        <meshBasicMaterial color="#A855F7" transparent opacity={0.18} />
      </mesh>

      {/* Rocky Asteroid Belt */}
      <points ref={asteroidRef}>
        <bufferGeometry>
          <primitive object={asteroidPositions} attach="attributes-position" />
        </bufferGeometry>
        <pointsMaterial
          color="#9CA3AF"
          size={0.036}
          sizeAttenuation
          transparent
          opacity={0.72}
        />
      </points>

      {/* Earth + Orbiting Moon (clickable as "Moon") */}
      <group ref={earthOrbitRef} rotation={[0, -earthInitialAngle, 0]}>
        <group position={[2.65, 0, 0]}>
          <mesh ref={earthRef}>
            <sphereGeometry args={[0.22, 32, 32]} />
            <meshStandardMaterial
              map={textures.earth}
              roughness={0.62}
              metalness={0.08}
            />
          </mesh>
          {/* Subtle Blue Atmospheric Rim */}
          <mesh>
            <sphereGeometry args={[0.238, 28, 28]} />
            <meshBasicMaterial
              color="#60A5FA"
              transparent
              opacity={0.14}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>

          {/* Orbiting Moon */}
          <group ref={moonPivotRef}>
            <group
              position={[0.44, 0.04, 0]}
              scale={
                selectedPlanet === "Moon"
                  ? 1.4
                  : hovered === "Moon"
                    ? 1.25
                    : 1
              }
            >
              <mesh {...makePointerProps("Moon")}>
                <sphereGeometry args={[0.085, 24, 24]} />
                <meshStandardMaterial
                  map={textures.moon}
                  roughness={0.85}
                  metalness={0.05}
                />
              </mesh>
              {selectedPlanet === "Moon" && (
                <SelectionReticle radius={0.15} color="#FACC15" />
              )}
              {subLordPlanet === "Moon" && selectedPlanet !== "Moon" && (
                <SelectionReticle radius={0.14} color="#34D399" />
              )}
            </group>
          </group>
        </group>
      </group>

      {/* Solar System Planets & Cosmic Nodes */}
      {SOLAR_PLANET_SPECS.map((spec) => {
        const initAngle =
          angleMap.get(spec.name.toLowerCase()) ?? spec.defaultAngle;
        const isSelected = selectedPlanet === spec.name;
        const isSubLord = subLordPlanet === spec.name;
        const isHovered = hovered === spec.name;
        const highlightScale = isSelected ? 1.22 : isHovered ? 1.14 : 1;

        return (
          <group
            key={spec.name}
            rotation={[spec.inclinationX ?? 0, -initAngle, 0]}
          >
            <group
              ref={(el) => {
                planetOrbitRefs.current[spec.name] = el;
              }}
            >
              <group position={[spec.orbitRadius, 0, 0]} scale={highlightScale}>
                <mesh
                  ref={(el) => {
                    planetSpinRefs.current[spec.name] = el;
                  }}
                  rotation={[0, 0, spec.tiltZ ?? 0]}
                  {...makePointerProps(spec.name)}
                >
                  <sphereGeometry args={[spec.size, 32, 32]} />
                  <meshStandardMaterial
                    map={texByName[spec.name]}
                    roughness={
                      spec.name === "Jupiter" || spec.name === "Saturn"
                        ? 0.55
                        : 0.72
                    }
                    metalness={0.08}
                    emissive={
                      spec.name === "Rahu"
                        ? "#4338CA"
                        : spec.name === "Ketu"
                          ? "#7E22CE"
                          : "#000000"
                    }
                    emissiveIntensity={
                      spec.name === "Rahu" || spec.name === "Ketu" ? 0.45 : 0
                    }
                  />
                </mesh>

                {/* Saturn's Multi-Band Translucent Ring System */}
                {spec.name === "Saturn" && (
                  <mesh rotation={[Math.PI / 2 - 0.42, 0, 0.2]}>
                    <ringGeometry args={[0.5, 0.92, 64]} />
                    <meshStandardMaterial
                      map={textures.saturnRing}
                      transparent
                      side={THREE.DoubleSide}
                      roughness={0.65}
                      metalness={0.1}
                    />
                  </mesh>
                )}

                {isSelected && (
                  <SelectionReticle
                    radius={
                      spec.name === "Saturn" ? 1.02 : spec.size * 1.55
                    }
                    color="#FACC15"
                  />
                )}
                {isSubLord && !isSelected && (
                  <SelectionReticle
                    radius={
                      spec.name === "Saturn" ? 0.98 : spec.size * 1.45
                    }
                    color="#34D399"
                  />
                )}
              </group>
            </group>
          </group>
        );
      })}

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.26}
        minPolarAngle={0.22}
        maxPolarAngle={Math.PI / 2.02}
      />
    </>
  );
}

export default function CelestialGlobe3D({
  selectedPlanet,
  subLordPlanet,
  planets,
  onSelectPlanet,
  className = "h-full w-full",
}: CelestialGlobe3DProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useInViewport(containerRef, "120px");

  return (
    <div
      ref={containerRef}
      className={`relative w-full cursor-grab active:cursor-grabbing ${className}`.trim()}
      aria-label="Interactive 3D Solar System Universe"
    >
      <UniverseErrorBoundary fallback={<UniverseFallback />}>
        <Canvas
          dpr={[1, 1.5]}
          frameloop={inView ? "always" : "demand"}
          camera={{ position: [0, 5.4, 11.4], fov: 42 }}
          gl={{ antialias: true, alpha: true }}
        >
          <SolarSystemScene
            selectedPlanet={selectedPlanet}
            subLordPlanet={subLordPlanet}
            planets={planets}
            onSelectPlanet={onSelectPlanet}
            reducedMotion={prefersReducedMotion}
          />
        </Canvas>
      </UniverseErrorBoundary>
    </div>
  );
}
