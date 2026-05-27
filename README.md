# Blueprint Operator Game

Live at https://blueprint-operator-game.netlify.app (Phase 1 scaffold; the playable boiler module lands in Phase 2).

The playable game layer for the BlueprintWater field calculators. Players take over industrial plants in broken states and use real chemistry sliders to recover the system without crossing failure thresholds. Water treatment as a game.

Starting module: boiler (Chapter 13 of The Blueprint of Water). Future modules: cooling tower (Chapter 12), water softener (Chapter 8), and any other system the textbook teaches, each as its own playable module.

## Two projects, one universe

This project is the sibling of **BlueprintWater** (~/Desktop/Cowork/BlueprintWater).

- **BlueprintWater** owns the calculator math and Connor's review process. Formulas live there. Tests live there. The math stays pure.
- **Blueprint Operator Game** owns the game layer (scenarios, scoring, failure modes, addictive feedback loop) that wraps the math without polluting it.

The calculator page at https://blueprintofwater.netlify.app/field-calculators is the visual foundation. Same palette, same typography, same schematic treatment. The game inherits the design language wholesale.

## Status

Phase 1 complete. The Vite scaffold is live, the three-layer rendering architecture is verified end-to-end, and the cross-layer store contract is isolated cleanly. Phase 2 begins with the `game-layer-architect` skill formalizing the store, then the BoilerSchematic Pixi rebuild on top of it.

See [handoff.md](handoff.md) for the most recent session log.

## Stack

Locked in [PLANNING.md §1](PLANNING.md). React 19 + TypeScript + Vite + Tailwind v4 + Pixi v8 + @pixi/react v8 + GSAP + Howler.js + ZzFX, with Zustand for Phase 1 (XState v5 stays a candidate behind the store boundary).

## Rendering architecture

Three layers, all routed through a single Zustand store. See [CLAUDE.md](CLAUDE.md) and [PLANNING.md §8](PLANNING.md).

1. **React shell** (DOM): layout, education rail, controls sidebar, status line, briefing, win/fail screens.
2. **Pixi rendering** (canvas): the interactive schematic, gauges, pipes, vessels, components.
3. **Pixi effects** (canvas): bloom, particles, fluid, flame, alarm bloom, screen shake.

No React DOM in the canvas. No Pixi in the shell. The store is the only bridge.

## Run it

```
npm install
```

```
npm run dev
```

Opens at http://localhost:5173. The Phase 1 scaffold ships one demo slider in the controls sidebar that drives a copper circle on the Pixi canvas, end-to-end through the store. This is the proof of architecture; the real boiler module gets built on top of it in Phase 2.

```
npm run build
```

```
npm run typecheck
```

## Project layout

```
Blueprint Operator Game/
├── README.md                 this file
├── CLAUDE.md                 project rules for Claude
├── PLANNING.md               stack and architecture decisions
├── ROADMAP.md                phased plan, foundation through multi-module
├── handoff.md                rolling session log
├── index.html                Vite entry HTML
├── package.json              dependencies and scripts
├── vite.config.ts            Vite + Tailwind v4 + React plugin
├── tsconfig.json             project references
├── tsconfig.app.json         app TS config, strict mode
├── tsconfig.node.json        node-side TS config (Vite config etc.)
├── src/
│   ├── main.tsx              React root
│   ├── App.tsx               top-level routing (single page for now)
│   ├── index.css             Tailwind v4 entry, @theme tokens, @utility helpers
│   ├── pages/
│   │   └── BoilerGame.tsx    three-column layout matching v0-source proportions
│   ├── components/
│   │   ├── shell/            Layer 1, React DOM
│   │   │   ├── TopBar.tsx
│   │   │   ├── BriefingStrip.tsx
│   │   │   ├── EducationRail.tsx
│   │   │   ├── ControlsSidebar.tsx
│   │   │   ├── StatusLine.tsx
│   │   │   ├── HealthBar.tsx
│   │   │   └── CampaignStrip.tsx
│   │   └── canvas/           Layer 2 + 3, Pixi
│   │       ├── GameCanvas.tsx
│   │       └── DemoCircle.tsx
│   ├── store/
│   │   └── gameStore.ts      Zustand, the cross-layer bridge
│   └── types/                ambient type declarations
├── docs/
│   ├── research-deep-dive.md          tooling research, source of truth until PLANNING.md supersedes it
│   ├── v0-audit.md                    what carries forward from v0-source, what gets discarded
│   ├── cooling-tower-prototype-audit.md
│   └── water-game-session-handoff.md
├── v0-source/                the Next.js V0 prototype, reference only
├── .agents/skills/           25 official PixiJS v8 skills, installed via `npx skills add`
├── .claude/skills/           10 project-local skills (voice, scenarios, architecture, audit)
└── skills-lock.json          skills lockfile
```

## Skills

Two installation locations.

**Project-local** at `.claude/skills/`: blueprint-game-voice, boiler-scenario-author, game-juice-audit, game-layer-architect, plainspoken, port-excel-calculator, portfolio-orchestrator, scenario-fixture-builder, spine-review, verify-calculator-math.

**Pixi v8** at `.agents/skills/pixijs-*/`: 25 official skills from the PixiJS team. Refresh with:

```
npx skills add https://github.com/pixijs/pixijs-skills
```

## Deploy

Auto-deploys to Netlify on push to `main`. Same pattern as the rest of the portfolio. See [PLANNING.md §6](PLANNING.md) for the remaining hosting decisions (subdomain vs standalone, shared vs separate Supabase).

## Reading order for a new chat

Per [CLAUDE.md](CLAUDE.md):

1. CLAUDE.md
2. PLANNING.md
3. handoff.md

Confirm in one sentence that all three were read, then respond to the prompt.
