# CLAUDE.md, Blueprint Operator Game

Project-specific rules for Claude when working in this folder. Read [README.md](README.md) for context, then this file before doing anything.

## The math/game boundary (the most important rule)

Calculator math lives in the sibling BlueprintWater project. Game state, scenarios, scoring, failure modes, and presentation live here. Decisions:

- Where game state lives (Zustand vs XState vs hybrid): TBD, see [PLANNING.md](PLANNING.md).
- How sliders emit events vs. directly mutating state: TBD.
- How gauges subscribe to derived state: TBD.
- How failure modes get expressed (statechart, predicate functions, both): TBD.

Until the `game-layer-architect` skill is written, keep anything ambiguous on the math side. The math side is reversible. Game-shaped logic baked into the calculator JSX is not.

## Voice

Game surfaces use the `blueprint-game-voice` rulebook (TBD, lives at .claude/skills/blueprint-game-voice). Distinct from BlueprintWater's straight technical voice. Operator manual meets arcade. Apply to button labels, result summaries, error states, tooltips, scenario flavor text.

Prose meant for humans (README, planning docs, commit messages) follows the global `plainspoken` skill.

## Design language

Inherited from BlueprintWater. Blueprint navy, white technical line work, schematic diagrams. No new palette in this project. If a game-specific accent color is needed (e.g., red for fault states), it gets proposed in PLANNING.md and locked there.

No em dashes, en dashes, or hyphens as punctuation in any prose. Commas, periods, semicolons, colons, parentheses only.

## Five planned skills

These will live under `.claude/skills/` once written. Order matters:

1. `game-layer-architect`: defines the math/game boundary, state library choice, event flow, failure mode expression. First real engineering work.
2. `blueprint-game-voice`: tone rulebook for game surfaces.
3. `boiler-scenario-author`: generates scenarios that conform to the locked schema.
4. `scenario-fixture-builder`: companion to BlueprintWater's `verify-calculator-math`. Takes a scenario JSON and generates expected-outcome fixtures.
5. `game-juice-audit`: reviews feedback density on any interactive surface.

## Primary skill set

`pixijs-skills` is the always-on, primary skill package for this project. Treat the 25 official PixiJS v8 skills (Application, scene graph, sprites, graphics, text, filters, mesh, custom rendering, performance, v7-to-v8 migration, and the rest) as the first place to look any time game canvas work, Pixi component design, or rendering decisions are on the table. They map directly to the three-layer rendering architecture below.

The 25 skill folders are installed project-local at `.agents/skills/pixijs-*/`, with a lockfile at `skills-lock.json` in the project root recording versions and source. The `.agents/` location is the shared cross-agent skills convention used by the official `skills` CLI installer (it serves Claude Code, Cursor, Amp, Codex, and other agents from one install). Scoping the install to this project folder guarantees the PixiJS skills load in every chat opened here, independent of whatever is globally installed on the machine, and the install travels with the repo on `git clone`.

To refresh or reinstall, run `npx skills add https://github.com/pixijs/pixijs-skills` from the project root and select the 25 PixiJS skills.

## Handoff protocol

Append to [handoff.md](handoff.md) at the end of any meaningful work session, or when the user says "wrap up" / "done for now" / similar. Date format YYYY-MM-DD, label `(Cowork)`. Four fields: Changed, Blocked, Open questions, Next step. Move the previous Latest Entry into the Archive section before writing the new one.

Never ask permission to read or update handoff.md. Just do it.

## Rendering architecture

The game canvas uses a Pixi-primary three-layer model:

1. React shell: layout, routing, education rail, level select, win/fail screens.
2. Pixi rendering: all diagram drawing, gauges, pipes, and animated components via Pixi v8 and @pixi/react beta.
3. Pixi effects: bloom, particles, screen shake, and cinematic effects inside the canvas. GSAP drives tween logic for gauge needle motion and React DOM transitions.

The Zustand (or XState) store is the only bridge between layers. No game rendering in React DOM. No React state in Pixi rendering logic.

See PLANNING.md §8 for the full rationale and cross-layer communication pattern.

## Cross-project coordination

When a calculator UI change in BlueprintWater would affect the game layer (slider ranges, new inputs, changed result shapes, new failure thresholds), flag it and propagate to the scenario schema here.

When the cooling tower or softener ports happen in BlueprintWater, scenario stubs for each get authored here at the same time so module launches stay in sync across the two projects.
