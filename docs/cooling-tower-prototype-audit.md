# Cooling Tower Prototype Audit

Source file: `~/Desktop/Water GAME/cooling-tower-level-4-concept.html`
Audited: 2026-05-26
Status of prototype: Level 4 concept, single-file HTML/JS/CSS, fully playable, no external dependencies.

This document captures the simulation math, compound definitions, scenario schema, and failure thresholds as they exist in the prototype. It is the reference for Phase 5 of the ROADMAP (cooling tower port) and for any scenario schema work that needs to account for the cooling tower module.

---

## 1. What this prototype is

A self-contained cooling tower chemistry simulation game. All math, game state, UI, and animation live in one file. There is no separation between calculator math and game layer. This document draws that boundary explicitly so the game project can honor it when the port happens.

The prototype covers Chemistry Level 4 of a planned series. It was built to validate the UX concept: can the simulation itself be the curriculum, with no tutorial layer?

---

## 2. Six treatment compounds

All compounds defined in a single `COMPOUNDS` object.

### Continuous compounds (dose slider, ramp-up effect)

| Key | Name | Type | Slider range | Saturation point | Cost formula |
|---|---|---|---|---|---|
| phosphonate | Phosphonate (HEDP) | Scale inhibitor | 0–30 ppm, step 1 | 10 ppm | $2.40/day at 10 ppm ($0.010/hour per ppm) |
| zincPhosphate | Zinc-Phosphate | Corrosion inhibitor | 0–15 ppm, step 1 | 6 ppm | $2.50/day at 7 ppm ($0.0149/hour per ppm) |
| acid | Sulfuric Acid | pH adjustment (down) | 0–10 ppm, step 0.5 | linear/unbounded | $1.20/day at 3 ppm ($0.0167/hour per ppm) |
| caustic | Caustic Soda (NaOH) | pH adjustment (up) | 0–10 ppm, step 0.5 | linear/unbounded | $1.50/day at 3 ppm ($0.0208/hour per ppm) |

Ramp-up: continuous compounds take 2 scenario-hours to reach full effect when enabled; 4 hours to decay to zero when disabled. This is a pedagogically important lag: players must anticipate chemistry, not react at last second.

### Slug compounds (manual or scheduled, exponential decay pulse)

| Key | Name | Type | Half-life | Cost per application | Schedule options |
|---|---|---|---|---|---|
| bleach | Sodium Hypochlorite | Oxidizing biocide | 6 hours | $45 | Manual / Daily / Every 3 days / Weekly |
| isothiazolinone | Isothiazolinone | Non-ox biocide | 36 hours | $165 | Manual / Weekly / Every 2 weeks |

Slug application adds a pulse with defined strength; effect decays as `strength * 0.5^(age / halfLifeMinutes)`. Pulses expire at strength < 0.01 (about 6.64 half-lives). Multiple unexpired pulses stack.

Bleach pulse strength: 2.0 (maps directly to `chlorine` readout).
Isothiazolinone pulse strength: 50 (tracked but used only for biofilm reduction on application).

---

## 3. Chemistry readouts and thresholds

Twelve tracked parameters. The `good` range is the green zone; the `severe` threshold is `good edge +/- 25% of good span`.

| Key | Label | Unit | Good range | Severe trigger (warn at 25%, severe at 40%) |
|---|---|---|---|---|
| conductivity | Conductivity | µS/cm | 800–1700 | severe < 575 or > 2125 |
| calcium | Calcium | ppm | 180–380 | severe < 130 or > 430 |
| alkalinity | Alkalinity | ppm | 150–320 | severe < 107.5 or > 362.5 |
| pH | pH | | 7.4–8.4 | severe < 7.15 or > 8.65 |
| chlorine | Free Cl | ppm | 0.5–1.8 | severe < 0.175 or > 2.125 |
| lsi | LSI | | -0.5 to +0.5 | severe < -0.75 or > +0.75 |
| coc | Cycles (CoC) | | 2.5–4.0 | severe < 2.12 or > 4.38 |
| approach | Approach temp | °F | 9–13 | severe < 8 or > 14 |
| scale | Scale fouling | % | 0–25 | severe > 31.25 |
| biofilm | Biofilm | % | 0–30 | severe > 37.5 |
| corrosion | Corrosion | % | 0–20 | severe > 25 |
| chemCost | Chem cost | $ | 0–12000 | severe > 15000 |

The right-panel alerts use a looser threshold (40% outside good range vs. 25%) and display up to 3 alerts sorted severe-first.

---

## 4. Simulation physics (boundary-relevant formulas)

