import { memo, useRef, type ComponentPropsWithoutRef, type CSSProperties } from 'react'
import { useInViewport } from '../../lib/devicePerf'

interface RippleProps extends ComponentPropsWithoutRef<'div'> {
  mainCircleSize?: number
  mainCircleOpacity?: number
  numCircles?: number
  ringColor?: string
  fillTint?: string
}

const Ripple = memo(function Ripple({
  mainCircleSize = 260,
  mainCircleOpacity = 0.24,
  numCircles = 7,
  ringColor = '#EAB308',
  fillTint = 'rgba(250, 204, 21, 0.05)',
  className = '',
  ...props
}: RippleProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const inView = useInViewport(hostRef, '100px')

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 select-none ${className}`}
      {...props}
    >
      {Array.from({ length: numCircles }, (_, i) => {
        const size = mainCircleSize + i * 115
        const opacity = Math.max(0.04, mainCircleOpacity - i * 0.028)
        const animationDelay = `${i * 0.14}s`

        return (
          <div
            key={i}
            className={`${inView ? 'animate-ripple ' : ''}absolute rounded-full border border-solid`}
            style={
              {
                width: `${size}px`,
                height: `${size}px`,
                opacity,
                animationDelay,
                borderWidth: '1px',
                borderColor: ringColor,
                backgroundColor: fillTint,
                top: '56%',
                left: '50%',
                transform: 'translate(-50%, -50%) scale(1)',
              } as CSSProperties
            }
          />
        )
      })}
    </div>
  )
})

Ripple.displayName = 'Ripple'

export default Ripple
