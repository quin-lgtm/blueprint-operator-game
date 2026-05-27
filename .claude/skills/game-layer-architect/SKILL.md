---
name: game-layer-architect
description: Formalize the math/game boundary for Blueprint Operator Game modules. Activate when designing a new module's compute function, state library wiring, slider event flow, gauge subscription pattern, or failure mode expression. Activate when the user says "design the boiler engine," "wire the cooling tower module," "lock the math/game boundary," "how should sliders emit events," "where does game state live," or any planning conversation about how the calculator math interfaces with game state, scenarios, or scoring. Apply to every module in Blueprint Operator Game: boiler (Chapter 13), cooling tower (Chapter 12), softener (Chapter 8), and any future module. Do not use for visual layout, design language, or content authorship; those are different concerns.
---

# game-layer-architect

The math/game boundary is the single most important architectural decision in this project. Get it right and modules ship cleanly through Connor's formula review, the Pixi rendering layer, and the scenario authoring pipeline. Get it wrong and game logic leaks into the calculator port, calculator math gets polluted by scoring state, scenarios become unscriptable, and the cross-project contract with BlueprintWater breaks the first time a slider range changes.

This skill is the canonical reference for that boundary. Every decision below is locked. Open questions that genuinely need Quin's input are surfaced at the bottom.

## The Math/Game Boundary

**Calculator math lives in BlueprintWater.** Pure functions. No game state. No scoring. No scenarios. No failure mode logic. Just: `compute(inputs) → readings`. Connor signs off every formula before it ships on either side.

**Game state lives here.** Scenarios, scoring, failure modes, win conditions, level progression, education content, all UI state. The game subscribes to derived state from the calculator math; it never mutates calculator internals.

The boundary is a unidirectional contract:

```
sliders (game) + facility inputs (scenario) + tick (game)
    → compute(inputs)   [pure, ported from BlueprintWater]
    → readings
    → predicates (game) + UI (game)
```

Anything ambiguous defaults to the game side. The math side is harder to roll back. Reversibility wins.

## The Five Patterns

Each pattern answers one of the five foundational questions for a module. Together they lock the boundary.

### Pattern 1: Pure compute function (where the math lives)

Every module has exactly one compute function with this signature:

```typescript
export function computeBoiler(inputs: BoilerInputs): BoilerReadings {
  // pure math, no side effects, no game state, no scenario awareness
}
```

`BoilerInputs` is the union of slider values plus facility constants (feedwater chemistry, boiler design parameters, ambient conditions) plus a `dtHours` time delta plus current temporal accumulators (sulfite residual, scale, fouling, anything that integrates over time). `BoilerReadings` is the derived snapshot: instantaneous readings (pressure, pH, conductivity, COC, sulfite residual, DO inlet/outlet, FW temp, efficiency) plus the new accumulator values to write back.

The function lives in `src/engine/boiler/compute.ts`. It imports constants from `src/engine/boiler/constants.ts` and helpers from `src/engine/boiler/formulas.ts`. It imports nothing from `src/store/`, nothing from `src/components/`, nothing from `src/content/`. If it tries to, the boundary has been broken.

The math is canonical with the BlueprintWater boiler calculator. If a formula changes on the BlueprintWater side, this port changes to match in the same coordination pass. The port is owned here in TypeScript; the math is owned in BlueprintWater. Connor reviews both.

### Pattern 2: Engine constants and the Connor signoff protocol

Every module has a constants file pinning the chemistry numbers from the relevant chapter. Boiler example (Chapter 13):

