import { useCallback, useEffect, type PointerEvent, type ReactNode } from 'react'
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion'

interface MagicCardProps {
  children: ReactNode
  className?: string
  surfaceClassName?: string
  gradientSize?: number
  gradientColor?: string
  gradientFrom?: string
  gradientTo?: string
  borderColor?: string
}

export default function MagicCard({
  children,
  className = '',
  surfaceClassName = '',
  gradientSize = 220,
  gradientColor = 'rgba(250, 204, 21, 0.14)',
  gradientFrom = '#FACC15',
  gradientTo = '#FDE047',
  borderColor = 'rgba(214, 207, 198, 0.7)',
}: MagicCardProps) {
  const prefersReducedMotion = useReducedMotion()
  const mouseX = useMotionValue(-gradientSize)
  const mouseY = useMotionValue(-gradientSize)

  const reset = useCallback(() => {
    mouseX.set(-gradientSize)
    mouseY.set(-gradientSize)
  }, [gradientSize, mouseX, mouseY])

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (prefersReducedMotion) return
      const rect = e.currentTarget.getBoundingClientRect()
      mouseX.set(e.clientX - rect.left)
      mouseY.set(e.clientY - rect.top)
    },
    [mouseX, mouseY, prefersReducedMotion],
  )

  useEffect(() => {
    reset()
  }, [reset])

  const borderGradient = useMotionTemplate`radial-gradient(${gradientSize}px circle at ${mouseX}px ${mouseY}px, ${gradientFrom}, ${gradientTo}, ${borderColor} 100%)`
  const spotlightGradient = useMotionTemplate`radial-gradient(${gradientSize}px circle at ${mouseX}px ${mouseY}px, ${gradientColor}, transparent 100%)`

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      className={`group relative overflow-hidden rounded-xl ${className}`}
    >
      {/* Frosted glass surface (blurs whatever is behind the card in the section) */}
      <div
        className={`relative z-10 h-full w-full rounded-[inherit] backdrop-blur-lg ${surfaceClassName}`}
      >
        {/* Cursor-following inner spotlight */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: spotlightGradient }}
          />
        )}
        <div className="relative z-10 flex h-full flex-col justify-between">
          {children}
        </div>
      </div>

      {/* Masked 1.5px border-only overlay so the card interior stays transparent for backdrop-blur */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] p-[1.5px]"
        style={{
          background: prefersReducedMotion ? borderColor : borderGradient,
          WebkitMask:
            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />
    </motion.div>
  )
}
