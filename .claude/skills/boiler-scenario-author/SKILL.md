---
name: boiler-scenario-author
description: Generate Blueprint Operator Game scenarios in the locked JSON schema format. Activate when the user says "write a scenario for the brine tank level," "draft level 5," "generate three carryover scenarios," "author boiler scenarios for level 7," or any prompt asking for scenario content as structured data. Generates one or more scenario JSON documents tied to a specific module (boiler, cooling tower, softener, etc.) and a specific level slot, with initial state, objective, fail conditions, narrative beats, and chapter callouts. Pairs with scenario-fixture-builder for testing and with blueprint-game-voice for the narrative content. Do not use for general docs or design; this skill outputs scenario data only.
---

# boiler-scenario-author

## What this skill does

Generates scenarios as JSON documents that conform to the locked scenario schema. A scenario is the unit of playable content. It describes one level: what state the system starts in, what the player has agency over, what they need to achieve, and what fail conditions are in play.

The skill outputs scenario data, not code. The game engine reads scenarios at runtime and configures the module state accordingly.

## The Scenario Schema

The canonical schema, locked once the `game-layer-architect` skill formalizes the math/game boundary:

```json
{
  "id": "boiler-l1-brine-tank",
  "version": "1.0",
  "module": "boiler",
  "chapter": "Chapter 13",
  "level_slot": 1,
  "title": "The Brine Tank",
  "year": 1,
  "month": "March",
  "facility": {
    "type": "Mid-size industrial steam plant",
    "service_call_window": "4 hours",
    "description": "Your portfolio's troubled account. Day shift called you in."
  },
  "initial_state": {
    "slider_values": {
      "sulfite_feed": 25,
      "blowdown_rate": 8,
      "chemical_feed": 35,
      "cycles_target": 6,
      "condensate_return": 70
    },
    "facility_inputs": {
      "feedwater_hardness_ppm": 12,
      "feedwater_conductivity_us_cm": 467,
      "softener_status": "regeneration_failed",
      "ambient_temp_f": 55
    },
    "narrative_setup": "The #3 package boiler has been running with leaking hardness for two shifts. Day-shift operator suspects the softener regeneration is incomplete. Get the softener back online and the chemistry envelope re-established."
  },
  "objective": {
    "primary": {
      "metric": "feedwater_hardness_ppm",
      "comparator": "<=",
      "threshold": 0.5,
      "sustained_duration_seconds": 180,
      "description": "Restore feedwater hardness to non-detect (≤0.5 ppm) and hold it"
    },
    "secondary": {
      "metric": "phosphate_residual_ppm",
      "comparator": "between",
      "range": [30, 60],
      "description": "Keep phosphate residual in healthy band as protective backup"
    }
  },
  "fail_conditions": [
    "isHighConductivityTrip",
    "isLowPressureLoss",
    "isPhosphateOverdose"
  ],
  "player_controls": [
    "phosphate_feed_stroke",
    "sampling_frequency"
  ],
  "locked_controls": [
    "burner_firing_rate",
    "deaerator_pressure_setpoint",
    "feedwater_pump_speed",
    "bottom_blowdown_valves"
  ],
  "scoring": {
    "primary_metric": "water_saved_gallons_per_year",
    "secondary_metric": "money_saved_dollars_per_year",
    "no_action_baseline": {
      "water_loss_gallons_per_year": 145000,
      "money_loss_dollars_per_year": 18700,
      "source": "Chapter 13, Perfect Storm cost analysis"
    },
    "grade_tiers": {
      "S": "water_saved >= 120000 AND money_saved >= 15000",
      "A": "water_saved >= 90000 AND money_saved >= 11000",
      "B": "water_saved >= 60000 AND money_saved >= 7000",
      "C": "water_saved >= 30000 AND money_saved >= 3000",
      "F": "any_fail_condition_triggered"
    }
  },
  "narrative_beats": [
    {
      "trigger": "level_start",
      "voice": "game",
      "text": "Day shift wants to be off in two hours. They've already made the call. You've got the system."
    },
    {
      "trigger": "first_slider_interaction",
      "voice": "connor",
      "text": "Brine tank failures are the single most common reason water treaters get fired. Phosphate is your backup; sampling is your eyes. Chapter 13, The Softener."
    },
    {
      "trigger": "objective_primary_met",
      "voice": "connor",
      "text": "Hardness non-detect. Phosphate held the line while you got the softener back."
    },
    {
      "trigger": "fail_high_conductivity",
      "voice": "game",
      "text": "CONDUCTIVITY OVER 4000 μS/cm. TRIP."
    }
  ],
  "chapter_callout": {
    "section_title": "The Softener",
    "chapter": "Chapter 13",
    "verbatim_excerpt": "...",
    "post_level_deep_read_id": "ch13-softener-deep-read"
  },
  "service_report_options": [
    "Softener regeneration cycle interrupted, restarted manually",
    "Brine tank salt level low, added two bags",
    "Brine valve sticking, lubricated and verified seal",
    "Recommended brine tank inspection on next service visit",
    "Phosphate boost applied to backstop hardness during diagnosis",
    "Increased sampling frequency to every 15 minutes during recovery",
    "Other (free text)"
  ]
}
```

