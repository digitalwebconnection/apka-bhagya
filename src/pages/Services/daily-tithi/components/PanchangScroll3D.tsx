import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  OrbitControls,
  Sparkles,
} from "@react-three/drei";
import * as THREE from "three";
import PanchangScrollStatic from "./PanchangScrollStatic";
import {
  createBaseParchmentCanvas,
  createParchmentBumpTexture,
  createScrollSlideTexture,
  createWoodGrainTexture,
  createZodiacChakraTexture,
  type ScrollSlide,
} from "./scrollTextures";

export interface PanchangScroll3DProps {
  slides: ScrollSlide[];
  activeIndex: number;
  targetIndex: number;
  isLocked: boolean;
  isNight: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
  refreshToken: number;
  onActiveIndexChange: (index: number) => void;
}

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ScrollErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

type CyclePhase = "opening" | "open" | "closing" | "closed";

const OPENING_DURATION = 1.15;
const HOLD_DURATION = 3.6;
const CLOSING_DURATION = 0.85;
const CLOSED_DURATION = 0.36;

const SCROLL_WIDTH = 2.04;
const SCROLL_HEIGHT = 2.52;
const Y_TOP = 1.24;
const R_CORE = 0.092;

function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

function easeInOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
}

interface ScrollStageProps {
  slides: ScrollSlide[];
  targetIndex: number;
  isLocked: boolean;
  isNight: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
  refreshToken: number;
  onActiveIndexChange: (index: number) => void;
}

