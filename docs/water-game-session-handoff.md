# Handoff from the Water GAME chat

Date: 2026-05-26
Written by: the cooling tower game chat (~/Desktop/Water GAME)

Paste this into the Blueprint Operator Game chat to brief it on everything that happened in the Water GAME session that affects this project.

---

## What happened in the Water GAME session

The cooling tower game at `~/Desktop/Water GAME/cooling-tower-level-4-concept.html` received a full UI polish pass (layout, type scale, viewport fit, SVG schematic fixes) and is now at a visually stable state. That work is not relevant to this folder except as a reference for what the finished game layer looks like.

The relevant work for this folder:

### 1. Cooling tower prototype was audited

A complete technical audit of the cooling tower simulation was written and filed at:

```
~/Desktop/Cowork/Blueprint Operator Game/docs/cooling-tower-prototype-audit.md
```

Read this file before doing any Phase 5 work (cooling tower port). It contains:
- All six treatment compounds with dose ranges, cost formulas, saturation points, half-lives, and color assignments
- All twelve chemistry readouts with their good ranges and severe alert thresholds (both the 25% and 40% margin variants)
- All six scenario definitions with initial state shapes and win conditions
- The full simulation physics in formula form (LSI calculation, scale/biofilm/corrosion accumulation, compound ramp-up lag)
- An explicit math/game boundary map: what belongs on the calculator side vs. what belongs here in the game layer
- Design patterns worth preserving (irreversibility of scale/corrosion, ramp-up lag as pedagogy, biocide resistance as hidden diagnostic mechanic)
- Open questions for the port (scoring rubric shape, whether the six scenarios are the right six, mobile scope)

### 2. handoff.md was updated

The handoff.md in this folder was updated with a new entry and the previous entry was archived. The current Latest Entry describes the audit and the folder merge plan.

### 3. Folder structure was clarified

The two projects (this one and the Water GAME) will live as siblings inside `~/Desktop/Cowork/`. Neither absorbs the other. Structure:

```
~/Desktop/Cowork/
├── Blueprint Operator Game/    (this folder, boiler game, game architecture)
└── Water GAME/                 (cooling tower prototype, stays intact)
```

The Water GAME folder does not move until Phase 5. Until then it is a read-only reference. The audit doc in this folder's docs/ is the coordination artifact.

### 4. Global commands were wired up

Eleven skill commands were registered globally at `~/.claude/commands/`. They now appear in the /commands menu in every project, including this one. The skills themselves live at `~/.claude/skills/`. Relevant to this project:

- `/role-foundation-builder` — already used to scaffold this folder's foundation
- `/portfolio-orchestrator` — runs the full pipeline across projects
- `/insights` — generates a session analysis report from `~/.claude/projects/` transcript data

The `insights` skill was written fresh this session. Its SKILL.md is at `~/.claude/skills/insights/SKILL.md`.

---

## What this chat needs to do next

Nothing urgent. The audit is filed. The handoff is current. This folder is in Phase 0 (complete) and ready to start Phase 1 whenever the `game-layer-architect` skill gets written.

The one pending action: the sibling-chat handoff prompt at `~/Desktop/Cowork/Blueprint Operator Game/sibling-chat-handoff-prompt.md` still needs to be sent into the BlueprintWater Cowork chat (the calculator project) to get the boiler calculator status report. That chat lives at a separate session against the BlueprintWater project. Send it there before starting `game-layer-architect`, since the boiler calculator's locked-or-not status affects Phase 2 sequencing.

---

## File map for this folder

```
~/Desktop/Cowork/Blueprint Operator Game/
├── README.md                          what this project is
├── CLAUDE.md                          project rules for Claude sessions
├── PLANNING.md                        stack and architecture decisions (mostly stubs)
├── ROADMAP.md                         phases 0 through 8
├── handoff.md                         rolling session log (read this first)
├── sibling-chat-handoff-prompt.md     prompt to paste into BlueprintWater Cowork chat
└── docs/
    ├── research-deep-dive.md          tooling research (frameworks, HUD libs, juice, AI)
    ├── cooling-tower-prototype-audit.md    ← NEW: full boundary surface for Phase 5
    └── water-game-session-handoff.md  ← this file
```

## File map for the sibling project

```
~/Desktop/Water GAME/
└── cooling-tower-level-4-concept.html    single-file prototype, all math + game + UI
```

No other files in that folder that are relevant to this project. The prototype is self-contained.
