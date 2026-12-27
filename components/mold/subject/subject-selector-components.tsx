export function SectionLabel({ label, count, badge }: { label: string; count: number; badge?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="ink-stamp inline-block bg-foreground text-background px-2.5 py-1 text-[10px] leading-none rounded-sm">
        {label}
      </span>
      <span className="ink-stamp inline-block bg-card text-foreground px-2 py-1 text-[10px] leading-none rounded-sm tabular-nums">
        {count}
      </span>
      {badge && (
        <span className="ink-stamp inline-block bg-primary text-primary-foreground px-2 py-1 text-[10px] leading-none rounded-sm">
          {badge}
        </span>
      )}
    </div>
  )
}

export function StatPill({ label, value }: { label: string; value: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-[0.1em] px-2 py-0.5 rounded-sm border-2 border-border bg-surface-deep text-muted-foreground tabular-nums">
      <span>{label}:</span>
      <span className="text-foreground">{value}</span>
    </span>
  )
}

interface IconProps {
  "aria-hidden"?: boolean | "true" | "false"
}

export function ProtocolIcon(props: IconProps = {}) {
  return (
    <svg
      className="w-5 h-5 text-status-warning shrink-0"
      aria-hidden={props["aria-hidden"] ?? "true"}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 2L2 7l10 5 10-5-10-5z" />
      <path d="M2 17l10 5 10-5" />
      <path d="M2 12l10 5 10-5" />
    </svg>
  )
}

export function PlusIcon(props: IconProps = {}) {
  return (
    <svg
      className="w-5 h-5 shrink-0"
      aria-hidden={props["aria-hidden"] ?? "true"}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

export function ShareIcon(props: IconProps = {}) {
  return (
    <svg
      className="w-4 h-4 shrink-0"
      aria-hidden={props["aria-hidden"] ?? "true"}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  )
}

export function SpinnerIcon(props: IconProps = {}) {
  return (
    <svg
      className="w-3.5 h-3.5 animate-spin shrink-0"
      aria-hidden={props["aria-hidden"] ?? "true"}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      <path
        d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"
        strokeLinecap="round"
      />
    </svg>
  )
}
