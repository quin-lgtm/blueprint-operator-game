---
name: scenario-fixture-builder
description: Build regression fixture files for Blueprint Operator Game scenarios. Companion to verify-calculator-math but for the scenario layer. Activate when the user says "build fixtures for the brine tank scenario," "generate test cases for level 5," "regression-test the boiler scenarios," "verify the carryover scenarios produce expected outcomes," or after a scenario JSON file is created and needs test coverage. Takes a scenario JSON and generates a fixtures JSON file that runs through the compute function plus the predicate library and asserts expected readings, expected predicate results, expected score, and expected grade tier at each timestep. Pairs with verify-calculator-math (which tests the compute function alone) and with boiler-scenario-author (which generates the scenarios this skill tests).
---

# scenario-fixture-builder

## What this skill does

Generates regression test fixtures for scenarios. A fixture file describes what should happen when a scenario is played with a specific sequence of player inputs. The fixture lists timestep-by-timestep:

- Slider values at this timestep
- Expected readings from compute() at this timestep
- Expected predicate results (which fail conditions are/aren't triggered)
- Expected score at this timestep
- Expected grade tier (if level has ended)

Fixtures are the contract that says "if this scenario is played this way, these are the exact outcomes we expect." When code changes (compute function update, new predicate, schema migration), the fixtures catch regressions.

This is the scenario-layer companion to `verify-calculator-math`, which tests the compute function in isolation. `verify-calculator-math` answers "does compute(inputs) return the right readings?" `scenario-fixture-builder` answers "does the full scenario engine (compute + predicates + scoring + narrative beats) behave as designed?"

## When to use this skill

Triggers:

- "Build fixtures for [scenario id]"
- "Generate test cases for level [N]"
- "Regression-test [scenario name]"
- "Verify [scenario] produces expected outcomes"
- After authoring a new scenario with `boiler-scenario-author`
- Before any code change that touches compute(), predicates, or scoring logic

Do NOT use this skill for:

- Testing compute() in isolation (use `verify-calculator-math`)
- Writing the actual scenario content (use `boiler-scenario-author`)
- General unit testing of unrelated code

## The Fixture Schema

```json
{
  "scenario_id": "boiler-l1-brine-tank",
  "scenario_version": "1.0",
  "fixture_version": "1.0",
  "description": "Brine tank scenario, optimal play path",
  "test_cases": [
    {
      "case_id": "optimal_recovery",
      "description": "Player diagnoses softener issue, boosts phosphate, increases sampling, hardness recovers in 4 minutes",
      "timesteps": [
        {
          "t": 0,
          "slider_values": {
            "phosphate_feed_stroke": 25,
            "sampling_frequency": 30
          },
          "expected_readings": {
            "feedwater_hardness_ppm": 12.0,
            "phosphate_residual_ppm": 28.0,
            "conductivity_us_cm": 467,
            "boiler_water_conductivity_us_cm": 2800
          },
          "expected_predicates": {
            "isHighConductivityTrip": false,
            "isLowPressureLoss": false,
            "isPhosphateOverdose": false,
            "isHardnessBreakthrough": true
          },
          "expected_score": {
            "water_saved_gallons_per_year": 0,
            "money_saved_dollars_per_year": 0
          },
          "expected_grade_tier": null,
          "expected_narrative_beats_fired": ["level_start"]
        },
        {
          "t": 30,
          "slider_values": {
            "phosphate_feed_stroke": 65,
            "sampling_frequency": 15
          },
          "expected_readings": {
            "feedwater_hardness_ppm": 8.5,
            "phosphate_residual_ppm": 42.0,
            "conductivity_us_cm": 467,
            "boiler_water_conductivity_us_cm": 2820
          },
          "expected_predicates": {
            "isHighConductivityTrip": false,
            "isLowPressureLoss": false,
            "isPhosphateOverdose": false,
            "isHardnessBreakthrough": true
          },
          "expected_score": {
            "water_saved_gallons_per_year": 18000,
            "money_saved_dollars_per_year": 2200
          },
          "expected_grade_tier": null,
          "expected_narrative_beats_fired": ["level_start", "first_slider_interaction"]
        },
        {
          "t": 180,
          "slider_values": {
            "phosphate_feed_stroke": 65,
            "sampling_frequency": 15
          },
          "expected_readings": {
            "feedwater_hardness_ppm": 0.4,
            "phosphate_residual_ppm": 48.0,
            "conductivity_us_cm": 462,
            "boiler_water_conductivity_us_cm": 2780
          },
          "expected_predicates": {
            "isHighConductivityTrip": false,
            "isLowPressureLoss": false,
            "isPhosphateOverdose": false,
            "isHardnessBreakthrough": false
          },
          "expected_score": {
            "water_saved_gallons_per_year": 95000,
            "money_saved_dollars_per_year": 11800
          },
          "expected_grade_tier": "A",
          "expected_narrative_beats_fired": [
            "level_start",
            "first_slider_interaction",
            "objective_primary_met"
          ]
        }
      ]
    },
    {
      "case_id": "phosphate_overdose_fail",
      "description": "Player overcompensates with phosphate, triggers overdose fail condition",
      "timesteps": [
        {
          "t": 0,
          "slider_values": {
            "phosphate_feed_stroke": 25,
            "sampling_frequency": 30
          },
          "expected_readings": { },
          "expected_predicates": { },
          "expected_score": { },
          "expected_grade_tier": null
        },
        {
          "t": 30,
          "slider_values": {
            "phosphate_feed_stroke": 100,
            "sampling_frequency": 30
          },
          "expected_readings": {
            "phosphate_residual_ppm": 95.0
          },
          "expected_predicates": {
            "isPhosphateOverdose": true
          },
          "expected_grade_tier": "F",
          "expected_narrative_beats_fired": [
            "level_start",
            "fail_phosphate_overdose"
          ]
        }
      ]
    }
  ]
}
```

## Workflow

### Step 1: Read the scenario JSON

Open the scenario file at `src/content/[module]/scenarios/[scenario-id].json`. Extract:

- The scenario id (becomes the fixture file id)
- The module (boiler, cooling tower, etc.)
- The initial state (starting slider values, facility inputs)
- The objective (primary metric, threshold, sustained duration)
- The fail conditions
- The scoring grade tiers

### Step 2: Identify the canonical play paths

Most scenarios have three to five canonical play paths worth testing:

1. **Optimal recovery**: the player does the right thing and wins with a high grade.
2. **Borderline win**: the player wins but with a lower grade due to suboptimal timing or chemistry.
3. **Each fail condition**: one play path per fail condition, triggering the failure.
4. **No-action baseline**: the player does nothing; the scenario plays out to demonstrate the no-action cost (this gates the scoring math).

Each play path becomes one test_case in the fixtures file.

### Step 3: For each play path, define the timestep sequence

A timestep sequence is the sequence of slider value changes the player makes over time. For the optimal path, the player makes the right adjustments at the right moments. For a fail path, the player makes the wrong adjustment.

Timesteps don't need to be every second. Include:

- t=0 (initial state)
- Each timestep where slider values change
- Each timestep where a predicate is expected to change state (becomes true or becomes false)
- Each timestep where a narrative beat is expected to fire
- The final timestep (either objective met or fail condition triggered)

### Step 4: Compute expected readings for each timestep

For each timestep, run the compute function (mentally or in code) with the slider values plus the facility inputs from the scenario's initial_state. Record the expected readings.

This is where it pays to know Chapter 13's chemistry. The compute function should match the canonical Chapter 13 formulas. If your expected readings don't match what compute() produces, either the fixture is wrong or compute() is wrong; investigate.

### Step 5: Evaluate predicates against expected readings

For each timestep, run each fail condition predicate against the expected readings. Record which predicates are true and which are false.

Predicates are pure functions; the same readings always produce the same predicate results. If the fixture's expected_predicates don't match what the predicate library produces, the fixture is wrong.

### Step 6: Compute expected score and grade tier

Scoring is a function of cumulative readings over time, not point-in-time readings. Track:

- Cumulative water saved (vs no-action baseline)
- Cumulative money saved (vs no-action baseline)
- Whether any fail condition has been triggered

At each timestep, compute the running totals. At level end (objective met or fail triggered), compute the grade tier per the scoring formula.

### Step 7: List expected narrative beats fired

Narrative beats fire on triggers. Track which triggers have fired by which timestep. At t=0, only "level_start" has fired. At t=30 with first slider change, "first_slider_interaction" has fired. And so on.

The expected_narrative_beats_fired field is a cumulative list. Useful for testing that beats fire at the right moments.

### Step 8: Output the fixture JSON

Output the complete fixture JSON to `tests/fixtures/scenarios/[scenario-id].fixtures.json`. The fixture id matches the scenario id.

### Step 9: Tag TODOs

If any expected value can't be computed without source material (e.g., the compute function isn't implemented yet, or the predicate library is missing a predicate), tag it as TODO:

