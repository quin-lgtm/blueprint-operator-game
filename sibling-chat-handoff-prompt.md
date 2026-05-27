# Handoff prompt for the BlueprintWater Cowork chat

Paste the section below into the BlueprintWater chat. It tells that chat about this folder and asks it for the calculator-side counterparts to the foundation work that just got scaffolded here.

---

Context shift. There is a sibling project at `~/Desktop/Cowork/Blueprint Operator Game`. It is the dedicated home for the playable game version of the field calculators, starting with the boiler (Chapter 13). Future modules: cooling tower (Chapter 12), water softener (Chapter 8), and any other system the book teaches.

The two projects are intentionally linked. This project (BlueprintWater) owns the calculator math and Connor's review process. The sibling project owns the game layer (scenarios, scoring, failure modes, addictive feedback loop) that wraps the math without polluting it.

The sibling folder now has its foundation scaffolded:

- `README.md`: what the project is, how it relates to this one.
- `CLAUDE.md`: project rules, math/game boundary, voice, handoff protocol.
- `PLANNING.md`: stack decisions and game-layer architecture (skeletal, decisions deferred).
- `ROADMAP.md`: phased plan from foundation through multi-module.
- `handoff.md`: rolling session log.
- `docs/research-deep-dive.md`: full toolkit research (browser frameworks, HUD libs, juice, AI scenario generation, educational sim patterns). This is the tooling source of truth until PLANNING.md replaces it section by section.

Read all six before responding.

## What I need from you (this chat)

A short status doc, written into this folder's `handoff.md` as the latest entry. Four sections:

**1. Open calculator work in this chat.** List every calculator currently in flight here: which ones are shipped and locked, which are in review with Connor, which are blocked, which still need to be ported from Excel. Mark each as "game-ready" or "not yet game-ready" (game-ready means formulas locked, fixtures passing, no pending UI changes that would shift the scenario schema).

**2. Boundary touchpoints.** For every calculator that is shipped or close to shipping, list the boundary surface the game layer will subscribe to: input slider ranges, derived outputs the game needs, failure thresholds the math already exposes. Be specific. If a calculator's compute function returns a flat object today but the game would want intermediate values, flag it.

**3. Scenario-affecting changes in flight.** Any open work in this chat that would change slider ranges, add inputs, change result shapes, or introduce new failure thresholds. These propagate to the sibling project's scenario schema and need to be flagged before that schema gets locked.

**4. Sequencing.** Given Phase 0/1/2 of the sibling project's ROADMAP.md (foundation → game-layer-architect skill → boiler MVP), what calculator work in this chat should be sequenced first, and what can wait. Specifically: is the boiler calculator close enough to locked that the sibling chat can start building the game layer against it, or does it need another round with Connor first?

## What you do NOT need to do

- Do not propose merging the folders. They stay separate by design.
- Do not propose moving game logic into the calculator JSX. The boundary is the architecture.
- Do not draft the scenario schema. That happens in the sibling project after `game-layer-architect` is written.

## Format

Write the response directly into `handoff.md` at `~/Desktop/Cowork/BlueprintWater/handoff.md` as a new "Latest Entry" dated today, label `(Cowork)`. Move the previous Latest Entry into Archive first per the global handoff protocol. If `handoff.md` does not exist there yet, create it silently using the standard template.

After writing the handoff entry, give me a one-paragraph summary of what you wrote, and flag any of the four sections where you had to guess instead of answering from the actual state of the code.
