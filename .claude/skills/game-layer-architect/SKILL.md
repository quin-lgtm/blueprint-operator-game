---
name: game-layer-architect
description: Formalize the math/game boundary for Blueprint Operator Game modules. Activate when designing a new module's compute function, state library wiring, slider event flow, gauge subscription pattern, or failure mode expression. Activate when the user says "design the boiler engine," "wire the cooling tower module," "lock the math/game boundary," "how should sliders emit events," "where does game state live," or any planning conversation about how the calculator math interfaces with game state, scenarios, or scoring. Apply to every module in Blueprint Operator Game: boiler (Chapter 13), cooling tower (Chapter 12), softener (Chapter 8), and any future module. Do not use for visual layout, design language, or content authorship; those are different concerns.
---

# game-layer-architect

The math/game boundary is the single most important architectural decision in this project. Get it right and modules ship cleanly. Get it wrong and game logic leaks into calculator JSX, calculator math gets polluted by game state, and the cross-project contract with BlueprintWater breaks.

This skill formalizes the boundary and the patterns that enforce it.

## The Boundary

**Calculator math lives in BlueprintWater.** Pure functions. No game state. No scoring. No scenarios. No failure mode logic. Just: `compute(inputs) → readings`.

**Game state lives in Blueprint Operator Game.** Scenarios, scoring, failure modes, win conditions, level progression, education content, all UI state. The game subscribes to derived state from the calculator math; it does not mutate calculator internals.

The boundary is a unidirectional contract:

```
Sliders (game) → inputs object → compute(inputs) [BlueprintWater] → readings object → game logic + UI
```

Compute functions are pure. They take inputs. They return readings. They do not know about scenarios, scoring, or failure modes. They do not have side effects.

## Five Patterns That Enforce The Boundary

### Pattern 1: Pure Compute Function

Every module has exactly one compute function with this signature:

```typescript
function computeBoiler(inputs: BoilerInputs): BoilerReadings {
  // pure math, no side effects, no game state
}
```

`BoilerInputs` are the slider values and any module-specific constants (feedwater chemistry, boiler design parameters). `BoilerReadings` are the derived values: pH, COC, conductivity, sulfite residual, FW temp, pressure, etc.

The compute function lives in `src/engine/boiler/compute.ts` in this project, but its math is canonical with the BlueprintWater boiler calculator. If the BlueprintWater calculator's formula changes, this compute function changes to match. The math is owned by BlueprintWater. The TypeScript implementation here is a port.

Connor reviews all formulas before either side ships changes.

### Pattern 2: Engine Constants

Every module has a constants file that holds the chemistry constants from the relevant chapter. For boiler (Chapter 13):

```typescript
// src/engine/boiler/constants.ts
export const H_FG = 970;                    // latent heat of vaporization
export const SULFITE_RATIO = 7.88;          // stoichiometric (theoretical)
export const SULFITE_FIELD_RATIO = 10;      // Connor's field rule
export const SULFITE_RESIDUAL_MIN = 20;     // ppm
export const SULFITE_RESIDUAL_MAX = 60;     // ppm
export const DA_OUTLET_TEMP_TARGET = 206;   // °F
export const DA_OUTLET_DO_TARGET = 0.010;   // ppm
export const HARDNESS_NON_DETECT = 0.5;     // ppm
// etc.
```

Constants are documented with their source: "from Chapter 13, Engineering Notes" or "from ASME Consensus 2022." No magic numbers in the compute function.

### Pattern 3: State Lives in a Module Store

Each module gets its own state store. The store holds the current slider values, the current readings (from the last compute call), the current scenario, the current score, and any failure flags.

State library decision: TBD. Candidates:

- **Zustand**: small, hooks-based, easy to reason about. Good for modules with straightforward state.
- **XState v5**: statecharts, formal failure mode expression, better for cascading failures (Perfect Storm scenario in level 10). More complex.

The decision should be made per module if needed. Most modules can use Zustand. The Perfect Storm scenario might need XState specifically for the cascade logic.

Reactive flow:

```
Slider value changes
  → store updates slider state
  → effect calls compute(inputs)
  → store updates readings state
  → all subscribed UI components re-render
  → game logic evaluates failure modes against new readings
  → if failure mode triggered, store updates failure state
  → UI shows failure cinematic
```

State updates are unidirectional. The compute function is called as a side effect of slider state changes, not from inside the store update.

### Pattern 4: Failure Modes Are Predicates

A failure mode is a pure function from readings to boolean:

```typescript
// src/engine/boiler/failureStates.ts
export const isHighConductivityTrip = (r: BoilerReadings): boolean =>
  r.conductivity > 4000;

export const isLowPressureLoss = (r: BoilerReadings): boolean =>
  r.pressure < 100;

export const isSulfiteUnderfeed = (r: BoilerReadings): boolean =>
  r.sulfiteResidual < 20;
```