```typescript
// src/engine/boiler/constants.ts

/** Latent heat of vaporization, Btu/lb. Chapter 13, steam tables. */
export const H_FG = 970;

/** Sulfite stoichiometric ratio, ppm Na2SO3 per ppm O2. Theoretical. */
export const SULFITE_RATIO_THEORETICAL = 7.88;

/** Sulfite field rule, ppm Na2SO3 per ppm O2. Connor's field practice. */
export const SULFITE_RATIO_FIELD = 10;

/** Sulfite residual healthy band, ppm. Chapter 13, Engineering Notes. */
export const SULFITE_RESIDUAL_MIN = 20;
export const SULFITE_RESIDUAL_MAX = 60;

/** DA outlet targets. ASME Consensus 2022. */
export const DA_OUTLET_TEMP_TARGET_F = 206;
export const DA_OUTLET_DO_TARGET_PPM = 0.010;

/** Hardness non-detect threshold, ppm. Chapter 13. */
export const HARDNESS_NON_DETECT_PPM = 0.5;
```

Every constant has a docstring naming its source. No magic numbers in `compute.ts`. Reviewers grep `constants.ts` against the chapter to validate.

**Connor signoff.** A module ships when its compute function and constants pass Connor's review. Signoff is tracked in `src/engine/signoffs.json`:

```json
{
  "boiler": {
    "compute_signed_off": false,
    "constants_signed_off": false,
    "signoff_date": null,
    "reviewer": "Connor",
    "notes": "Waiting on BlueprintWater Chapter 13 calculator lock"
  }
}
```

The boiler-scenario-author skill refuses to generate scenarios for a module whose `compute_signed_off` is false. Scenarios reference predicates that read engine output; if the engine output isn't trustworthy, the scenarios aren't either. This is the gate.

### Pattern 3: State lives in a per-module Zustand store

**Decision: Zustand, one store per module, with a thin `app` store on top for cross-module concerns. XState appears only inside a scenario's failure cascade machine, when that scenario opts into one. Zustand stays the substrate.**

Why this answer holds for the boiler (shipping first), cooling tower, softener, and the 30-plus system long tail:

- The slider-to-reading flow is reactive data flow, not lifecycle state. Sliders change; readings recompute; UI re-renders. That's what Zustand is for, and the runtime cost is roughly nothing (one observable per store, hooks on top).
- Per-module stores keep concerns separable. The boiler store knows nothing about the cooling tower. When a future module ships, it gets its own store file and never collides with existing ones. The `app` store holds navigation, save state, settings, and which module is active.
- The cooling tower audit's load (six compounds, twelve readouts, advisory chain, ramp-up lag, pulse decay, ninety-day timeline) sits inside one module store comfortably. Slices: `sliders`, `readings`, `accumulators` (scale, biofilm, corrosion, ring buffer for windowed predicates), `pulses` (active slug compound effects with decay timestamps), `scenario` (loaded scenario plus runtime status), `score`, `time` (current scenario-hour, speed multiplier, paused). None of this needs a statechart.
- Scenario lifecycle (`loading → ready → running → paused → won → failed`) is small enough to live as a string union inside the store. Five states, no parallel regions, no nested machines. XState would be overkill.
- The cascade case (Level 10 Perfect Storm: six dependent failure modes triggering in sequence) IS statechart-shaped, but it's scenario-local, not module-global. So the machine is instantiated by the scenario loader and stored inside `scenario.cascade`. Pattern 4 has the details.

Store layout per module:

```typescript
// src/store/boilerStore.ts
interface BoilerState {
  sliders: Record<BoilerSliderId, number>;
  readings: BoilerReadings | null;
  accumulators: BoilerAccumulators;
  history: ReadingsRingBuffer;      // last N readings, windowed predicates read from here
  scenario: LoadedScenario | null;  // includes cascade machine if scenario defines one
  score: ScoreState;
  time: { scenarioHours: number; speed: 1 | 4 | 16; paused: boolean };

  // actions
  setSlider: (id: BoilerSliderId, value: number) => void;
  loadScenario: (s: Scenario) => void;
  resetScenario: () => void;
  tick: (dtHours: number) => void;  // advances time, runs compute, evaluates predicates
}
```

The `app` store holds only what's truly cross-module:

```typescript
// src/store/appStore.ts
interface AppState {
  activeModule: ModuleId | null;
  saves: Record<string, SaveSlot>;  // Dexie-backed once scenarios scale
  settings: { soundOn: boolean; reducedMotion: boolean };
  navigate: (m: ModuleId) => void;
}
```

