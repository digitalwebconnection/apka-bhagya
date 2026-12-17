import { Children, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react'

export interface OrbitingCirclesProps extends HTMLAttributes<HTMLDivElement> {
  className?: string
  children?: ReactNode
  reverse?: boolean
  duration?: number
  radius?: number
  path?: boolean
  iconSize?: number
  speed?: number
  pathColor?: string
}

export default function OrbitingCircles({
  className = '',
  children,
  reverse = false,
  duration = 20,
  radius = 150,
  path = true,
  iconSize = 36,
  speed = 1,
  pathColor = 'rgba(250, 204, 21, 0.25)',
  ...props
}: OrbitingCirclesProps) {
  const calculatedDuration = duration / speed
  const count = Children.count(children)

  return (
    <>
      {path && (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          version="1.1"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full"
        >
          <circle
            stroke={pathColor}
            strokeWidth="1"
            strokeDasharray="4 5"
            cx="50%"
            cy="50%"
            r={radius}
            fill="none"
          />
        </svg>
      )}
      {Children.map(children, (child, index) => {
        const angle = (360 / count) * index
        return (
          <div
            style={
              {
                '--duration': calculatedDuration,
                '--radius': radius,
                '--angle': angle,
                '--icon-size': `${iconSize}px`,
              } as CSSProperties
            }
            className={`animate-orbit absolute flex size-(--icon-size) transform-gpu items-center justify-center rounded-full ${
              reverse ? '[animation-direction:reverse]' : ''
            } ${className}`}
            {...props}
          >
            {child}
          </div>
        )
      })}
    </>
  )
}
