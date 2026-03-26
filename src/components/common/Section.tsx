import { ReactNode } from 'react'

interface SectionProps {
  children: ReactNode
  className?: string
  id?: string
  containerClassName?: string
}

/**
 * Reusable section component with consistent spacing and layout
 */
export function Section({
  children,
  className = '',
  id,
  containerClassName = '',
}: SectionProps) {
  return (
    <section
      id={id}
      className={`section-spacing ${className}`}
      style={{ contain: 'layout style paint' }}
    >
      <div className={`container-max ${containerClassName}`}>{children}</div>
    </section>
  )
}

/**
 * Hero section variant - full viewport height
 */
export function HeroSection({
  children,
  className = '',
  id,
}: {
  children: ReactNode
  className?: string
  id?: string
}) {
  return (
    <section
      id={id}
      className={`relative w-full h-screen flex items-center justify-center ${className}`}
      style={{ contain: 'layout style paint' }}
    >
      {children}
    </section>
  )
}