Both stores are accessed via Zustand's `useStore` hook. React shell components subscribe in the obvious way. Pixi components subscribe via `@pixi/react` inside the same canvas tree, using selectors to limit re-renders. The store is the only bridge between React and Pixi, per PLANNING.md §8.

**When to escalate to XState for the whole module:** never, by default. If a future module surfaces a case where the entire module is a state machine (not just a failure cascade for one scenario), revisit. The architecture allows escalation; it does not require it.

### Pattern 4: Failure modes are predicates, cascades are scenario-scoped XState

A failure mode is a pure function from readings to boolean. The predicate library for a module lives at `src/engine/[module]/predicates.ts`:

```typescript
// src/engine/boiler/predicates.ts
import type { BoilerReadings, ReadingsRingBuffer } from './types';

export const isHighConductivityTrip = (r: BoilerReadings) =>
  r.conductivity_us_cm > 4000;

export const isLowPressureLoss = (r: BoilerReadings) =>
  r.pressure_psig < 100;

export const isSulfiteUnderfeed = (r: BoilerReadings) =>
  r.sulfite_residual_ppm < 20;

export const isHardnessBreakthrough = (r: BoilerReadings) =>
  r.feedwater_hardness_ppm > 0.5;
```

Predicates are pure, composable, and addressable by name. Scenarios reference them by name (string), never by function reference, so scenarios stay JSON-serializable and Claude-authorable.

**Three predicate evaluation modes** cover every level in the boiler ROADMAP:

1. **Instant.** Predicate evaluated against current readings each tick. Trips immediately when true.
2. **Sustained.** Predicate must be true for N consecutive seconds before tripping. Brief excursions don't fail the level. Used when chemistry envelope is forgiving.
3. **Windowed.** Predicate evaluated against a ring buffer of recent readings, looking for trends. Used for slow-drift scenarios.

A `FailCondition` declares the mode:

```typescript
type FailCondition =
  | { predicate: PredicateId; mode: 'instant' }
  | { predicate: PredicateId; mode: 'sustained'; duration_seconds: number }
  | { predicate: PredicateId; mode: 'windowed'; window_seconds: number };
```

The engine evaluates fail conditions inside the `tick` action of the module store after each compute call.

**How the four required boiler levels slot in:**

- Level 1 (single hardness breakthrough threshold): one instant predicate `isHardnessBreakthrough` against feedwater hardness. Trivial.
- Level 7 (sensor lying, controller and lab disagree): this isn't a new failure mode. It's a scenario-level modifier on what the player sees. Express as `sensor_modifiers: [{ readout: 'conductivity_us_cm', bias: -300, description: 'Conductivity probe reading low by ~300 µS/cm; lab grab will confirm' }]`. The compute function returns the true reading; the UI layer applies the bias when displaying. The actual fail predicate (`isHighConductivityTrip`) still fires on the true reading. The player loses if they trust the lying sensor and let conductivity climb.
- Level 9 (six-week trend recognition): windowed predicate. `isPhosphateTrendingDown` reads from the ring buffer and checks slope over the last fourteen scenario-days. The ring buffer is sized per scenario, defaulting to whatever window the scenario's predicates declare.
- Level 10 (Perfect Storm cascade): predicates plus a scenario-scoped XState machine. See below.

**Cascades use scenario-scoped XState.** When a scenario declares `failure_cascade` in its JSON, the scenario loader instantiates an XState v5 machine from the declaration and stores it at `scenario.cascade` in the module store. Each predicate evaluation during the tick can fire events into the machine; transitions are guarded by predicate IDs. The machine's terminal states (one or more, declared in the scenario) count as scenario failure.

```typescript
// Scenario-declared cascade, rehydrated into an XState machine at load time
interface FailureCascadeDefinition {
  initial: string;
  terminal: string[];
  states: Record<string, {
    on?: Record<string, { target: string; guard?: PredicateId }>;
  }>;
}
```

