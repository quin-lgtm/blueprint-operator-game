# ROADMAP.md, Blueprint Operator Game

Phased plan. No dates. Each phase has a clear exit criterion so it's obvious when the next phase starts.

## Phase 0, Foundation (current)

Scaffold the project so the sibling chat and future sessions have something concrete to align to.

Exit: README, CLAUDE.md, PLANNING.md, ROADMAP.md, handoff.md all present. Research doc filed under docs/. Sibling-chat handoff prompt drafted.

## Phase 1, Game-layer architecture

Write the `game-layer-architect` skill. Lock the math/game boundary, state library choice, event flow, failure mode expression. Update PLANNING.md sections 1 and 2.

Exit: PLANNING.md sections 1 and 2 have decisions, not stubs. The skill exists and is usable.

## Phase 2, Boiler MVP

First playable scenario. Subscribes to the BlueprintWater boiler calculator. One scenario, one win condition, basic juice (gauge needle whip, ZzFX alarm, one celebratory state).

Exit: a stranger can load the page, play the scenario, win or fail, and want to try again.

## Phase 3, Scenario schema lock + author skill

Lock the scenario JSON schema. Write the `boiler-scenario-author` and `scenario-fixture-builder` skills. Author 5+ boiler scenarios that all pass `verify-calculator-math` fixtures.

Exit: scenario count > 5, all with passing fixtures, all authored through the skill workflow.

## Phase 4, Voice + juice pass

Write the `blueprint-game-voice` and `game-juice-audit` skills. Run the juice audit on the boiler MVP. Tighten copy across all surfaces.

Exit: every meaningful state change has a visual or audio response. Copy reads as operator-manual-meets-arcade, not generic.

## Phase 5, Cooling tower port

When Connor delivers the cooling tower Excel to BlueprintWater and the calculator ships locked, port it as a game module here. Author scenario stubs at the same time.

Exit: cooling tower module playable, scenarios shipped.

## Phase 6, Water softener port

Same pattern as cooling tower.

Exit: softener module playable, scenarios shipped.

## Phase 7, Scoring + progression

Save state with Dexie (or whatever PLANNING.md §1 locks). Leaderboard via Supabase. Achievement system. Onboarding flow.

Exit: a returning player has a reason to come back. Streaks, best scores, unlocked scenarios visible.

## Phase 8, Audience expansion

Marketing surfaces, embed mode for the BlueprintWater team-license page, demo scenarios that drive book sales. Coordinate with BlueprintWater commercial roadmap.

Exit: measurable lift in BlueprintWater book/seat conversions traceable to game play sessions.
