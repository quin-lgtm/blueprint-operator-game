---
name: verify-calculator-math
description: Regression-test runner for the Field Calculators. Loads tests/{calc}.fixtures.json, extracts the compute function from the matching {calc}.jsx, runs every case, and reports pass/fail. Use before any deploy that touched calculator JSX, or whenever the user says "verify the math" / "run the calc tests" / "regression-test the cooling tower."
---

# verify-calculator-math

## When to use

The user says one of:

- "Verify the math"
- "Run the calc tests"
- "Regression-test the cooling tower" (or any specific calculator)
- "Make sure the math is good before we deploy"

Or you (an agent) need to gate a deploy on math integrity.

## What you do

1. Determine which calculator(s) to run. If the user named one, just that one. If the user said "all" or "everything," walk every `tests/*.fixtures.json` file in `_repo_files/tests/`.
2. For each calculator:
   - Read `_repo_files/tests/{calc}.fixtures.json`. The fixture file declares `jsx_path`, `compute_function`, and an array of `cases`.
   - Invoke the helper at `tools/verify.js` via `node tools/verify.js {fixture_path}`.
   - The helper extracts the compute function from the JSX, runs each case, prints a pass/fail line per case, and exits with code 0 (all passed) or 1 (any failed).
3. Capture the helper's stdout + exit code.
4. Print a one-line summary per calculator: `cooling-tower: 4/4 cases pass`.
5. If anything failed, print the first failing case in detail (case name, field, expected, actual, tolerance, spec section).
6. Return a structured `RESULT:` line for parent agents to parse.

## Hard rules

- Read-only. You never edit JSX, fixture files, or specs.
- You only run `node` on the verify.js helper. No `npm install`, no other commands.
- If the JSX file has parse errors (typo, syntax issue), report the parse error and stop. Do not try to fix.
- If a fixture file is malformed JSON, report the error and stop.
- Do not invent test cases that aren't in the fixture file. The fixture is the contract.

## Output format

End your response with:

```
RESULT: ok | calculators=cooling-tower | cases_run=4 | cases_passed=4 | drift=none
```

or

```
RESULT: failed | calculators=cooling-tower | cases_run=4 | cases_passed=2 | first_fail=spec_§14_default_chiller::MU_gpm: expected 17.00, got 14.45
```

## Example

```
User: verify the cooling tower math
Skill: [reads tests/cooling-tower.fixtures.json] → [runs node tools/verify.js cooling-tower.fixtures.json]
       [helper prints: PASS spec_§14_default_chiller, PASS spec_§14_tab_a_equivalence, PASS high_cycles_drift_dominant, PASS coc_floor_clamp]
Reply: All 4 cooling tower cases pass. Math is consistent with REFERENCE/COOLING_TOWER_SPEC.md §14.
RESULT: ok | calculators=cooling-tower | cases_run=4 | cases_passed=4 | drift=none
```
