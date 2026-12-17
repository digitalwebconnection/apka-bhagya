import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Float } from '@react-three/drei'
import * as THREE from 'three'
import { useReducedMotion } from 'framer-motion'

export type ServiceModelKind =
  | 'kundli-generator'
  | 'kundli-matching'
  | 'daily-horoscope'
  | 'panchang'

interface ServiceCard3DModelProps {
  kind: ServiceModelKind
  isHovered: boolean
  isNight: boolean
}

function SuryaArmillaryModel({
  isHovered,
  reducedMotion,
}: {
  isHovered: boolean
  reducedMotion: boolean
}) {
  const groupRef = useRef<THREE.Group>(null)
  const ring1Ref = useRef<THREE.Mesh>(null)
  const ring2Ref = useRef<THREE.Mesh>(null)
  const rays = useMemo(() => Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4), [])

  useFrame((_, delta) => {
    if (reducedMotion) return
    const mult = isHovered ? 2.2 : 1
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.45 * mult
    if (ring1Ref.current) ring1Ref.current.rotation.x += delta * 0.6 * mult
    if (ring2Ref.current) ring2Ref.current.rotation.y -= delta * 0.5 * mult
  })

  return (
    <Float speed={reducedMotion ? 0 : 2} floatIntensity={reducedMotion ? 0 : 0.25}>
      <group ref={groupRef} scale={0.95}>
        <mesh>
          <sphereGeometry args={[0.42, 32, 32]} />
          <meshPhysicalMaterial
            color="#facc15"
            metalness={0.75}
            roughness={0.14}
            clearcoat={1}
            clearcoatRoughness={0.06}
            emissive="#eab308"
            emissiveIntensity={0.2}
          />
        </mesh>
        {rays.map((a, i) => (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0]}
            rotation={[0, 0, a - Math.PI / 2]}
          >
            <coneGeometry args={[0.075, 0.22, 16]} />
            <meshPhysicalMaterial
              color="#fde047"
              metalness={0.82}
              roughness={0.12}
              clearcoat={1}
            />
          </mesh>
        ))}
        <mesh ref={ring1Ref} rotation={[0.6, 0.2, 0]}>
          <torusGeometry args={[0.88, 0.035, 16, 64]} />
          <meshPhysicalMaterial
            color="#facc15"
            metalness={0.9}
            roughness={0.12}
            clearcoat={1}
          />
        </mesh>
        <mesh ref={ring2Ref} rotation={[-0.5, 0.4, 0.3]}>
          <torusGeometry args={[0.74, 0.025, 16, 64]} />
          <meshPhysicalMaterial
            color="#eab308"
            metalness={0.88}
            roughness={0.15}
            clearcoat={1}
          />
        </mesh>
      </group>
    </Float>
  )
}

function MatchingRingsModel({
  isHovered,
  reducedMotion,
}: {
  isHovered: boolean
  reducedMotion: boolean
}) {
  const groupRef = useRef<THREE.Group>(null)
  const gemRef = useRef<THREE.Mesh>(null)

  useFrame((_, delta) => {
    if (reducedMotion) return
    const mult = isHovered ? 2.2 : 1
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.4 * mult
    if (gemRef.current) gemRef.current.rotation.y -= delta * 0.7 * mult
  })

  return (
    <Float speed={reducedMotion ? 0 : 2} floatIntensity={reducedMotion ? 0 : 0.25}>
      <group ref={groupRef} scale={0.95}>
        <mesh position={[-0.22, 0, 0]} rotation={[0.4, 0.3, 0.2]}>
          <torusGeometry args={[0.54, 0.065, 20, 64]} />
          <meshPhysicalMaterial
            color="#facc15"
            metalness={0.88}
            roughness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.05}
          />
        </mesh>
        <mesh position={[0.22, 0, 0]} rotation={[-0.4, -0.3, -0.2]}>
          <torusGeometry args={[0.54, 0.065, 20, 64]} />
          <meshPhysicalMaterial
            color="#f8fafc"
            metalness={0.35}
            roughness={0.1}
            clearcoat={1}
            clearcoatRoughness={0.05}
          />
        </mesh>
        <mesh ref={gemRef} position={[0, 0.04, 0.12]}>
          <octahedronGeometry args={[0.28, 0]} />
          <meshPhysicalMaterial
            color="#fb7185"
            metalness={0.25}
            roughness={0.08}
            clearcoat={1}
            emissive="#f43f5e"
            emissiveIntensity={0.2}
          />
        </mesh>
      </group>
    </Float>
  )
}