This is the math that must stay pure when ported. It belongs in the calculator side, not the game layer.

**Time system:**
- 1 real second at 1× speed = 12 scenario-minutes
- Players can switch between 1×, 4×, 16× speed
- All rates are per scenario-hour (dtHours)

**LSI (Langelier Saturation Index):**
```
pHs = 11.5 - 0.5 * log10(max(50, calcium)) - 0.5 * log10(max(40, alkalinity)) + tempFactor
tempFactor = 0.1 * (approach / 10)
lsi = pH - pHs
```
LSI drives both scale fouling (lsi > 0 accumulates scale) and corrosion (lsi < -1.0 multiplies corrosion by 2).

**Conductivity and CoC:**
- Conductivity climbs toward 1800 µS/cm setpoint (evaporation/concentration), decays with blowdown
- CoC lags toward conductivity / makeupCond with a 0.01/hour filter
- Calcium and alkalinity lag toward makeupConcentration * CoC

**Scale fouling:**
```
scaleRate = lsi * 0.024 dtHours (if lsi > 0)
scaleRate *= 2.5 (if lsi > 1)
scaleRate *= (1 - min(1, phosphonateEffective/10) * 0.85)
```
Scale only accumulates, never reverses. This is the central design constraint of the module.

**Biofilm:**
```
growthRate = 0.014 dtHours
growthRate *= 2.5 (if chlorine < 0.3)
```
Bleach application: `biofilm -= 25 * (1 - bleachResistance)`
Isothiazolinone application: `biofilm -= 35`

**Corrosion:**
```
corrosionRate = 0.006 dtHours * (1 - zincEffect * 0.9)
corrosionRate *= 4 (if pH < 7.0)
corrosionRate *= 1.5 (if chlorine > 2.0)
corrosionRate *= 2 (if lsi < -1.0)
```
Corrosion only accumulates, never reverses. Corrosion and scale are the two terminal failure states.

**Approach temperature:**
```
targetApproach = 10 + (scale/100)*8 + (biofilm/100)*4
```
Approach lags toward target. This is the only output the player can see on the SVG schematic that is a direct consequence of both scale and biofilm.

---

## 5. Six scenarios

All scenarios run for 90 scenario-days. No scenario ends early on failure; the player runs to completion and gets a win/lose verdict.

| # | Name | Kicker | Win condition | Notable mechanics |
|---|---|---|---|---|
| 1 | Clean Baseline | Day 1 of a clean tower | scale < 15% AND biofilm < 25% AND corrosion < 15% AND chemCost < $12k | Starter scenario; all hint popovers show typical doses |
| 2 | Inherited Fouled | Previous operator left a mess | biofilm < 30% AND corrosion < 25% | Starts with scale=45%, biofilm=60%, corrosion=12% |
| 3 | Hard Water Shift | Mid-scenario makeup change | scale < 35% | Makeup water hardness doubles at Day 30, reverts at Day 60 |
| 4 | Biocide Resistance | Hidden problem in the program | biofilm < 20% | bleachResistance=0.6 (bleach only 40% effective until iso is dosed) |
| 5 | Cost Optimization | Trim the program 25% | chemCost < $9k AND scale < 25% AND biofilm < 30% AND corrosion < 20% | Multi-objective; requires compound triage |
| 6 | Corrosive Makeup | Soft acidic water, LSI deeply negative | corrosion < 25% AND scale < 25% | Starts pH=7.0, calcium=90 ppm, alkalinity=60 ppm |

**Initial state shape per scenario:**
```
conductivity, calcium, alkalinity, pH, chlorine, scale, biofilm, corrosion, approach, chemCost,
makeupCa, makeupAlk, makeupCond,
bleachResistance (optional, default 0),
targetCost (optional, Scenario 5 only)
```

**Scenario events shape (Scenario 3 only):**
```
{ day: number, action: function(state), message: string, _fired: bool }
```

---

## 6. Advisory and smart hint system

**Left panel advisory** (priority-ordered, overrides rotating factoids):
1. LSI < -1.2 (severe): corrosive attack, add caustic and zinc-phosphate
2. LSI > 1.8 (warn): heavy scale risk, add acid, verify phosphonate
3. pH < 6.8 (severe): accelerating corrosion, add caustic now
4. pH > 9.1 (warn): chlorine deactivation and precipitation risk, add acid
5. Biofilm > 35% (warn): possible resistance, consider isothiazolinone
6. Scale > 30% (warn): irreversible fouling risk, add phosphonate
7. Corrosion > 28% (warn): irreversible damage, enable zinc-phosphate