```json
{
  "t": 60,
  "expected_readings": {
    "phosphate_residual_ppm": "TODO: compute function not yet implemented"
  }
}
```

TODOs are valid fixture content. The verify runner skips TODOs and reports them as pending. When the underlying code lands, the TODOs get filled in.

## Anti-Patterns to Avoid

**Anti-pattern 1: Fixtures that test the implementation, not the behavior.** A fixture should describe what the scenario should DO, not what the code does. If the code is wrong, the fixture should catch it, not match it.

**Anti-pattern 2: Skipping the no-action baseline test.** Without a no-action baseline test, scoring math can drift silently. Every scenario must have a fixture that demonstrates the no-action cost.

**Anti-pattern 3: Testing only the optimal path.** Fail conditions are real and must be tested. Every fail condition in the scenario must have at least one fixture test case that triggers it.

**Anti-pattern 4: Vague expected values.** Don't write "phosphate_residual_ppm: high" or "score: good." Write specific numbers from running the math.

**Anti-pattern 5: Inventing chemistry to make fixtures match the desired outcome.** If the compute function says phosphate residual will be 45 ppm given the inputs, the fixture must record 45 ppm, even if you wanted it to be 60. The fixture catches drift; it doesn't fabricate it.

## Verification After Authoring

After writing a fixture file, verify:

1. The scenario_id matches the scenario file exactly
2. Every test_case has at least t=0 and a final timestep
3. Every fail condition in the scenario has a corresponding test_case
4. The no-action baseline test_case is present
5. Expected readings are specific numbers, not vague descriptors
6. Predicate evaluations are consistent (same readings produce same results)
7. Scoring math is correct against the scoring tiers defined in the scenario
8. TODOs are tagged explicitly where source data is missing

## Integration With verify-calculator-math

The existing `verify-calculator-math` skill runs unit tests against compute() in isolation. This skill builds the integration tests that run compute() plus predicates plus scoring over time.

The verification pipeline:

1. **verify-calculator-math**: compute(inputs) returns the right readings for individual input cases. Pure math.

2. **scenario-fixture-builder** generates fixtures → A separate runner (not yet built; flagged as a project TODO) executes fixtures against the full scenario engine and reports pass/fail.

When both pass for a scenario, the scenario is shippable.
