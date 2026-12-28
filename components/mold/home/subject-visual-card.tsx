"use client"

interface SubjectVisualCardProps {
  subjectId: string
  subjectName: string
}

export function SubjectVisualCard({ subjectId, subjectName }: SubjectVisualCardProps) {
  return (
    <div
      className="aspect-square ink-frame-sm tex-surface-deep p-2.5 relative group rounded-sm select-none"
      title={subjectName}
    >
      <div className="w-full h-full relative overflow-hidden rounded-sm border-2 border-frame bg-foreground/5">
        <img
          alt=""
          role="presentation"
          aria-hidden="true"
          className="w-full h-full object-cover opacity-80 grayscale contrast-125 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuAhXfd0BDWa6914O52t-6kHaB-iWXeSbkhlPio2Rtnl0JuAXsT60dN-YcowvASlkY8LY-uix1yLSB1kHqi1cUoxaHZloZMJF4vieq1bHrMfVySIWJaziKL_eo6q-iCdfqQJ-KTZVAgvDOmENMEeh-45IvE95U-YvUj0j6AUiLfIXieCQkdS3VSWQv4G75KySxVy8vpJWxoIe3BMbV16qwJMa1Zts8Rb_QdZoNeXrrzWAA7A1JMxVXIZ3_6uFokFise-DQ8c6V82m6Fl"
        />
        <div className="ink-stamp absolute bottom-3 left-3 bg-foreground text-background border-frame px-2.5 py-1 text-[10px] tracking-[0.14em] tabular-nums">
          REF_ID: {subjectId.toUpperCase().substring(0, 10)}_CORTEX
        </div>
      </div>
    </div>
  )
}