## When to use this skill

The user explicitly asks for scenario content as a JSON document. Triggers include:

- "Write the scenario for level 3"
- "Generate three carryover scenarios"
- "Author the brine tank scenario"
- "Draft the cooling tower's level 5"
- "Write scenarios for the Perfect Storm cascade"

Do NOT use this skill for:

- Writing scenarios as prose descriptions (use `blueprint-game-voice` for that)
- Designing the schema itself (use `game-layer-architect`)
- Building test fixtures for scenarios (use `scenario-fixture-builder`)
- Writing educational content unrelated to scenarios (use `blueprint-game-voice`)

## Workflow

### Step 1: Confirm module and level slot

Every scenario maps to one module and one level slot. Confirm both before writing:

- **Module**: boiler, cooling tower, softener, etc.
- **Level slot**: 1 through 10 within the module's canonical ten-level structure

If the user is vague ("write a scenario"), ask: which module and which level slot?

### Step 2: Pull the locked level definition from ROADMAP.md

Each module has a locked list of ten levels with names, year, month, and theme. For boiler, the list is:

1. March Year 1: The Brine Tank
2. June Year 1: The Sulfite Pump
3. October Year 1: The Carbonic Acid Attack
4. December Year 1: The Cold Deaerator
5. January Year 2: Priming Not Foaming
6. May Year 2: Hardness Breakthrough Mid-Service
7. August Year 2: The Lying Sensor
8. October Year 2: The 10-vs-40 Cycles Trap
9. December Year 2: Treatment Program Drift
10. February Year 3: The Perfect Storm

For other modules, pull their locked list from the relevant ROADMAP section. If the list doesn't exist yet (cooling tower levels still TBD as of this writing), do not invent levels; flag that the level list needs to be locked first.

### Step 3: Identify the chemistry problem space

Each level has a specific chemistry failure or challenge from the relevant chapter. Pull the chemistry details from the chapter section that the level maps to. For boiler levels, every scenario must tie back to a section in Chapter 13.

For The Brine Tank: softener regeneration failure, hardness breakthrough to feedwater, phosphate as protective backstop, sampling frequency increase. Pull these from Chapter 13's "The Softener" section.

### Step 4: Set the initial state realistically

The initial state is what the system looks like when the player walks into the level. Use realistic values:

- Slider values should reflect a plant running normally except for the specific failure being introduced
- Facility inputs (feedwater hardness, conductivity, ambient temp) should be plausible for the season and facility type
- The narrative setup should explain what the day-shift operator noticed and called the player in for

Do not make initial conditions impossible. The player should be able to recover with the right diagnostic and chemistry decisions.

### Step 5: Define the objective precisely

Every level has a primary objective and an optional secondary objective. Both must be:

