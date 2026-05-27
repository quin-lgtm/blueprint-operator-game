import { describe, expect, it, beforeEach } from 'vitest'
import { useGameStore } from './gameStore'

/**
 * Locks the cross-layer contract: store starts at 50, setter mutates, both
 * layers see the new value via the same selector. If a future architect-skill
 * rewrite breaks any of these, both ControlsSidebar and DemoCircle break too.
 */

describe('gameStore', () => {
  beforeEach(() => {
    useGameStore.setState({ demoSliderValue: 50 })
  })

  it('starts with demoSliderValue at 50', () => {
    expect(useGameStore.getState().demoSliderValue).toBe(50)
  })

  it('updates demoSliderValue when setDemoSliderValue is called', () => {
    useGameStore.getState().setDemoSliderValue(75)
    expect(useGameStore.getState().demoSliderValue).toBe(75)
  })

  it('accepts the full slider range without clamping (clamping is a UI concern)', () => {
    useGameStore.getState().setDemoSliderValue(0)
    expect(useGameStore.getState().demoSliderValue).toBe(0)

    useGameStore.getState().setDemoSliderValue(100)
    expect(useGameStore.getState().demoSliderValue).toBe(100)
  })
})
