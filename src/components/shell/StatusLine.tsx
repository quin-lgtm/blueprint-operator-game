type BoilerState = 'normal' | 'warning' | 'critical'
type ChemistryState = 'normal' | 'watch' | 'alarm'
type TripRisk = 'low' | 'moderate' | 'high'

interface StatusLineProps {
  boilerState: BoilerState
  chemistryState: ChemistryState
  tripRisk: TripRisk
  shiftMinutesRemaining: number
}

const STATE_COLORS = {
  normal: 'var(--color-green-band)',
  warning: 'var(--color-yellow-band)',
  watch: 'var(--color-yellow-band)',
  critical: 'var(--color-red-fault)',
  alarm: 'var(--color-red-fault)',
  low: 'var(--color-green-band)',
  moderate: 'var(--color-yellow-band)',
  high: 'var(--color-red-fault)',
} as const

const STATE_LABELS = {
  normal: 'NORMAL',
  warning: 'WARNING',
  watch: 'WATCH',
  critical: 'CRITICAL',
  alarm: 'ALARM',
  low: 'LOW',
  moderate: 'MODERATE',
  high: 'HIGH',
} as const

export function StatusLine({
  boilerState,
  chemistryState,
  tripRisk,
  shiftMinutesRemaining,
}: StatusLineProps) {
  return (
    <div className="px-6 py-2 border-t border-dim/50 flex items-center justify-between gap-6">
      <div className="flex items-center gap-6">
        <StatusCell
          label="BOILER"
          value={STATE_LABELS[boilerState]}
          color={STATE_COLORS[boilerState]}
        />
        <div className="w-px h-8 bg-dim/40" />
        <StatusCell
          label="CHEMISTRY"
          value={STATE_LABELS[chemistryState]}
          color={STATE_COLORS[chemistryState]}
        />
        <div className="w-px h-8 bg-dim/40" />
        <StatusCell
          label="TRIP RISK"
          value={STATE_LABELS[tripRisk]}
          color={STATE_COLORS[tripRisk]}
        />
      </div>

      <div className="flex flex-col items-end">
        <span className="bp-label text-dim text-[10px] tracking-wider">
          SHIFT TIME
        </span>
        <span className="bp-label text-cream text-[13px] tracking-wide">
          {shiftMinutesRemaining} min remaining
        </span>
      </div>
    </div>
  )
}

interface StatusCellProps {
  label: string
  value: string
  color: string
}

function StatusCell({ label, value, color }: StatusCellProps) {
  return (
    <div className="flex flex-col items-center">
      <span className="bp-label text-dim text-[10px] tracking-wider">
        {label}
      </span>
      <span
        className="bp-label text-[13px] tracking-wide font-medium"
        style={{ color }}
      >
        {value}
      </span>
    </div>
  )
}