The Perfect Storm cascade has six states (`stable → phosphate_depleted → carbonic_eroding → do_breakthrough → trip_pending → catastrophic_failure`). Each transition's guard names a predicate from the boiler library. The machine is constructed once per scenario load and torn down on reset. XState's small footprint and tree-shakeable v5 build make this cheap.

**Why predicates plus XState, instead of XState everywhere:** for the nine boiler levels that aren't cascades, predicates are smaller, easier for Claude to author (boiler-scenario-author writes them as strings), easier for Connor to read (they look like the chemistry rules in the chapter), and easier to unit test. XState earns its place when cascade ordering matters; it doesn't earn it for a single threshold.

**Failure modes never live inside the compute function.** Compute returns readings. Predicates read readings and return booleans. The store's tick action runs compute, then evaluates fail conditions, then updates UI state. The compute function never knows that a reading might trip a level.

### Pattern 5: Scenarios are versioned data with optional scripted timeline

**Scenarios are JSON.** They contain initial state, objective, fail conditions, narrative beats, scoring rubric, chapter callout, and (optionally) a scripted timeline plus a failure cascade definition. They contain no JavaScript functions. They reference predicates and effects by name.

**Initial state is required.** Timeline is optional. Most scenarios are initial-state-only; the player navigates the chemistry from the starting conditions to the objective. Some scenarios (cooling tower's Hard Water Shift, boiler's Treatment Program Drift, boiler's Perfect Storm) need scripted events that fire at specific times or conditions.

```typescript
type TimelineEventTrigger =
  | { type: 'scenario_day'; day: number }
  | { type: 'scenario_hour'; hour: number }
  | { type: 'predicate'; predicate: PredicateId };

type TimelineEventEffect =
  | { type: 'set_facility_input'; key: string; value: number | string }
  | { type: 'set_flag'; flag: string; value: boolean | number | string }
  | { type: 'fire_cascade_event'; event: string }
  | { type: 'narrative_only' };

interface TimelineEvent {
  trigger: TimelineEventTrigger;
  effect: TimelineEventEffect;
  message?: string;
  voice?: 'game' | 'connor';
  fired?: boolean;  // set true at runtime; read-only in source JSON
}
```

**Scenarios are read-only at runtime.** The module store holds a copy of the scenario's static fields plus a separate `runtime` slice for things that change: which timeline events have fired, current score, cascade machine state, ring buffer of recent readings. Reset re-instantiates from the source JSON, which means resets are deterministic and idempotent.

**Schema is versioned.** Every scenario carries `schema_version: '1.0'`. The engine refuses to load scenarios with unknown schema versions. Migrations from `1.0` to `1.1` (etc.) live in `src/engine/scenario-migrations/` and run at load time. This keeps old scenarios playable as the schema evolves without forcing edits to every JSON file.

## The Scenario Schema (TypeScript)

The canonical type. This is what `boiler-scenario-author` generates, what `scenario-fixture-builder` tests against, and what the engine loader validates.

```typescript
// src/engine/scenario/types.ts

export type SchemaVersion = '1.0';
export type ModuleId = 'boiler' | 'cooling_tower' | 'softener' | string;
export type Comparator = '<' | '<=' | '>' | '>=' | '==' | 'between';
export type Voice = 'game' | 'connor';

export interface FacilityContext {
  type: string;
  service_call_window: string;
  description: string;
}

export interface InitialState {
  slider_values: Record<string, number>;
  facility_inputs: Record<string, number | string>;
  narrative_setup: string;
}

export interface ScenarioObjective {
  metric: string;
  comparator: Comparator;
  threshold?: number;
  range?: [number, number];
  sustained_duration_seconds?: number;
  description: string;
}

export type FailConditionMode = 'instant' | 'sustained' | 'windowed';

export interface FailCondition {
  predicate: string;
  mode: FailConditionMode;
  duration_seconds?: number;
  window_seconds?: number;
}

export interface SensorModifier {
  readout: string;
  bias?: number;
  noise?: number;
  description: string;
}

export interface FailureCascadeDefinition {
  type: 'xstate';
  initial: string;
  terminal: string[];
  states: Record<string, {
    on?: Record<string, { target: string; guard?: string }>;
  }>;
}

export type TimelineEventTrigger =
  | { type: 'scenario_day'; day: number }
  | { type: 'scenario_hour'; hour: number }
  | { type: 'predicate'; predicate: string };

export type TimelineEventEffect =
  | { type: 'set_facility_input'; key: string; value: number | string }
  | { type: 'set_flag'; flag: string; value: boolean | number | string }
  | { type: 'fire_cascade_event'; event: string }
  | { type: 'narrative_only' };

export interface TimelineEvent {
  trigger: TimelineEventTrigger;
  effect: TimelineEventEffect;
  message?: string;
  voice?: Voice;
}

export type NarrativeBeatTrigger =
  | 'level_start'
  | 'first_slider_interaction'
  | 'objective_primary_met'
  | 'objective_secondary_met'
  | 'time_warning'
  | 'near_objective'
  | { type: 'fail'; predicate: string }
  | { type: 'cascade_state'; state: string };

export interface NarrativeBeat {
  trigger: NarrativeBeatTrigger;
  voice: Voice;
  text: string;
}

export interface ScoringRubric {
  primary_metric: string;
  secondary_metric?: string;
  no_action_baseline: {
    water_loss_gallons_per_year?: number;
    money_loss_dollars_per_year?: number;
    source: string;
    [key: string]: number | string | undefined;
  };
  grade_tiers: Record<'S' | 'A' | 'B' | 'C' | 'F', string>;
}

export interface ChapterCallout {
  section_title: string;
  chapter: string;
  verbatim_excerpt: string;
  post_level_deep_read_id: string;
}

export interface Scenario {
  schema_version: SchemaVersion;
  version: string;
  id: string;
  module: ModuleId;
  chapter: string;
  level_slot: number;
  title: string;
  year: number;
  month: string;
  facility: FacilityContext;
  initial_state: InitialState;
  objective: {
    primary: ScenarioObjective;
    secondary?: ScenarioObjective;
  };
  fail_conditions: FailCondition[];
  player_controls: string[];
  locked_controls: string[];
  scoring: ScoringRubric;
  narrative_beats: NarrativeBeat[];
  chapter_callout: ChapterCallout;
  service_report_options: string[];

  /** Optional scripted events fired at specific times or on predicate triggers. */
  timeline_events?: TimelineEvent[];

  /** Optional cascade machine. Required only for cascade-shaped failures. */
  failure_cascade?: FailureCascadeDefinition;

  /** Optional read modifiers (Level 7 lying sensor case). */
  sensor_modifiers?: SensorModifier[];

  /** Optional scenario-specific flags (bleach_resistance, target_cost, hidden chemistry). */
  scenario_flags?: Record<string, number | string | boolean>;
}
```

The cooling tower audit's six scenarios all express in this schema. The boiler ROADMAP's ten levels all express in this schema. If a future level needs a field that isn't here, the schema is wrong; bump the version, add the field, write a migration.

## Reactive Flow (Slider to Pixi)

The path from a user moving a slider to a Pixi gauge redrawing:

```
1. User drags slider in ControlsSidebar (React DOM)
2. onChange handler calls boilerStore.setSlider(id, value)
3. setSlider updates state.sliders, then synchronously calls compute(buildInputs(state))
4. setSlider writes the new readings to state.readings
5. setSlider evaluates fail conditions; if any trip, updates scenario.runtime.failed
6. Zustand notifies all subscribers:
     - React shell components re-render (HealthBar, StatusLine, readout cards)
     - Pixi components inside <GameCanvas> re-render (gauges, pipe colors, alarm overlays)
7. GSAP hooks into the reading change to tween gauge needles instead of snapping
```

The tick loop runs in parallel for temporal advancement:

```
1. setInterval (or rAF-driven) fires every 250ms at 1x speed
2. tick(dtHours) computes how much scenario time elapsed (depends on speed multiplier)
3. tick advances accumulators (scale, biofilm, corrosion, ring buffer)
4. tick calls compute with fresh accumulators
5. tick evaluates timeline_events whose triggers match
6. tick evaluates fail conditions including windowed predicates
7. Store notifies subscribers; UI updates as above
```

Slider changes and ticks both flow through the store. The store calls compute. The UI never calls compute. The UI never reads slider state to predict a reading; it always reads `state.readings`.

## Module Boundary Checklist

When designing a new module, walk through this in order. Each question has one right answer or the module isn't ready.

1. **Is the BlueprintWater calculator for this module shipped and Connor-signed-off?** If no, stop. Engine porting waits.
2. **What are the slider IDs and ranges?** Pull from the BlueprintWater calculator. Document each in a module-scoped `types.ts`.
3. **What are the reading IDs and units?** Pull from the calculator's output shape. Document each. Note units explicitly (ppm, µS/cm, °F).
4. **What are the engine constants?** Extract from the relevant chapter's Engineering Notes. Each gets a `@source` docstring.
5. **What's the compute function signature?** `compute(inputs) → readings`. Pure. No imports from `src/store/`, `src/components/`, or `src/content/`.
6. **What are the temporal accumulators?** Anything that integrates over time (scale, fouling, corrosion, residual decay). These are inputs to compute and outputs of compute.
7. **What are the predicates?** One file per module. Each predicate is pure: `(r: ModuleReadings) → boolean`. Named clearly. Documented with the chapter rule it enforces.
8. **What scenarios does the module support?** Sketch level slots 1 through 10 from ROADMAP. Each maps to a chapter section. Each has objective + fail conditions + (optional) timeline + (optional) cascade.
9. **What's the player's agency boundary?** Which sliders are `player_controls`? Which are `locked_controls`? The player is the water treatment rep, not the plant operator. Equipment-side controls (burner firing, FW pump speed, bottom blowdown) stay locked.
10. **Does any scenario need a cascade?** If yes, sketch the cascade states and transitions before writing the scenario JSON. The cascade definition is part of scenario authoring, not engine work.

## Anti-Patterns

**Anti-pattern 1: Game logic in compute.** A compute function should never know that a slider value is "the player's choice" or that a reading might trip a level. If you find yourself writing `if (score > 1000)` or `if (scenario.timeRemaining < 60)` inside compute, the boundary has broken. Move the logic to the predicate layer or the store's tick action.

**Anti-pattern 2: Calculator math in game state.** Game state never duplicates calculation logic. If you need COC, call compute and read it from readings. Don't reimplement the COC formula in the store. The single source of truth is `compute.ts`.

**Anti-pattern 3: Scenarios with embedded code.** Scenarios reference predicates and effects by name. They don't contain JavaScript functions. This keeps scenarios JSON-serializable, Claude-authorable, fixture-testable, and shippable to Supabase storage when the library scales.

**Anti-pattern 4: UI calling compute.** The UI subscribes to readings from the store. The store calls compute. A React or Pixi component that imports `compute` directly has broken the boundary; refactor.

**Anti-pattern 5: Failure modes that mutate state.** Predicates are pure: `(readings) → boolean`. They never update the store, never fire side effects. The store's tick action reads predicates and updates fail state in response.

**Anti-pattern 6: Bypassing the predicate library to inline a threshold check.** If a scenario needs `r.conductivity > 4200` instead of the standard `> 4000`, do not inline `> 4200` in the scenario JSON. Add a parameterized predicate or a scenario-flag-aware predicate to the predicate library. Scenarios reference predicates by name; they never carry chemistry numbers in fail conditions.

**Anti-pattern 7: Letting Pixi import from the engine.** Pixi rendering subscribes to the store. It never imports `compute`, `predicates`, or `constants`. If a Pixi component needs a chemistry number for display formatting (e.g., highlighting cells above a healthy band), the band thresholds get exposed through a typed selector on the store, not by importing the engine.

**Anti-pattern 8: A module store growing a cross-module concern.** If the boiler store starts holding navigation state or cooling tower readings, that's a sign the `app` store needs the field, not the module store. Cross-module concerns go up; module concerns stay down.

## Cross-Project Contract Enforcement

The contract with BlueprintWater holds these invariants:

- When a slider range changes in BlueprintWater, the scenario schema for the affected module updates to match. Add an entry to `handoff.md` so the change isn't dropped.
- When a new input or output appears in a BlueprintWater compute function, the corresponding TypeScript types here update. The compute port is regenerated, Connor re-signs.
- When a new failure threshold appears in BlueprintWater (e.g., the cooling tower calculator's LSI scale risk crossing a new limit), a new predicate appears in the relevant `predicates.ts`.
- When Connor reviews and locks formulas in BlueprintWater, the corresponding port here updates and `signoffs.json` gets the new signoff date.
- When a new module ships in BlueprintWater (cooling tower, softener), scenario stubs for the new module get authored here in the same coordination pass. Module launches stay in sync across the two projects.

The cooling tower prototype audit (`docs/cooling-tower-prototype-audit.md`) is the reference for how a full module surfaces against this contract: six compounds, twelve readouts, six scenarios, advisory chains, ramp-up lag, pulse decay, and a complete simulation physics block. Every element on that audit's section 8 boundary map slots cleanly into one of the five patterns above. When the cooling tower port begins (ROADMAP Phase 5), walk the audit and the patterns together; nothing should fall outside.

## What This Skill Does Not Do

- Does not design visual layout. That's PLANNING.md §8 (Pixi-primary three-layer model) plus the PixiJS skills at `.agents/skills/pixijs-*/`.
- Does not write educational content. That's `blueprint-game-voice`.
- Does not author scenarios. That's `boiler-scenario-author`, which uses the schema locked here.
- Does not generate scenario test fixtures. That's `scenario-fixture-builder`, which reads scenarios authored against this schema.
- Does not audit feedback density. That's `game-juice-audit`.
- Does not lock the Connor signoff list itself; this skill defines the protocol, but each module's signoff happens in coordination with Connor.

## Open For Quin

Two genuine forks that need an owner call. Everything else above is locked.

**1. Default tick rate for the boiler engine.** The cooling tower prototype runs at 12 scenario-minutes per real second at 1x speed (90 scenario-days = 7.5 real-time minutes at 1x). The boiler levels span weeks to months. Either:
   - (a) Match the cooling tower: 12 scenario-minutes per real second. Pros: shared mental model across modules. Cons: a six-week trend recognition level (Level 9) at 12 minutes/sec is roughly 84 real minutes, way too long for a session.
   - (b) Per-scenario time compression. Each scenario declares its `scenario_minutes_per_real_second`. Most boiler levels run at 60 or 240 minutes/sec; Level 9 runs faster. Pros: tight session lengths per level. Cons: switching between scenarios feels inconsistent.

   The skill leans toward (b) and treating compression as a scenario field, but the right number per level needs Quin's call alongside the level designs.

**2. Connor signoff mechanism: file format and where it lives.** The skill proposes `src/engine/signoffs.json` with a small record per module. Open:
   - Does signoff also get reflected in git tags (`signoff/boiler/v1`) for auditability beyond the working tree, or is the JSON file enough?
   - Does Connor get a pull request to review the port, or does the review happen out of band (PDF of the chapter side by side with the compute function) and only the result lands in `signoffs.json`?
   - When a port changes (e.g., Connor updates a formula on the BlueprintWater side), does the signoff flip to `false` automatically (via a CI check or a hash mismatch), or is the convention manual?

   The skill leans toward JSON file plus manual update plus a `signoff-stale` reminder in handoff.md when a port is touched after signoff, but the policy is Quin's to set.