Predicates are composable. A level's win condition is a combination of "no failure mode is true" plus "objective metric exceeds threshold." A level's fail condition is "at least one failure mode is true."

For complex cascading failures (Perfect Storm), predicates compose into XState guards that gate state transitions. For most levels, predicates run as effects after each compute call.

Failure modes are NEVER inside the compute function. The compute function returns readings; failure modes are evaluated against those readings by game logic.

### Pattern 5: Scenarios Are Data, Not Code

A scenario is a JSON document. The shape:

```json
{
  "id": "boiler-l1-brine-tank",
  "module": "boiler",
  "title": "The Brine Tank",
  "year": 1,
  "month": "March",
  "initialState": {
    "sliderValues": { "sulfiteFeed": 25, "blowdownRate": 8, ... },
    "facilityInputs": { "feedwaterHardness": 12, "softenerStatus": "broken", ... }
  },
  "objective": {
    "metric": "feedwater_hardness",
    "comparator": "<",
    "threshold": 0.5,
    "duration": 300
  },
  "failConditions": ["isHighConductivityTrip", "isLowPressureLoss"],
  "playerControls": ["phosphateFeedStroke", "samplingFrequency"],
  "narrativeBeats": [
    { "trigger": "start", "text": "..." },
    { "trigger": "objective_met", "text": "..." }
  ],
  "chapterCallout": "Chapter 13, The Softener"
}
```

The scenario author skill (`boiler-scenario-author`) generates these JSON documents. The scenario fixture builder skill (`scenario-fixture-builder`) generates expected-outcome fixtures that tie scenarios back to BlueprintWater's `verify-calculator-math` runner.

Scenarios do NOT contain code. They contain references to predicates and metric IDs. The game engine looks up the actual predicate functions when evaluating the scenario.

## Module Boundary Checklist

When designing a new module, walk through these questions:

1. **What's the compute function signature?** What inputs come in, what readings go out? Are all inputs slider values or constants? Are all readings derived (no side effects)?

2. **What are the chemistry constants?** Pull them from the relevant chapter's Engineering Notes. Document the source for each.

3. **Where does state live?** Zustand store for simple modules. XState for cascade-heavy modules.

4. **What are the failure modes?** Write each as a predicate. Failure modes for the boiler: high conductivity trip, low pressure loss, sulfite underfeed, hardness breakthrough, condensate pH attack, deaerator failure, antifoam overdose, etc.

5. **What are the player controls?** Which sliders does the player have agency over in this module? Which readings are observational state (cannot be controlled, only watched)?

6. **What scenarios fit this module?** Sketch the ten levels for the module. Each maps to a Chapter section. Each has an initial state, an objective, and fail conditions.

7. **What's the cross-project contract?** Is the BlueprintWater calculator for this module shipped and locked? If not, scenario authoring waits until it is.

## The Math/Game Anti-Patterns

These are the things this skill exists to prevent:

**Anti-pattern 1: Game logic in compute.** A compute function should never know that a slider value is "the player's choice." It just takes inputs. If you find yourself writing `if (score > 1000)` inside a compute function, you've broken the boundary.

**Anti-pattern 2: Calculator math in game state.** Game state never duplicates calculation logic. If you need to know the COC, call compute and read it from the readings. Don't reimplement the COC formula in the game store.

**Anti-pattern 3: Scenarios with embedded code.** Scenarios reference predicates by name. They don't contain JavaScript functions. This keeps scenarios serializable, scriptable, and human-authorable.

**Anti-pattern 4: Reading the slider state to compute readings inside the UI.** The UI subscribes to readings from the store. The store calls compute. The UI doesn't call compute itself.

**Anti-pattern 5: Failure modes that mutate state.** Failure modes are predicates. They return booleans. They don't update state directly; the game engine reads the predicates and updates state in response.

## Cross-Project Contract Enforcement

This skill enforces the contract with BlueprintWater:

- When a slider range changes in BlueprintWater, the scenario schema here updates to match.
- When a new input or output appears in BlueprintWater compute functions, the engine types here update.
- When a new failure threshold appears in BlueprintWater (e.g., the cooling tower calculator's LSI scale risk), the predicates here gain a new entry.
- When Connor reviews and locks formulas in BlueprintWater, the corresponding TypeScript port here updates and gets fixture coverage.

The handoff.md file tracks pending coordination items. When this skill detects a needed update, it adds an entry.

## What This Skill Does Not Do

- Does not design visual layout (that's the Pixi-primary rendering decision in PLANNING.md §8)
- Does not write educational content (that's the future `blueprint-game-voice` skill)
- Does not author scenarios (that's the future `boiler-scenario-author` skill)
- Does not audit feedback density (that's the future `game-juice-audit` skill)

This skill is purely the math/game boundary architecture. Everything that touches that boundary respects the patterns here.
