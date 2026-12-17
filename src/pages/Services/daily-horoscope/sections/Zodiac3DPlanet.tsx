import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Float } from '@react-three/drei'
import * as THREE from 'three'
import { useReducedMotion } from 'framer-motion'

export type RulingPlanetKey =
  | 'Sun'
  | 'Moon'
  | 'Mars'
  | 'Mercury'
  | 'Jupiter'
  | 'Venus'
  | 'Saturn'

interface Zodiac3DPlanetProps {
  planet: RulingPlanetKey
  isNight: boolean
}

const PLANET_PALETTES: Record<
  RulingPlanetKey,
  {
    base: string
    bandA: string
    bandB: string
    emissive: string
    hasRing?: boolean
    isSun?: boolean
  }
> = {
  Sun: {
    base: '#facc15',
    bandA: '#f59e0b',
    bandB: '#fde047',
    emissive: '#eab308',
    isSun: true,
  },
  Moon: {
    base: '#e2e8f0',
    bandA: '#94a3b8',
    bandB: '#f8fafc',
    emissive: '#cbd5e1',
  },
  Mars: {
    base: '#dc4c2e',
    bandA: '#9a2e19',
    bandB: '#f07b5e',
    emissive: '#b91c1c',
  },
  Mercury: {
    base: '#a8a29e',
    bandA: '#78716c',
    bandB: '#d6d3d1',
    emissive: '#78716c',
  },
  Jupiter: {
    base: '#d9a066',
    bandA: '#9c5a32',
    bandB: '#f3d9b5',
    emissive: '#b45309',
  },
  Venus: {
    base: '#eab308',
    bandA: '#ca8a04',
    bandB: '#fef08a',
    emissive: '#ca8a04',
  },
  Saturn: {
    base: '#dfc084',
    bandA: '#b59252',
    bandB: '#f7e7c4',
    emissive: '#a16207',
    hasRing: true,
  },
}

function createSurfaceTexture(planet: RulingPlanetKey): THREE.CanvasTexture {
  const p = PLANET_PALETTES[planet]
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = p.base
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const bands = planet === 'Jupiter' || planet === 'Saturn' ? 14 : 6
  for (let i = 0; i < bands; i++) {
    const y = (i / bands) * canvas.height
    ctx.fillStyle = i % 2 === 0 ? p.bandA : p.bandB
    ctx.globalAlpha = 0.45
    ctx.fillRect(0, y, canvas.width, (canvas.height / bands) * 0.72)
  }

  ctx.globalAlpha = 0.48
  for (let i = 0; i < 20; i++) {
    const x = ((i * 67) % 240) + 8
    const y = ((i * 39) % 104) + 12
    ctx.fillStyle = i % 2 === 0 ? p.bandB : p.bandA
    ctx.beginPath()
    ctx.ellipse(x, y, 6 + (i % 8), 4 + (i % 5), 0.3, 0, Math.PI * 2)
    ctx.fill()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function PlanetMesh({
  planet,
  reducedMotion,
}: {
  planet: RulingPlanetKey
  reducedMotion: boolean
}) {
  const sphereRef = useRef<THREE.Mesh>(null)
  const ringRef = useRef<THREE.Mesh>(null)
  const palette = PLANET_PALETTES[planet]
  const texture = useMemo(() => createSurfaceTexture(planet), [planet])

  useEffect(() => {
    return () => texture.dispose()
  }, [texture])

  useFrame((_, delta) => {
    if (reducedMotion) return
    const dt = Math.min(delta, 0.05)
    if (sphereRef.current) sphereRef.current.rotation.y += dt * 0.55
    if (ringRef.current) ringRef.current.rotation.z += dt * 0.3
  })

  return (
    <Float speed={reducedMotion ? 0 : 1.8} floatIntensity={reducedMotion ? 0 : 0.22}>
      <group rotation={[0.25, 0, -0.18]}>
        <mesh ref={sphereRef}>
          <sphereGeometry args={[0.62, 36, 36]} />
          <meshPhysicalMaterial
            map={texture}
            metalness={palette.isSun ? 0.4 : 0.22}
            roughness={0.16}
            clearcoat={1}
            clearcoatRoughness={0.08}
            emissive={palette.emissive}
            emissiveIntensity={palette.isSun ? 0.28 : 0.1}
          />
        </mesh>

        {/* Saturn planetary rings */}
        {palette.hasRing && (
          <mesh rotation={[Math.PI / 2.4, 0.15, 0]}>
            <torusGeometry args={[1.0, 0.065, 16, 64]} />
            <meshPhysicalMaterial
              color="#facc15"
              metalness={0.85}
              roughness={0.14}
              clearcoat={1}
            />
          </mesh>
        )}

        {/* Thin golden zodiac orbit halo around every planet */}
        <mesh ref={ringRef} rotation={[Math.PI / 2.2, -0.25, 0]}>
          <torusGeometry args={[0.92, 0.016, 12, 64]} />
          <meshPhysicalMaterial
            color="#facc15"
            metalness={0.9}
            roughness={0.14}
            clearcoat={1}
          />
        </mesh>
      </group>
    </Float>
  )
}

export default function Zodiac3DPlanet({ planet, isNight }: Zodiac3DPlanetProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const prefersReducedMotion = Boolean(useReducedMotion())
  const [isVisible, setIsVisible] = useState(true)
  const [isTabHidden, setIsTabHidden] = useState(false)

  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const onVis = () => setIsTabHidden(document.visibilityState === 'hidden')
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  const shouldAnimate = isVisible && !isTabHidden && !prefersReducedMotion

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="h-28 w-28 shrink-0 sm:h-32 sm:w-32"
    >
      <Canvas
        dpr={[1, 1.25]}
        frameloop={shouldAnimate ? 'always' : 'demand'}
        camera={{ position: [0, 0, 3.0], fov: 38 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={isNight ? 0.75 : 0.95} color="#fffbeb" />
        <directionalLight position={[3, 4, 4]} intensity={2.2} color="#ffffff" />
        <directionalLight position={[-3, -2, 2]} intensity={1.0} color="#fde68a" />
        <Environment preset="studio" />
        <PlanetMesh planet={planet} reducedMotion={prefersReducedMotion} />
      </Canvas>
    </div>
  )
}
