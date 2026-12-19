import { useRef, type CSSProperties } from 'react'
import { motion, useReducedMotion, type Transition } from 'framer-motion'
import { useInViewport } from '../../lib/devicePerf'

interface BorderBeamProps {
  size?: number
  duration?: number
  delay?: number
  colorFrom?: string
  colorTo?: string
  transition?: Transition
  className?: string
  style?: CSSProperties
  reverse?: boolean
  initialOffset?: number
  borderWidth?: number
}

export default function BorderBeam({
  className = '',
  size = 90,
  delay = 0,
  duration = 7,
  colorFrom = '#FACC15',
  colorTo = '#FDE047',
  transition,
  style,
  reverse = false,
  initialOffset = 0,
  borderWidth = 1.5,
}: BorderBeamProps) {
  const prefersReducedMotion = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInViewport(ref, '100px')

  if (prefersReducedMotion) return null

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit] border-(length:--border-beam-width) border-transparent [mask-clip:padding-box,border-box] [mask-composite:intersect] [mask-image:linear-gradient(transparent,transparent),linear-gradient(#000,#000)]"
      style={{ '--border-beam-width': `${borderWidth}px` } as CSSProperties}
    >
      {inView && (
        <motion.div
          className={`absolute aspect-square bg-gradient-to-l from-(--color-from) via-(--color-to) to-transparent ${className}`}
          style={
            {
              width: size,
              offsetPath: `rect(0 auto auto 0 round ${size}px)`,
              '--color-from': colorFrom,
              '--color-to': colorTo,
              ...style,
            } as CSSProperties
          }
          initial={{ offsetDistance: `${initialOffset}%` }}
          animate={{
            offsetDistance: reverse
              ? [`${100 - initialOffset}%`, `${-initialOffset}%`]
              : [`${initialOffset}%`, `${100 + initialOffset}%`],
          }}
          transition={{
            repeat: Infinity,
            ease: 'linear',
            duration,
            delay: -delay,
            ...transition,
          }}
        />
      )}
    </div>
  )
}