function HoroscopeOrbModel({
  isHovered,
  reducedMotion,
}: {
  isHovered: boolean
  reducedMotion: boolean
}) {
  const groupRef = useRef<THREE.Group>(null)
  const coreRef = useRef<THREE.Mesh>(null)
  const orbitRef = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    if (reducedMotion) return
    const mult = isHovered ? 2.2 : 1
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.35 * mult
    if (coreRef.current) {
      coreRef.current.rotation.y -= delta * 0.55 * mult
      coreRef.current.rotation.x += delta * 0.25 * mult
    }
    if (orbitRef.current) orbitRef.current.rotation.z += delta * 0.7 * mult
  })

  return (
    <Float speed={reducedMotion ? 0 : 2} floatIntensity={reducedMotion ? 0 : 0.25}>
      <group ref={groupRef} scale={0.95}>
        {/* Faceted glossy gold star-crystal core */}
        <mesh ref={coreRef}>
          <octahedronGeometry args={[0.42, 0]} />
          <meshPhysicalMaterial
            color="#facc15"
            metalness={0.55}
            roughness={0.1}
            clearcoat={1}
            clearcoatRoughness={0.05}
            emissive="#eab308"
            emissiveIntensity={0.22}
          />
        </mesh>

        {/* Outer tilted zodiac halo ring + orbiting lunar pearls */}
        <group ref={orbitRef} rotation={[0.65, 0.25, 0]}>
          <mesh>
            <torusGeometry args={[0.78, 0.04, 18, 64]} />
            <meshPhysicalMaterial
              color="#eab308"
              metalness={0.88}
              roughness={0.14}
              clearcoat={1}
            />
          </mesh>
          {[0, Math.PI].map((angle, i) => (
            <mesh
              key={i}
              position={[Math.cos(angle) * 0.78, Math.sin(angle) * 0.78, 0]}
            >
              <sphereGeometry args={[0.11, 20, 20]} />
              <meshPhysicalMaterial
                color={i === 0 ? '#f8fafc' : '#60a5fa'}
                metalness={0.25}
                roughness={0.1}
                clearcoat={1}
              />
            </mesh>
          ))}
        </group>

        {/* Secondary perpendicular fine gold ring */}
        <mesh rotation={[-0.65, 0.35, 0.4]}>
          <torusGeometry args={[0.64, 0.022, 14, 64]} />
          <meshPhysicalMaterial
            color="#fde047"
            metalness={0.85}
            roughness={0.15}
            clearcoat={1}
          />
        </mesh>
      </group>
    </Float>
  )
}

function PanchangPlanetModel({
  isHovered,
  reducedMotion,
}: {
  isHovered: boolean
  reducedMotion: boolean
}) {
  const groupRef = useRef<THREE.Group>(null)
  const outerRingRef = useRef<THREE.Mesh>(null)

  useFrame((_, delta) => {
    if (reducedMotion) return
    const mult = isHovered ? 2.2 : 1
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.42 * mult
    if (outerRingRef.current) outerRingRef.current.rotation.z -= delta * 0.55 * mult
  })

  return (
    <Float speed={reducedMotion ? 0 : 2} floatIntensity={reducedMotion ? 0 : 0.25}>
      <group ref={groupRef} scale={0.95} rotation={[0.35, 0, -0.25]}>
        <mesh>
          <sphereGeometry args={[0.46, 32, 32]} />
          <meshPhysicalMaterial
            color="#f59e0b"
            metalness={0.65}
            roughness={0.14}
            clearcoat={1}
            clearcoatRoughness={0.06}
            emissive="#eab308"
            emissiveIntensity={0.15}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.78, 0.055, 18, 64]} />
          <meshPhysicalMaterial
            color="#facc15"
            metalness={0.9}
            roughness={0.12}
            clearcoat={1}
          />
        </mesh>
        <mesh ref={outerRingRef} rotation={[Math.PI / 2.4, 0.3, 0]}>
          <torusGeometry args={[0.96, 0.022, 14, 64]} />
          <meshPhysicalMaterial
            color="#fde047"
            metalness={0.88}
            roughness={0.14}
            clearcoat={1}
          />
        </mesh>
      </group>
    </Float>
  )
}

export default function ServiceCard3DModel({
  kind,
  isHovered,
  isNight,
}: ServiceCard3DModelProps) {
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
    <div ref={wrapperRef} aria-hidden="true" className="h-24 w-24 shrink-0">
      <Canvas
        dpr={[1, 1.25]}
        frameloop={shouldAnimate ? 'always' : 'demand'}
        camera={{ position: [0, 0, 3.1], fov: 38 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={isNight ? 0.85 : 1.05} color="#fffbeb" />
        <directionalLight position={[3, 4, 4]} intensity={2.4} color="#ffffff" />
        <directionalLight position={[-3, -2, 2]} intensity={1.1} color="#fde68a" />
        <pointLight position={[0, 2, -2]} intensity={1.2} color="#dbeafe" />
        <Environment preset="studio" />

        {kind === 'kundli-generator' && (
          <SuryaArmillaryModel isHovered={isHovered} reducedMotion={prefersReducedMotion} />
        )}
        {kind === 'kundli-matching' && (
          <MatchingRingsModel isHovered={isHovered} reducedMotion={prefersReducedMotion} />
        )}
        {kind === 'daily-horoscope' && (
          <HoroscopeOrbModel isHovered={isHovered} reducedMotion={prefersReducedMotion} />
        )}
        {kind === 'panchang' && (
          <PanchangPlanetModel isHovered={isHovered} reducedMotion={prefersReducedMotion} />
        )}
      </Canvas>
    </div>
  )
}
