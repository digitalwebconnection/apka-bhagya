import type { ComponentPropsWithoutRef, ReactNode } from 'react'

interface SectionProps extends ComponentPropsWithoutRef<'section'> {
  surface?: 'base' | 'alt'
  children: ReactNode
}

export default function Section({
  surface = 'base',
  className = '',
  children,
  ...rest
}: SectionProps) {
  const bgClass =
    surface === 'alt' ? 'bg-[var(--tone-surface)]' : 'bg-[var(--tone-bg)]'

  return (
    <section
      className={`${bgClass} text-(--tone-body) transition-colors duration-200 ${className}`.trim()}
      {...rest}
    >
      {children}
    </section>
  )
}
