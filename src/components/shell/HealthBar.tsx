interface HealthBarProps {
  value: number
}

export function HealthBar({ value }: HealthBarProps) {
  const clamped = Math.max(0, Math.min(100, value))
  const color =
    clamped >= 70
      ? 'var(--color-green-band)'
      : clamped >= 40
        ? 'var(--color-yellow-band)'
        : 'var(--color-red-fault)'

  return (
    <div className="px-6 pb-3">
      <div className="flex items-center gap-3">
        <span className="bp-label text-dim text-[10px] tracking-wider min-w-[60px]">
          HEALTH
        </span>
        <div className="flex-1 h-3 border border-dim bg-dark-surface relative overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 transition-all duration-300"
            style={{ width: `${clamped}%`, backgroundColor: color }}
          />
        </div>
        <span
          className="bp-numeral text-[16px] min-w-[48px] text-right"
          style={{ color }}
        >
          {Math.round(clamped)}
        </span>
      </div>
    </div>
  )
}
