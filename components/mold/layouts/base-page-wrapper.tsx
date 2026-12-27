import React from 'react'
import { cn } from '@/lib/utils'

interface BasePageWrapperProps {
  children: React.ReactNode
  topNav?: React.ReactNode
  mobileNav?: React.ReactNode
  footer?: React.ReactNode
  surfaceClassName?: string
  /** @deprecated Use `surfaceClassName` instead. Kept for backwards compatibility. */
  scanlinesClassName?: string
}

export function BasePageWrapper({
  children,
  topNav,
  mobileNav,
  footer,
  surfaceClassName,
}: BasePageWrapperProps) {
  return (
    <div
      className={cn(
        'tex-surface relative flex min-h-screen flex-col font-sans text-foreground animate-fade-in',
        surfaceClassName
      )}
    >
      {topNav}
      {children}
      {mobileNav}
      {footer}
    </div>
  )
}