function VedicParchmentStage({
  slides,
  targetIndex,
  isLocked,
  isNight,
  reducedMotion,
  isMobile,
  refreshToken,
  onActiveIndexChange,
}: ScrollStageProps) {
  const { gl } = useThree();
  const [fontsVersion, setFontsVersion] = useState(0);

  // Re-generate CanvasTextures once Devanagari & Serif Google Fonts settle
  useEffect(() => {
    let active = true;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) {
          setFontsVersion((v) => v + 1);
        }
      });
    }
    return () => {
      active = false;
    };
  }, []);

  const maxAnisotropy = useMemo(
    () => gl.capabilities.getMaxAnisotropy?.() ?? 8,
    [gl],
  );

  // Procedural material textures (created once and disposed on unmount)
  const bumpTexture = useMemo(() => createParchmentBumpTexture(), []);
  const woodTexture = useMemo(() => createWoodGrainTexture(), []);
  const zodiacTexture = useMemo(() => {
    void fontsVersion;
    return createZodiacChakraTexture();
  }, [fontsVersion]);

  useEffect(() => {
    return () => {
      bumpTexture.dispose();
      woodTexture.dispose();
      zodiacTexture.dispose();
    };
  }, [bumpTexture, woodTexture, zodiacTexture]);

  // Slide textures (regenerated when Panchang data or fonts update)
  const slideTextures = useMemo(() => {
    void fontsVersion;
    const baseCanvas = createBaseParchmentCanvas(1280, 1600);
    return slides.map((slide) =>
      createScrollSlideTexture(slide, baseCanvas, maxAnisotropy),
    );
  }, [slides, maxAnisotropy, fontsVersion]);

  useEffect(() => {
    return () => {
      slideTextures.forEach((tex) => tex.dispose());
    };
  }, [slideTextures]);

  // Custom deformable parchment plane geometry stored in refs so useFrame mutation is React-Compiler-clean
  const parchmentMeshRef = useRef<THREE.Mesh>(null);
  const parchmentGeoRef = useRef<THREE.PlaneGeometry | null>(null);
  const baseXRef = useRef<Float32Array>(new Float32Array(0));
  const sNormRef = useRef<Float32Array>(new Float32Array(0));

  useEffect(() => {
    const segW = 26;
    const segH = 52;
    const geo = new THREE.PlaneGeometry(SCROLL_WIDTH, SCROLL_HEIGHT, segW, segH);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const count = pos.count;
    const bx = new Float32Array(count);
    const sNorm = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      bx[i] = x;
      sNorm[i] = Math.max(0, Math.min(1, (SCROLL_HEIGHT / 2 - y) / SCROLL_HEIGHT));
    }

    parchmentGeoRef.current = geo;
    baseXRef.current = bx;
    sNormRef.current = sNorm;
    if (parchmentMeshRef.current) {
      parchmentMeshRef.current.geometry = geo;
    }

    return () => {
      geo.dispose();
      parchmentGeoRef.current = null;
    };
  }, []);

  // Scene refs for frame-driven zero-rerender animation
  const scrollGroupRef = useRef<THREE.Group>(null);
  const rodGroupRef = useRef<THREE.Group>(null);
  const rollCoreMeshRef = useRef<THREE.Mesh>(null);
  const rollCapLeftRef = useRef<THREE.Mesh>(null);
  const rollCapRightRef = useRef<THREE.Mesh>(null);
  const parchmentMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const auraRingRef = useRef<THREE.Mesh>(null);
  const auraMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const revealLightRef = useRef<THREE.PointLight>(null);
  const zodiacGroupRef = useRef<THREE.Group>(null);

  const animRef = useRef<{
    phase: CyclePhase;
    phaseTime: number;
    openProgress: number;
    currentSlideIdx: number;
    queuedSlideIdx: number | null;
    glowPulse: number;
    lastTargetProp: number;
    lastRefreshProp: number;
    lastSlidesRef: ScrollSlide[];
  }>({
    phase: reducedMotion ? "open" : "opening",
    phaseTime: 0,
    openProgress: reducedMotion ? 1 : 0.04,
    currentSlideIdx: Math.max(0, Math.min(targetIndex, slides.length - 1)),
    queuedSlideIdx: null,
    glowPulse: 0,
    lastTargetProp: targetIndex,
    lastRefreshProp: refreshToken,
    lastSlidesRef: slides,
  });

  // Sync texture on material when slideTextures array updates
  useEffect(() => {
    const mat = parchmentMatRef.current;
    if (!mat) return;
    const safeIdx = Math.max(
      0,
      Math.min(animRef.current.currentSlideIdx, slideTextures.length - 1),
    );
    mat.map = slideTextures[safeIdx] ?? null;
    mat.needsUpdate = true;
  }, [slideTextures]);

  // Handle manual slide toggle or query refresh
  useEffect(() => {
    const anim = animRef.current;
    const clampedTarget = Math.max(0, Math.min(targetIndex, slides.length - 1));

    const targetChanged = clampedTarget !== anim.lastTargetProp;
    const refreshChanged = refreshToken !== anim.lastRefreshProp;
    const slidesChanged = slides !== anim.lastSlidesRef;
    anim.lastTargetProp = clampedTarget;
    anim.lastRefreshProp = refreshToken;
    anim.lastSlidesRef = slides;

    if (!targetChanged && !refreshChanged) return;

    if (reducedMotion) {
      anim.currentSlideIdx = clampedTarget;
      anim.queuedSlideIdx = null;
      anim.openProgress = 1;
      anim.phase = "open";
      if (parchmentMatRef.current && slideTextures[clampedTarget]) {
        parchmentMatRef.current.map = slideTextures[clampedTarget];
        parchmentMatRef.current.needsUpdate = true;
      }
      onActiveIndexChange(clampedTarget);
      return;
    }

    // If the user pinned the slide that is already open (and data didn't change), keep it open with a soft glow
    if (
      clampedTarget === anim.currentSlideIdx &&
      anim.phase === "open" &&
      !slidesChanged &&
      isLocked
    ) {
      anim.queuedSlideIdx = null;
      anim.glowPulse = 0.85;
      return;
    }

    if (clampedTarget === anim.currentSlideIdx && !refreshChanged) return;

    anim.queuedSlideIdx = clampedTarget;
    if (anim.phase === "closed") {
      anim.currentSlideIdx = clampedTarget;
      anim.queuedSlideIdx = null;
      if (parchmentMatRef.current && slideTextures[clampedTarget]) {
        parchmentMatRef.current.map = slideTextures[clampedTarget];
        parchmentMatRef.current.needsUpdate = true;
      }
      onActiveIndexChange(clampedTarget);
      anim.phase = "opening";
      anim.phaseTime = 0;
    } else if (anim.phase !== "closing") {
      anim.phase = "closing";
      // Seed closing time from current openProgress so transition is seamless
      anim.phaseTime = (1 - anim.openProgress) * CLOSING_DURATION;
    }
  }, [
    targetIndex,
    refreshToken,
    slides,
    isLocked,
    reducedMotion,
    slideTextures,
    onActiveIndexChange,
  ]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const elapsed = state.clock.elapsedTime;
    const anim = animRef.current;
    const slideCount = Math.max(1, slideTextures.length);

    // 1. State machine for auto-open -> hold -> auto-close -> swap -> open
    if (reducedMotion) {
      anim.phase = "open";
      anim.openProgress = 1;
    } else {
      anim.phaseTime += delta;

      if (anim.phase === "opening") {
        const t = Math.min(1, anim.phaseTime / OPENING_DURATION);
        anim.openProgress = easeOutCubic(t);
        if (t >= 1) {
          anim.phase = "open";
          anim.phaseTime = 0;
          anim.openProgress = 1;
          anim.glowPulse = 1;
        }
      } else if (anim.phase === "open") {
        anim.openProgress = 1;
        if (!isLocked && anim.phaseTime >= HOLD_DURATION) {
          anim.phase = "closing";
          anim.phaseTime = 0;
        }
      } else if (anim.phase === "closing") {
        // If user pinned the slide mid-close (without a slide switch queued), unroll back open smoothly
        if (isLocked && anim.queuedSlideIdx === null) {
          anim.phase = "opening";
          anim.phaseTime = anim.openProgress * OPENING_DURATION;
        } else {
          const t = Math.min(1, anim.phaseTime / CLOSING_DURATION);
          anim.openProgress = 1 - easeInOutCubic(t);
          if (t >= 1) {
            anim.phase = "closed";
            anim.phaseTime = 0;
            anim.openProgress = 0;
          }
        }
      } else if (anim.phase === "closed") {
        anim.openProgress = 0;
        if (anim.phaseTime >= CLOSED_DURATION) {
          const nextIdx =
            anim.queuedSlideIdx !== null
              ? anim.queuedSlideIdx % slideCount
              : (anim.currentSlideIdx + 1) % slideCount;
          anim.queuedSlideIdx = null;
          anim.currentSlideIdx = nextIdx;

          if (parchmentMatRef.current && slideTextures[nextIdx]) {
            parchmentMatRef.current.map = slideTextures[nextIdx];
            parchmentMatRef.current.needsUpdate = true;
          }
          onActiveIndexChange(nextIdx);

          anim.phase = "opening";
          anim.phaseTime = 0;
        }
      }
    }

    const p = anim.openProgress;
    const outerRadius = R_CORE + 0.115 * (1 - p * 0.62);

    // 2. Deform the parchment mesh into a continuous coiled roll + hanging wave
    const geo = parchmentGeoRef.current;
    const baseXArray = baseXRef.current;
    const sArray = sNormRef.current;
    if (geo && baseXArray.length > 0) {
      const posAttr = geo.attributes.position as THREE.BufferAttribute;
      const sCut = 1 - p;
      const count = posAttr.count;

      for (let i = 0; i < count; i++) {
        const bx = baseXArray[i];
        const s = sArray[i];
        const edgeDist = Math.abs(bx) / (SCROLL_WIDTH * 0.5);
        const deckle =
          edgeDist > 0.88
            ? Math.sin(s * 34 + Math.sign(bx) * 2.1) *
              0.011 *
              ((edgeDist - 0.88) / 0.12)
            : 0;
        const x = bx + deckle;

        let y: number;
        let z: number;

        if (s < sCut) {
          // Wound portion around the top spindle
          const arc = (sCut - s) * SCROLL_HEIGHT;
          const theta = arc / outerRadius;
          const r = Math.max(R_CORE, outerRadius - 0.016 * (theta / (Math.PI * 2)));
          y = Y_TOP + Math.sin(theta) * r;
          z = Math.cos(theta) * r;
        } else {
          // Hanging unrolled parchment portion
          const dist = (s - sCut) * SCROLL_HEIGHT;
          const hangFrac = dist / Math.max(0.001, p * SCROLL_HEIGHT);
          const billow = Math.sin(hangFrac * Math.PI) * 0.052 * p;
          const breeze = reducedMotion
            ? 0
            : Math.sin(elapsed * 1.85 + bx * 1.65 - dist * 2.2) *
              0.008 *
              hangFrac *
              p;
          const bottomCurl =
            s > 0.91 ? Math.pow((s - 0.91) / 0.09, 2) * 0.088 * p : 0;

          y = Y_TOP - dist;
          z = outerRadius + billow + breeze + bottomCurl;
        }

        posAttr.setXYZ(i, x, y, z);
      }

      posAttr.needsUpdate = true;
      geo.computeVertexNormals();
    }

    // 3. Spin top wooden rod & scale coiled parchment core end-caps
    if (rodGroupRef.current) {
      rodGroupRef.current.rotation.x = -(1 - p) * Math.PI * 4.5;
    }

    const coreRadiusScale = outerRadius / 0.14;
    if (rollCoreMeshRef.current) {
      rollCoreMeshRef.current.scale.set(coreRadiusScale, 1, coreRadiusScale);
    }
    if (rollCapLeftRef.current) {
      rollCapLeftRef.current.scale.set(coreRadiusScale, coreRadiusScale, 1);
    }
    if (rollCapRightRef.current) {
      rollCapRightRef.current.scale.set(coreRadiusScale, coreRadiusScale, 1);
    }

    // 4. Subtle parallax + alive tilt on the scroll assembly
    if (scrollGroupRef.current) {
      const targetRotY = state.pointer.x * 0.035;
      const targetRotX = -state.pointer.y * 0.02;
      scrollGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        scrollGroupRef.current.rotation.y,
        targetRotY,
        0.06,
      );
      scrollGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        scrollGroupRef.current.rotation.x,
        targetRotX,
        0.06,
      );
    }

    // 5. Golden reveal aura & warm flash when a slide finishes opening
    if (anim.glowPulse > 0.001) {
      anim.glowPulse = Math.max(0, anim.glowPulse - delta * 1.1);
    }
    if (revealLightRef.current) {
      revealLightRef.current.intensity = anim.glowPulse * 2.4;
    }
    if (auraMatRef.current && auraRingRef.current) {
      auraMatRef.current.opacity = 0.08 + anim.glowPulse * 0.24;
      const s = 1 + (1 - anim.glowPulse) * 0.08;
      auraRingRef.current.scale.set(s, s, 1);
    }

    // 6. Slow celestial rotation of the antique brass zodiac disc behind the scroll
    if (zodiacGroupRef.current && !reducedMotion) {
      zodiacGroupRef.current.rotation.z += delta * 0.14;
    }
  });

  const brassMaterialProps = {
    color: "#D99B38",
    metalness: 0.88,
    roughness: 0.22,
  } as const;

  return (
    <group position={[-0.14, 0.1, 0]}>
      {/* Dynamic reveal point light */}
      <pointLight
        ref={revealLightRef}
        position={[0, -0.1, 2.25]}
        intensity={0}
        color="#FDE68A"
        distance={5}
      />

      {/* Background rotating antique brass Zodiac Chakra peeking behind the scroll */}
      <group position={[0.92, -0.08, -0.92]} rotation={[0.06, -0.22, 0]}>
        <group ref={zodiacGroupRef}>
          <mesh>
            <circleGeometry args={[1.06, 64]} />
            <meshStandardMaterial
              map={zodiacTexture}
              metalness={0.62}
              roughness={0.34}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh>
            <torusGeometry args={[1.06, 0.03, 16, 80]} />
            <meshStandardMaterial {...brassMaterialProps} />
          </mesh>
          <mesh position={[0, 0, 0.015]}>
            <torusGeometry args={[0.68, 0.013, 12, 64]} />
            <meshStandardMaterial {...brassMaterialProps} />
          </mesh>
        </group>
      </group>

      {/* Main Floating Scroll Assembly */}
      <Float
        speed={reducedMotion ? 0 : 1.0}
        rotationIntensity={reducedMotion ? 0 : 0.015}
        floatIntensity={reducedMotion ? 0 : 0.06}
      >
        <group ref={scrollGroupRef}>
          {/* Subtle golden halo ring behind scroll */}
          <mesh ref={auraRingRef} position={[0, 0.02, -0.35]}>
            <torusGeometry args={[1.48, 0.015, 16, 96]} />
            <meshBasicMaterial
              ref={auraMatRef}
              color={isNight ? "#FACC15" : "#F59E0B"}
              transparent
              opacity={0.14}
            />
          </mesh>

          {/* Top Horizontal Wooden Spindle + Turned Brass Finials + Rolled Parchment Core */}
          <group ref={rodGroupRef} position={[0, Y_TOP, 0]}>
            {/* Teak wooden rod */}
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.064, 0.064, 3.06, 28]} />
              <meshStandardMaterial
                map={woodTexture}
                roughness={0.56}
                metalness={0.08}
              />
            </mesh>

            {/* Inner coiled parchment core cylinder (bridges spindle & hanging sheet) */}
            <mesh ref={rollCoreMeshRef} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.14, 0.14, SCROLL_WIDTH - 0.015, 32]} />
              <meshStandardMaterial
                color="#D6A45B"
                bumpMap={bumpTexture}
                bumpScale={0.008}
                roughness={0.82}
                metalness={0.02}
              />
            </mesh>

            {/* Left & Right rolled parchment end caps */}
            <mesh
              ref={rollCapLeftRef}
              position={[-(SCROLL_WIDTH - 0.014) / 2, 0, 0]}
              rotation={[0, -Math.PI / 2, 0]}
            >
              <circleGeometry args={[0.14, 28]} />
              <meshStandardMaterial color="#8F5724" roughness={0.85} />
            </mesh>
            <mesh
              ref={rollCapRightRef}
              position={[(SCROLL_WIDTH - 0.014) / 2, 0, 0]}
              rotation={[0, Math.PI / 2, 0]}
            >
              <circleGeometry args={[0.14, 28]} />
              <meshStandardMaterial color="#8F5724" roughness={0.85} />
            </mesh>

            {/* Left & Right turned brass collars & finials */}
            {([-1, 1] as const).map((side) => (
              <group key={side} position={[side * 1.12, 0, 0]}>
                {/* Inner brass collar */}
                <mesh
                  position={[side * 0.04, 0, 0]}
                  rotation={[0, Math.PI / 2, 0]}
                >
                  <torusGeometry args={[0.11, 0.026, 12, 28]} />
                  <meshStandardMaterial {...brassMaterialProps} />
                </mesh>
                {/* Brass ferrule sleeve */}
                <mesh
                  position={[side * 0.14, 0, 0]}
                  rotation={[0, 0, Math.PI / 2]}
                >
                  <cylinderGeometry args={[0.082, 0.072, 0.14, 24]} />
                  <meshStandardMaterial {...brassMaterialProps} />
                </mesh>
                {/* Decorative beaded knob */}
                <mesh position={[side * 0.27, 0, 0]}>
                  <sphereGeometry args={[0.088, 22, 22]} />
                  <meshStandardMaterial {...brassMaterialProps} />
                </mesh>
                {/* Tapered finial tip */}
                <mesh
                  position={[side * 0.39, 0, 0]}
                  rotation={[0, 0, side === 1 ? -Math.PI / 2 : Math.PI / 2]}
                >
                  <coneGeometry args={[0.062, 0.16, 22]} />
                  <meshStandardMaterial {...brassMaterialProps} />
                </mesh>
              </group>
            ))}
          </group>

          {/* Continuously Coiling & Unrolling Parchment Mesh */}
          <mesh ref={parchmentMeshRef} frustumCulled={false}>
            <meshStandardMaterial
              ref={parchmentMatRef}
              map={slideTextures[0] ?? null}
              bumpMap={bumpTexture}
              bumpScale={0.005}
              roughness={0.93}
              metalness={0}
              envMapIntensity={0.25}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      </Float>

      {/* Golden ambient sparkles */}
      <Sparkles
        count={isMobile ? (isNight ? 26 : 20) : isNight ? 48 : 36}
        scale={[4.5, 3.8, 2.2]}
        size={isMobile ? 1.8 : isNight ? 2.4 : 2.2}
        speed={reducedMotion ? 0 : 0.28}
        color={isNight ? "#FACC15" : "#F59E0B"}
        opacity={isNight ? 0.82 : 0.55}
      />

      <ContactShadows
        position={[0, -1.75, 0]}
        opacity={isNight ? 0.5 : 0.26}
        scale={5.2}
        blur={2.4}
        far={4}
        color={isNight ? "#000000" : "#7C4D2B"}
      />
    </group>
  );
}

