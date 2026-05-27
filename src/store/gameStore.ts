import { create } from 'zustand'

/**
 * Phase 1 scaffold store.
 *
 * The store is the only bridge between React shell (Layer 1) and Pixi canvas
 * (Layer 2) per PLANNING.md §8. For Phase 1 this is intentionally tiny: one
 * value the slider writes and the canvas reads. The structure is isolated
 * behind a clean boundary so the game-layer-architect skill (Phase 2) can
 * swap in real module state (slider values, readings, scenario state, failure
 * modes) without changing the cross-layer contract.
 *
 * XState note: the hook signature here is Zustand-shaped. Swapping to XState v5
 * is NOT a drop-in; it requires a thin interpreter wrapper (useSelector against
 * an actor) and a different mental model for setters (events, not direct sets).
 * The Zustand vs XState decision should be locked by game-layer-architect
 * BEFORE real scenario state lands here, not after.
 */

interface GameState {
  demoSliderValue: number
  setDemoSliderValue: (value: number) => void
}

export const useGameStore = create<GameState>((set) => ({
  demoSliderValue: 50,
  setDemoSliderValue: (value) => {
    set({ demoSliderValue: value })
  },
}))
