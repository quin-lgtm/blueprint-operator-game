import { useGameStore } from '../../store/gameStore'

/**
 * Phase 1 scaffold. One slider that writes to the Zustand store.
 *
 * The full five-slider port from v0-source (sulfite, blowdown, chem, cycles,
 * condensate) lands in Phase 2 after game-layer-architect formalizes the
 * store shape. For Phase 1 the goal is to prove the cross-layer wiring:
 * DOM slider here writes to the store, Pixi canvas reads from the store
 * and re-renders.
 */

export function ControlsSidebar() {
  const demoSliderValue = useGameStore((s) => s.demoSliderValue)
  const setDemoSliderValue = useGameStore((s) => s.setDemoSliderValue)

  return (
    <div className="w-[18%] min-w-[240px] max-w-[300px] border-l border-dim p-5 flex flex-col">
      <div className="mb-5">
        <span className="bp-label text-steel text-[11px] tracking-wider">
          SYSTEM CONTROLS
        </span>
      </div>

      <div className="flex-1 space-y-6">
        <div className="space-y-3">
          <div className="flex justify-between items-baseline">
            <span className="bp-label text-dim text-[11px] tracking-[0.1em]">
              DEMO SLIDER
            </span>
            <span className="font-mono text-dim text-[9px] tracking-wider">
              HIC-DEMO
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={100}
            value={demoSliderValue}
            onChange={(e) => {
              setDemoSliderValue(Number(e.target.value))
            }}
            className="bp-slider"
            aria-label="Demo slider, drives Pixi canvas circle position"
          />

          <div className="flex items-baseline">
            <span className="font-mono text-[10px] text-cream/60 w-8">0</span>
            <span className="font-mono text-[10px] text-cream/60 flex-1 text-center">
              100
            </span>
            <span className="font-mono text-[16px] text-copper text-right min-w-[48px]">
              {demoSliderValue}%
            </span>
          </div>
        </div>

        <div className="border border-dim/50 p-3 bg-dark-surface">
          <p className="font-mono text-dim text-[10px] leading-[1.6]">
            Phase 1 demo. Moving the slider updates the Zustand store. The Pixi
            canvas subscribes to the store and re-renders the circle. React DOM
            never touches the canvas.
          </p>
        </div>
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
