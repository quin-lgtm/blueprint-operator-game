import { useCallback } from 'react'
import type { Graphics } from 'pixi.js'
import { useGameStore } from '../../store/gameStore'

interface DemoCircleProps {
  width: number
  height: number
}

/**
 * Phase 1 demo element. Reads demoSliderValue from the Zustand store and
 * renders a copper circle whose x position tracks the slider. This is the
 * minimum proof of the cross-layer contract:
 *
 *   1. React shell slider writes to the store
 *   2. Pixi canvas subscribes to the store (via the standard zustand hook)
 *   3. The circle re-draws when the value changes
 *
 * No React DOM is involved in the rendering. No Pixi code touches the slider.
 */

export function DemoCircle({ width, height }: DemoCircleProps) {
  const demoSliderValue = useGameStore((s) => s.demoSliderValue)

  const draw = useCallback(
    (g: Graphics) => {
      g.clear()
      const padding = 64
      const usable = Math.max(0, width - padding * 2)
      const x = (demoSliderValue / 100) * usable + padding
      const y = height / 2

      g.circle(x, y, 32)
      g.fill({ color: 0xc87533 })
      g.stroke({ color: 0xf5f1e8, width: 2 })

      g.moveTo(padding, y)
      g.lineTo(width - padding, y)
      g.stroke({ color: 0x4a7ba8, width: 1, alpha: 0.4 })
    },
    [demoSliderValue, width, height],
  )

  return <pixiGraphics draw={draw} />
}
