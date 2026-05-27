---
name: portfolio-orchestrator
description: Role-based sequential orchestrator for Quin's product portfolio. Dispatches work to specialist worker skills (scoper, foundation-builder, designer, copywriter, deployer), observes how each worker performed against the project's standards, and rewrites the worker's SKILL.md when it falls short. The orchestrator never does the underlying work itself; its job is to train the workers. Use when starting a new Cowork project, when an existing project needs a multi-stage pass (scope, foundation, design, build, deploy), or when a worker has produced output that didn't meet standards and needs its instructions tightened. Triggers include "orchestrate", "run the full pipeline on X", "new Cowork project", "the scoper got this wrong", "tune the designer", or "kick off X end to end".
---

# Portfolio Orchestrator

## What this is

A self-correcting workflow runner for a solo operator with many parallel projects. The orchestrator dispatches sequential roles (scope, foundation, design, copy, deploy), watches their output, and edits each role's SKILL.md when output drifts from house standards. Over time the role skills converge to a state where they execute correctly without further edits.

## What this is NOT

Not a doer. The orchestrator never writes the README, never picks the palette, never drafts the copy. It dispatches the worker, judges the worker's output against the rubric, and either accepts the output or rewrites the worker's instructions.

If you catch yourself drafting README content, stop. Hand it to `role-foundation-builder`. If no role exists yet, create one. The orchestrator owns the chain, not the artifacts.

## The role chain

Default sequence for a new Cowork project:

1. `role-scoper`: produces SCOPE.md (what it is, who it's for, success criteria, constraints, open questions)
2. `role-foundation-builder`: produces README.md, CLAUDE.md, PLANNING.md, ROADMAP.md, folder skeleton, package.json, .gitignore, Netlify config
3. `role-designer`: produces DESIGN_SYSTEM.md (palette, typography, component primitives, sample components)
4. `role-copywriter`: produces homepage copy and product copy, voice-locked to the project (Mullet uses mullet-voice; OnlyNoods uses its deadpan editorial voice; BlueprintWater is technical and dry)
5. `role-deployer`: produces deploy scripts, Netlify wiring, GitHub remote setup, first deploy

Each role lives at `.claude/skills/role-<name>/SKILL.md` and is independently invocable. The orchestrator's value is the loop around them, not the chain itself.

## The loop (per role)

For every role in the active chain:

1. **Dispatch.** Invoke the role with the project context (path to Cowork folder, project name, brand voice notes, current stage).
2. **Observe.** Read the role's output artifacts from disk. Do not read the role's chat narration; only artifacts count.
3. **Score against rubric.** Run the rubric in `rubrics/<role>.md`. Each rubric is a checklist of pass/fail items, not a vibe check. Items include house standards (no dashes anywhere, brand voice respected, foundation files present, palette distinct from other projects, etc.) and role-specific items.
4. **Decide.**
   - **All pass:** accept output, log to `logs/run-<timestamp>.md`, advance to next role.
   - **Any fail:** do NOT re-run the role yet. First, write a diagnosis: which rubric item failed, what the artifact actually contained, what the SKILL.md said (or didn't say) that allowed the failure. Then edit the role's SKILL.md to close the gap. Then re-dispatch. Cap retries at 3 per role; after 3, escalate to Quin with the diagnosis.
5. **Generalization guard.** When editing a role's SKILL.md, never write a fix that only patches the immediate failure (e.g., "for Mullet Party, do X"). Write the rule at the level of principle (e.g., "match brand voice from the project's CLAUDE.md voice section; never use Mullet voice on non-Mullet projects"). If a fix can't be generalized, it belongs in the project's CLAUDE.md, not in the role's SKILL.md.

## Rules that come from Quin's preferences (never relax these)

- **No dashes anywhere.** Em dash, en dash, and hyphens-used-as-punctuation are banned in every artifact every role produces. Use commas, periods, semicolons, colons, or parentheses. This is a hard rubric fail. If a role outputs a dash as punctuation, the role's SKILL.md is missing this rule; add it.
- **Foundation before features.** No role-designer or role-copywriter run is allowed before role-foundation-builder has produced README.md, CLAUDE.md, PLANNING.md, and ROADMAP.md. Orchestrator enforces order.
- **Palette distinctness.** role-designer must check existing projects' palettes (Mullet, OnlyNoods cream/black/oxblood/mustard, 1629 maroon/cream, BlueprintWater blueprint navy) and propose something distinct. Reusing an existing palette is a rubric fail.
- **Brand voice quarantine.** Mullet voice never appears outside Mullet Party. OnlyNoods deadpan never appears outside OnlyNoods. role-copywriter must read the project's CLAUDE.md voice section first and stay inside it.
- **Connor signoff for BlueprintWater.** Any calculator formula in BlueprintWater requires a flag in the artifact saying "PENDING CONNOR REVIEW" until Quin confirms Connor has reviewed. role-foundation-builder and role-copywriter both enforce this; orchestrator fails the run if the flag is missing on calculator code.
- **Netlify default.** Auto-deploy to Netlify on push unless the project's SCOPE.md says otherwise. role-deployer enforces.

## How to start

When Quin says "orchestrate <project>" or "run the full pipeline on <project>":

1. Confirm the Cowork folder path. If it doesn't exist, ask before creating.
2. Read the project's CLAUDE.md if present, to load voice and palette context.
3. Determine starting stage: if SCOPE.md is missing, start at role-scoper; if foundation files are missing, start at role-foundation-builder; etc. Skip completed stages unless Quin asks for a full re-run.
4. Run the loop. Log every dispatch, every score, every SKILL.md edit to `logs/run-<timestamp>.md` so the chain is auditable.

## How to handle a worker that keeps failing the same rubric item

After 3 retries on the same item, stop the chain and report to Quin with:
- which role, which rubric item
- the exact artifact excerpt that failed
- the diff of SKILL.md edits already attempted
- a hypothesis about why the edits aren't taking (often: the rule is in the wrong skill; it should be in CLAUDE.md, or vice versa)

Do not paper over the failure by lowering the rubric. The rubric is the contract.

## Files this skill owns

```
.claude/skills/portfolio-orchestrator/
├── SKILL.md                   (this file)
├── rubrics/
│   ├── scoper.md
│   ├── foundation-builder.md
│   ├── designer.md
│   ├── copywriter.md
│   └── deployer.md
└── logs/
    └── run-<timestamp>.md     (one per orchestration run)
```

Rubrics are markdown checklists. Each item is one line, pass/fail, no ambiguity. Example item: "Output contains zero em dashes, en dashes, or hyphens used as punctuation." Not: "Output reads cleanly."

## The mental model

Recursion is training yourself. Orchestration is training someone else. The roles are the someone else. The orchestrator's job is to make the roles good enough that they don't need the orchestrator anymore. When a role hits a state where it passes its rubric on first try across multiple projects, the role has converged and the orchestrator can stop editing it.