export default function PanchangScroll3D(props: PanchangScroll3DProps) {
  const {
    slides,
    activeIndex,
    targetIndex,
    isLocked,
    isNight,
    reducedMotion,
    isMobile,
    refreshToken,
    onActiveIndexChange,
  } = props;

  const fallback = (
    <PanchangScrollStatic
      slides={slides}
      activeIndex={activeIndex}
      isNight={isNight}
      reducedMotion={reducedMotion}
    />
  );

  return (
    <ScrollErrorBoundary fallback={fallback}>
      <Canvas
        dpr={isMobile ? [1, 1.25] : [1, 1.5]}
        camera={{ position: [0, -0.08, isMobile ? 5.85 : 5.15], fov: 38 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        }}
        style={{ background: "transparent" }}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      >
        <ambientLight
          intensity={isNight ? 0.65 : 0.85}
          color={isNight ? "#FDECC8" : "#FFF7E6"}
        />
        <directionalLight
          position={[3.2, 4.2, 5]}
          intensity={isNight ? 1.9 : 2.1}
          color={isNight ? "#FFE8B8" : "#FFF4DC"}
        />
        <pointLight
          position={[-3.2, 1.8, -1.8]}
          intensity={isNight ? 2.2 : 1.5}
          color={isNight ? "#FACC15" : "#F59E0B"}
        />

        {/* Procedural Lightformer reflections so no external HDR CDN fetch is needed */}
        <Environment resolution={256}>
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#FFFBEB"
            scale={[6, 3, 1]}
            position={[0, 4, 2]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.25}
            color="#FDE68A"
            scale={[4, 4, 1]}
            position={[4, 1, 2]}
            rotation={[0, -Math.PI / 2, 0]}
          />
          <Lightformer
            form="rect"
            intensity={0.95}
            color="#FEF3C7"
            scale={[4, 4, 1]}
            position={[-4, 0, 2]}
            rotation={[0, Math.PI / 2, 0]}
          />
        </Environment>

        <VedicParchmentStage
          slides={slides}
          targetIndex={targetIndex}
          isLocked={isLocked}
          isNight={isNight}
          reducedMotion={reducedMotion}
          isMobile={isMobile}
          refreshToken={refreshToken}
          onActiveIndexChange={onActiveIndexChange}
        />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          minPolarAngle={Math.PI / 2 - 0.08}
          maxPolarAngle={Math.PI / 2 + 0.08}
          minAzimuthAngle={-0.12}
          maxAzimuthAngle={0.12}
          rotateSpeed={0.28}
        />
      </Canvas>
    </ScrollErrorBoundary>
  );
}
