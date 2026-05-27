---
name: port-excel-calculator
description: Repeatable workflow for porting a new calculator from an Excel (.xlsx or .xlsm) source file into the Field Calculators page. Dumps every formula, identifies inputs/constants/outputs, drafts a SPEC.md template, and scaffolds a JSX section file matching the cooling-tower.jsx pattern. Use when the user uploads a new calculator workbook and says "port this calc" / "add this to the calculators" / "next calculator from this Excel."
---

# port-excel-calculator

## When to use

The user uploads a new `.xlsm` or `.xlsx` file (boiler, softener, deaerator, RO, LSI, etc.) and asks one of:

- "Port this calculator"
- "Add this Excel to the field calculators"
- "Next calculator from this file"
- "Turn this into a JSX section"

Or you (an agent on the calculator buildout track) need to seed a new calculator.

## What you do

The skill is three steps: dump, draft spec, draft JSX. Each step is independent so the user can stop and review between steps.

### Step 1 — Dump the workbook

Run `python3 tools/dump_xlsm.py <path/to/file.xlsx>`. The helper prints structured JSON to stdout describing:

- `sheets`: each sheet's dimensions and named ranges
- `inputs`: cells that hold user-editable literals (heuristic: numbers/strings outside any formula chain, in column B typically)
- `constants`: cells whose values look like physical/empirical constants (heuristic: described in column A with the word "factor" / "default" / "estimate" / "rate per")
- `formulas`: every formula cell, with its formula text + last-saved value
- `outputs`: cells that compute results (heuristic: cells referenced by no other formula but referenced by the user's eye via labels like "Total" / "Annual" / "Cost" / "Half-life")
- `lookups`: any VLOOKUP/HLOOKUP/MATCH tables
- `vba_present`: boolean

Show the user a concise summary, then save the full dump to `tests/<calc-id>.workbook-dump.json` for the spec and JSX drafting steps.

### Step 2 — Draft the SPEC.md

Use `tools/spec_template.md` as the starting point. Fill in:

- Constants block from the workbook dump's `constants`
- The math engine, transcribed from the workbook's formulas (cell-level formulas → JS expressions, with each cell mapped to a meaningful variable name; the user provides the variable names if not obvious)
- Worked example: take the workbook's saved values for the inputs and the saved values for the outputs; this becomes the §14-style verification example
- UI rules: copy-paste the cooling-tower spec's §1 visual language section; tweak §5/§6 for this calculator's tabs

Save to `../BlueprintWaterCowork/REFERENCE/<CALC>_SPEC.md`. Do NOT mark it canonical until Q (or Connor for water-treatment math) reviews and signs off in DECISION_LOG.md.

### Step 3 — Draft the JSX section file

Use `tools/jsx_template.jsx` as the starting point. Fill in:

- Header comment pointing at the spec file (canonical math source)
- `<CALC>_CONST` block from the spec's constants
- The `compute<Calc>` function from the spec's math engine
- Number formatters
- Section component with input panels matching the spec's §5/§6
- Output cards + mass balance table
- "What to watch" prose from the spec

Save to `<calc-id>.jsx` at the repo root. Do NOT wire it into Field Calculators.html or app.jsx yet, that is a separate manual step Q does after she eyeballs the JSX.

### Step 4 — Write the verification fixture

Use `tools/fixture_template.json` as the starting point. Fill in:

- `calc_id`, `spec_path`, `jsx_path`, `compute_function`
- One case per "scenario preset" defined in the spec (the workbook's saved values become the first case)

Save to `tests/<calc-id>.fixtures.json`. Run the verify-calculator-math skill against it immediately to confirm the JSX matches the spec.

## Hard rules

- You never invent water-treatment math. Every formula in the JSX traces directly to a cell formula in the .xlsm. If the workbook is unclear, you stop and ask Q (or Connor).
- Constants in the .xlsm are the source of truth for constants in the spec. Do not "round" or "tidy" them. If the .xlsm says 0.85, the spec says 0.85.
- VBA macros are read-only inspected and reported. You never port VBA logic into JSX without explicit user approval; most VBAs in these workbooks are UI hide/show, not math.
- The drafted SPEC.md is a DRAFT, not canonical. Q must add a DECISION_LOG entry making it authoritative before the JSX can ship.
- Do NOT auto-wire the new JSX into Field Calculators.html or app.jsx. That is a separate, deliberate step.

## Example

```
User: "Port this boiler calculator"
        [uploads Boiler Calculator - Free.xlsm]
Skill: → step 1: dumps workbook, prints "9 inputs, 5 constants, 21 formulas, 4 outputs, no VBA math"
       → step 2: drafts REFERENCE/BOILER_SPEC.md with all formulas transcribed
       → step 3: drafts boiler.jsx with compute function and section component
       → step 4: writes tests/boiler.fixtures.json with the workbook's saved example as case 1
       → invokes verify-calculator-math to confirm JSX ↔ fixture parity
Reply: Boiler ported. SPEC drafted (needs Q sign-off in DECISION_LOG before canonical). JSX ready to inspect at boiler.jsx. Fixture passes 1/1. NEXT: review the spec, sign off in DECISION_LOG, then I'll wire it into Field Calculators.html.
```
