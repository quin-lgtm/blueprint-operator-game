import { useId } from 'react'

/**
 * Reusable slider with a visible healthy-range band behind the track and a
 * thumb whose color shifts based on the value's relationship to that band.
 * Extracted from v0-source/components/game/controls-sidebar.tsx.
 *
 * Tier mapping (steel / yellow / red-fault per the design language):
 *   - healthy: value is inside [healthyMin, healthyMax]
 *   - warning: value is outside the band but within a 15% buffer of the
 *     slider's total range
 *   - fault:   value is past the warning buffer
 *
 * The 15% buffer is a heuristic; once scenario-specific warning thresholds
 * land via the compute function, this can be replaced with explicit
 * warningMin / warningMax props.
 *
 * Controlled input: parent owns state via value + onChange.
 */

export interface HealthyRangeSliderProps {
  label: string
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  healthyMin: number
  healthyMax: number
  unit: string
  /** Optional P&ID-style tag (e.g., "HIC-101") rendered top-right. */
  tag?: string
}

type BandState = 'healthy' | 'warning' | 'fault'

const WARNING_BUFFER_FRACTION = 0.15

function bandState(
  value: number,
  min: number,
  max: number,
  healthyMin: number,
  healthyMax: number,
): BandState {
  if (value >= healthyMin && value <= healthyMax) return 'healthy'
  const buffer = (max - min) * WARNING_BUFFER_FRACTION
  if (value >= healthyMin - buffer && value <= healthyMax + buffer) {
    return 'warning'
  }
  return 'fault'
}

const STATE_COLOR: Record<BandState, string> = {
  healthy: 'var(--color-steel)',
  warning: 'var(--color-yellow-band)',
  fault: 'var(--color-red-fault)',
}

function formatValue(value: number, unit: string): string {
  if (unit === 'COC') return value.toFixed(0)
  return `${value}${unit}`
}

export function HealthyRangeSlider({
  label,
  value,
  onChange,
  min,
  max,
  healthyMin,
  healthyMax,
  unit,
  tag,
}: HealthyRangeSliderProps) {
  const inputId = useId()
  const state = bandState(value, min, max, healthyMin, healthyMax)
  const stateColor = STATE_COLOR[state]

  const range = max - min
  const percentage = range > 0 ? ((value - min) / range) * 100 : 0
  const healthyMinPct = range > 0 ? ((healthyMin - min) / range) * 100 : 0
  const healthyMaxPct = range > 0 ? ((healthyMax - min) / range) * 100 : 0

  return (
    <div className="pb-5">
      <div className="flex justify-between items-baseline mb-3">
        <label
          htmlFor={inputId}
          className="bp-label text-dim text-[12px] tracking-[0.1em] cursor-pointer"
        >
          {label}
        </label>
        {tag !== undefined && (
          <span className="font-mono text-dim text-[9px] tracking-wider">
            {tag}
          </span>
        )}
      </div>

      <div className="relative h-10 mb-1">
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[6px] rounded-sm border border-dim bg-dark-surface" />

        <div
          className="absolute top-1/2 -translate-y-1/2 h-[6px] rounded-sm bg-steel/25"
          style={{
            left: `${healthyMinPct}%`,
            width: `${Math.max(0, healthyMaxPct - healthyMinPct)}%`,
          }}
        />

        <div
          className="absolute top-0 h-full border-l-2 border-steel opacity-40"
          style={{ left: `${healthyMinPct}%` }}
        />
        <div
          className="absolute top-0 h-full border-l-2 border-steel opacity-40"
          style={{ left: `${healthyMaxPct}%` }}
        />

        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 h-[6px] rounded-sm transition-colors duration-150"
          style={{
            width: `${percentage}%`,
            backgroundColor: stateColor,
            opacity: 0.5,
          }}
        />

        <input
          id={inputId}
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => {
            onChange(Number(e.target.value))
          }}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          aria-label={label}
        />

        <div
          className="absolute top-1/2 -translate-y-1/2 w-[18px] h-[18px] rounded-full pointer-events-none transition-colors duration-150"
          style={{
            left: `calc(${percentage}% - 9px)`,
            backgroundColor: stateColor,
            boxShadow: '0 0 8px rgba(0,0,0,0.5), 0 0 2px rgba(255,255,255,0.2)',
          }}
        />
      </div>

      <div className="flex items-baseline">
        <span className="font-mono text-[10px] text-cream/60 flex-shrink-0 w-8">
          {min}
        </span>
        <span className="font-mono text-[10px] text-cream/60 flex-1 text-center">
          {max}
        </span>
        <span
          className="font-mono text-[16px] flex-shrink-0 text-right min-w-[48px] transition-colors duration-150"
          style={{ color: stateColor }}
        >
          {formatValue(value, unit)}
        </span>
      </div>
    </div>
  )
}