- Measurable (specific metric from EngineReadings)
- Bounded (a threshold or range with a sustained duration)
- Realistic (achievable within the level's time budget)

Do not write objectives like "fix the system" or "make everything good." Write objectives like "hardness ≤ 0.5 ppm sustained for 180 seconds."

### Step 6: Pull fail conditions from the predicate library

Fail conditions reference predicates by name from the engine's failureStates.ts file. Common ones for the boiler:

- isHighConductivityTrip
- isLowPressureLoss
- isSulfiteUnderfeed
- isHighPhCausticAttack
- isLowPhCarbonicAttack
- isHardnessBreakthrough
- isDeaeratorFailure
- isPhosphateOverdose
- isAntifoamOverdose

Do not invent new predicate names; use the ones in the predicate library. If a level needs a new failure mode, flag it for adding to the predicate library before writing the scenario.

### Step 7: Set player controls and locked controls

Player controls are the sliders the player has agency over for this level. Locked controls are sliders or system parameters the player cannot touch.

Lock anything that would be operator territory (burner firing, DA pressure setpoint, FW pump speed, bottom blowdown). The player is the water treatment rep, not the operator. They control chemistry, not equipment.

### Step 8: Define scoring

Scoring uses the project's locked two-axis model: water saved (gallons/year) and money saved ($/year), both vs no-action baseline. Pull baseline numbers from Chapter 13's quantified examples (the Perfect Storm scenario gives the canonical cost numbers; other sections give water loss numbers).

Grade tiers S/A/B/C/F are formulas combining the two metrics. F is reserved for any fail condition being triggered.

### Step 9: Write narrative beats

A narrative beat is a moment in the level where text appears. Beats have triggers, voices, and text.

Triggers include: level_start, first_slider_interaction, objective_primary_met, objective_secondary_met, fail_[condition_name], time_warning, near_objective.

Voices are "game" or "connor" per the `blueprint-game-voice` skill. Game voice for action and stakes. Connor voice for chemistry teaching and chapter references.

Keep beats short. Three to six sentences per beat, max. The player is playing, not reading.

### Step 10: Pull the chapter callout

Every scenario references a specific Chapter 13 section. Include:

- Section title (e.g., "The Softener")
- Chapter number ("Chapter 13")
- A verbatim excerpt from that section (5 to 15 lines)
- A pointer to the post-level deep-read content for that section

Verbatim excerpts must come from the actual chapter text. Do not paraphrase. Do not invent. If the chapter text isn't available in the working session, flag it as a TODO requiring Connor's source.

### Step 11: Write service report options

Each scenario has a dropdown of preset service report reasons. Six to twelve options, all in Connor's voice or game's voice. Plus "Other (free text)" as the last option.

Options should match the level's problem space. The Brine Tank level's options center on softener regeneration, brine tank issues, phosphate boosts, and sampling frequency. The Sulfite Pump level's options center on sulfite feed, residual checks, oxygen tracking, and pump maintenance.

### Step 12: Output the JSON

Output the scenario as a complete JSON document conforming to the schema. Validate that every required field is present. Note any TODOs explicitly:

- TODO: Verbatim excerpt from Chapter 13 needs Connor source
- TODO: Add new predicate "isAntifoamOverdose" to failure states library
- TODO: Confirm baseline cost numbers with Connor

## Anti-Patterns to Avoid

**Anti-pattern 1: Inventing chemistry.** Every chemistry detail in the scenario must trace to Chapter 13 or the broader curriculum. Do not invent failure modes, thresholds, or recovery strategies.

**Anti-pattern 2: Operator-territory controls in player_controls.** The player never controls burner firing rate, DA pressure setpoint, FW pump speed, or bottom blowdown. Putting these in player_controls breaks the CWT/operator boundary and fails realism.

**Anti-pattern 3: Sentimental win conditions.** Win conditions are measurable chemistry states, not feelings. Not "the boiler is happy." Yes "conductivity below 3500 μS/cm sustained 180 seconds."

**Anti-pattern 4: Soft fail conditions.** Fail conditions reference real engineering trip points: ASME limits, manufacturer specs, chemistry envelope boundaries. Not "if the player makes a bad choice."

**Anti-pattern 5: Generic narrative beats.** "Great job!" or "Try again." Use the voice rulebook. Beats are senior tech radio chatter and Connor teaching moments, not chatbot encouragement.

**Anti-pattern 6: Skipping the chapter callout.** Every scenario must have a verbatim chapter excerpt. If Chapter 13 source isn't available, do not invent. Flag the TODO.

## Output Format

Scenario JSON files live at `src/content/[module]/scenarios/[scenario-id].json`. For boiler level 1: `src/content/boiler/scenarios/boiler-l1-brine-tank.json`.

Companion fixture files (built by `scenario-fixture-builder`) live at `tests/fixtures/scenarios/[scenario-id].fixtures.json`.

When outputting multiple scenarios in one session, output them as separate JSON documents, one per scenario, with clear file path headers.

## Verification After Authoring

After writing a scenario, verify:

1. All required schema fields are present
2. All referenced predicates exist in the failure states library
3. All slider IDs referenced in player_controls and locked_controls are valid for the module
4. The chapter callout has a real section title from the relevant chapter
5. Narrative beats use the correct voice (game or connor) per the voice rulebook
6. Service report options are in voice and match the problem space
7. Scoring tiers use realistic numbers tied to chapter cost analyses
8. No invented chemistry, no operator-territory player controls

If any verification fails, fix the scenario before outputting.