If no advisory is active, the panel cycles through 10 chemistry factoids on an 18-second real-time clock.

**Smart hint banner** (separate from advisory, floating one-line nudge):
14-node priority chain. Key branches:
- LSI severe (negative): add caustic
- LSI severe (positive): add acid
- pH out of bounds (sub-branch on which correction to apply)
- Biofilm > 50% (sub-branch: if bleachResistance > 0.3, use iso; else use bleach)
- Low chlorine + high biofilm: dose bleach
- Scale > 30% + no phosphonate
- Corrosion > 20% + no zinc-phosphate
- Scenario 5 cost pacing check
- Housekeeping nudges (no scale inhibitor running, no corrosion inhibitor running, biocide on manual)
- Default: "System running well"

---

## 7. Design patterns relevant to the game project

**Consequence is the reward.** There is no score ticker, no stars, no progress bar during play. The only feedback is watching the chemistry readouts respond (or not) to treatment decisions. Win/lose is revealed at 90 days.

**The system is the teacher.** Advisory text and smart hints deliver the pedagogy inline; there is no tutorial layer. This principle should carry forward to all modules.

**Approach temperature as lagging indicator.** The schematic shows approach temp changing as scale and biofilm build. This is the one output the player can observe that is a direct consequence of both damage modes. It creates a pedagogically important delay between treatment and visible effect.

**Irreversibility.** Scale and corrosion never reverse. This is the highest-stakes design decision: once the player lets these accumulate past a threshold, there is no recovery. The scenario win conditions are calibrated against this.

**Ramp-up lag on continuous compounds.** Players cannot instantly fix a bad chemistry trend. The 2-hour ramp-up for continuous compounds means they must anticipate problems several scenario-hours before they become severe. This is realistic and pedagogically important.

**Biocide resistance mechanic.** Scenario 4 hides a bleachResistance flag that the player must discover through observation (bleach doses are not reducing biofilm as expected). The solution (isothiazolinone) both reduces biofilm and lowers the resistance flag. This is a diagnosis-before-treatment mechanic that would generalize well to other failure modes.

---

## 8. Math/game boundary as it exists in the prototype

The prototype does not have a boundary. Everything is in one file. For the port, the boundary should be drawn as follows:

**Calculator side (stays pure, tested with fixtures):**
- All formulas in section 4 above
- Compound definitions (dose ranges, cost formulas, half-lives, saturation points)
- Readout good ranges and severe thresholds
- LSI calculation
- CoC and concentration calculations
- Compound effect functions (how dose maps to chemistry change rate)

**Game layer side (lives here in Blueprint Operator Game):**
- Scenario definitions (initial state, win condition, events)
- Time system and speed controls
- Slug scheduling and pulse tracking
- Trend arrows and rate computation
- Advisory priority chain
- Smart hint priority chain
- Readout bar rendering and color states
- SVG schematic and animation
- Review modal and win/lose verdict rendering
- Compound ramp-up state (this is game pacing, not chemistry math)

**Boundary surface (what the game layer subscribes to):**

Inputs the game layer sends to the calculator each tick:
- phosphonateEffective, zincEffective, acidEffect, causticEffect (continuous compound doses, post-ramp)
- chlorine (from pulse decay, tracked by game layer)
- makeupCa, makeupAlk, makeupCond (scenario parameters, can change via events)
- current state: conductivity, calcium, alkalinity, pH, scale, biofilm, corrosion, approach, coc

Outputs the calculator returns each tick (delta values to apply):
- dConductivity, dCalcium, dAlkalinity, dpH
- newLSI (recomputed from current state)
- dScale, dBiofilm, dCorrosion
- newApproach (target, lagged by game layer)
- dChemCost

This is the interface the `game-layer-architect` skill needs to formalize before the cooling tower port begins.

---

## 9. Open questions for the port (Phase 5)

- The prototype has 6 scenarios covering the most important cooling tower failure modes. Are these the right 6, or does Connor's course material suggest different emphasis?
- The win conditions are purely threshold-based (final state at day 90). A scoring rubric that rewards better-than-minimum performance would add replayability. What does a scoring rubric look like for cooling tower?
- The prototype's approach temperature is the only schematic readout. Are there other observable indicators the schematic should show (pump pressure, fill fouling, drift eliminator status)?
- Bleach resistance is a hidden mechanic revealed only by observation. This is good. Are there other hidden scenario flags worth generalizing (e.g., a calcium/alkalinity imbalance flag that prevents phosphonate from working at full efficiency)?
- The prototype has no mobile/tablet layout. The game project may need to decide whether cooling tower is desktop-only or responsive.
