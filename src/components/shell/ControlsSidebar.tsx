import { useGameStore } from '../../store/gameStore'
import { HealthyRangeSlider } from './HealthyRangeSlider'

/**
 * Operator control panel. Five sliders matching the v0 prototype, each
 * wired to the controls slice of the Zustand store via setControl(key, value).
 *
 * Ranges, units, tags, and healthy-band edges come from v0-source/components/
 * game/controls-sidebar.tsx (the input-side definitions, not the output-side
 * gauge thresholds in boiler-schematic.tsx, which are for readouts). Defaults
 * come from INITIAL_STATE in v0-source/app/page.tsx, which is deliberately
 * "a little bit broken" so the first scenario has work to do.
 *
 * The Pixi canvas does not subscribe to these controls yet; that wiring lands
 * once the compute function ports across from BlueprintWater.
 */

export function ControlsSidebar() {
  const controls = useGameStore((s) => s.controls)
  const setControl = useGameStore((s) => s.setControl)

  return (
    <div className="w-[18%] min-w-[240px] max-w-[300px] border-l border-dim p-5 flex flex-col">
      <div className="mb-5">
        <span className="bp-label text-steel text-[11px] tracking-wider">
          SYSTEM CONTROLS
        </span>
      </div>

      <div className="flex-1 overflow-y-auto pr-1">
        <HealthyRangeSlider
          label="SULFITE FEED"
          tag="HIC-101"
          value={controls.sulfiteFeed}
          onChange={(v) => {
            setControl('sulfiteFeed', v)
          }}
          min={0}
          max={100}
          healthyMin={35}
          healthyMax={65}
          unit="%"
        />
        <HealthyRangeSlider
          label="BLOWDOWN RATE"
          tag="HIC-102"
          value={controls.blowdownRate}
          onChange={(v) => {
            setControl('blowdownRate', v)
          }}
          min={0}
          max={30}
          healthyMin={10}
          healthyMax={20}
          unit="%"
        />
        <HealthyRangeSlider
          label="CHEMICAL FEED"
          tag="HIC-103"
          value={controls.chemFeed}
          onChange={(v) => {
            setControl('chemFeed', v)
          }}
          min={0}
          max={100}
          healthyMin={40}
          healthyMax={60}
          unit="%"
        />
        <HealthyRangeSlider
          label="TARGET COC"
          tag="AIC-101"
          value={controls.cyclesTarget}
          onChange={(v) => {
            setControl('cyclesTarget', v)
          }}
          min={1}
          max={12}
          healthyMin={4}
          healthyMax={7}
          unit="COC"
        />
        <HealthyRangeSlider
          label="CONDENSATE RTN"
          tag="FIC-102"
          value={controls.condensateReturn}
          onChange={(v) => {
            setControl('condensateReturn', v)
          }}
          min={0}
          max={100}
          healthyMin={60}
          healthyMax={90}
          unit="%"
        />
      </div>

      <div className="border-t border-dim pt-4 mt-auto grid grid-cols-2 gap-3">
        <MiniReadout label="EFFICIENCY" value="--" />
        <MiniReadout label="FUEL COST" value="--" />
        <MiniReadout label="TRIP IN" value="--" />
        <MiniReadout label="STREAK" value="--" />
      </div>
    </div>
  )
}

interface MiniReadoutProps {
  label: string
  value: string
}

function MiniReadout({ label, value }: MiniReadoutProps) {
  return (
    <div className="border border-dim/60 p-3">
      <div className="font-mono text-dim text-[9px] tracking-wider mb-1 uppercase">
        {label}
      </div>
      <div className="font-mono text-cream text-[16px]">{value}</div>
    </div>
  )
}
