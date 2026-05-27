import { create } from 'zustand'

/**
 * Game state store. The only bridge between React shell (Layer 1) and Pixi
 * canvas (Layer 2) per PLANNING.md §8.
 *
 * Slices:
 *   - demoSliderValue: Phase 1 demo value the DemoCircle still subscribes to.
 *     No DOM slider writes to it anymore (the demo slider was replaced by the
 *     five real boiler controls), so the circle currently sits at the default.
 *     Stays until DemoCircle is replaced by the real BoilerSchematic.
 *   - controls: the boiler module's five operator-facing inputs. Defaults
 *     come from v0-source/app/page.tsx INITIAL_STATE, which is deliberately
 *     "a little bit broken" so the first scenario has work to do. Pixi
 *     canvas does not subscribe to these yet; that wiring lands once the
 *     compute function ports across from BlueprintWater.
 *
 * Setter contract: setControl is generic over the controls key so callers
 * stay type-safe without per-key boilerplate.
 *
 * XState note: the hook signature here is Zustand-shaped. Swapping to XState v5
 * is NOT a drop-in; it requires a thin interpreter wrapper (useSelector against
 * an actor) and a different mental model for setters (events, not direct sets).
 * The Zustand vs XState decision should be locked by game-layer-architect
 * BEFORE real scenario state lands here, not after.
 */

export interface BoilerControls {
  sulfiteFeed: number
  blowdownRate: number
  chemFeed: number
  cyclesTarget: number
  condensateReturn: number
}

interface GameState {
  demoSliderValue: number
  setDemoSliderValue: (value: number) => void

  controls: BoilerControls
  setControl: <K extends keyof BoilerControls>(key: K, value: number) => void
}

export const useGameStore = create<GameState>((set) => ({
  demoSliderValue: 50,
  setDemoSliderValue: (value) => {
    set({ demoSliderValue: value })
  },

  controls: {
    sulfiteFeed: 25,
    blowdownRate: 8,
    chemFeed: 35,
    cyclesTarget: 8,
    condensateReturn: 70,
  },
  setControl: (key, value) => {
    set((state) => ({
      controls: { ...state.controls, [key]: value },
    }))
  },
}))
