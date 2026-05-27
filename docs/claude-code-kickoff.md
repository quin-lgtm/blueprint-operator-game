# Claude Code kickoff prompt, Blueprint Operator Game, Phase 1 migration

Paste the block below as the first message into Claude Code when you open this folder. It is self-contained: it briefs Claude Code on the architecture, the locked decisions, the reference material, and the Phase 1 goal so it can start the V0-to-Vite migration without re-asking foundational questions.

---

```
You are working on Blueprint Operator Game, a playable layer wrapped around the BlueprintWater field calculators. The project lives in this folder. I am the solo operator on it. You are Claude Code, the engineering side. A separate Claude in Cowork handles foundation docs, scenario authoring, voice, audits, and handoff prep, so your job here is the build itself.

Read these three foundation files in this order before doing anything else: CLAUDE.md, PLANNING.md, handoff.md. Confirm in one sentence that all three were read, then respond to the work below.

The work in this session is Phase 1: migrate the V0-built Next.js prototype at v0-source/ to a fresh Vite project that lives at the root of this folder. The V0 source is reference material only, not a base to build on. Read v0-source/ to understand the layout, panel composition, component naming, and any game logic worth extracting. Do not import from it. Do not run it. Do not preserve its Next.js patterns.

The locked stack for the new project (PLANNING.md §1):

- React 19 + TypeScript strict mode
- Vite (not Next.js)
- Tailwind CSS v4 for the React shell
- Pixi v8 + @pixi/react beta for the game canvas
- GSAP for React DOM motion, Pixi handles canvas-side motion
- Howler.js for ambient and alarms, ZzFX for procedural beeps and clicks
- Zustand or XState for state, decision deferred; for Phase 1 scaffold with Zustand and isolate the store behind a clean boundary so a later swap is cheap

The rendering architecture is Pixi-primary, three layers (CLAUDE.md, PLANNING.md §8):

1. React shell: layout, routing, education rail, level select, win/fail screens. Plain DOM, no game rendering.
2. Pixi rendering: all diagram drawing, gauges, pipes, animated components via Pixi v8 and @pixi/react beta. Mounts inside a React component.
3. Pixi effects: bloom, particles, screen shake, cinematic effects inside the canvas. GSAP drives tween logic.

The Zustand store is the only bridge between layers. No game rendering in React DOM. No React state in Pixi rendering logic.

Phase 1 deliverables in order:

1. Audit v0-source/. Read package.json, app/page.tsx, app/layout.tsx, components/game/, styles/, lib/. Write a short audit at docs/v0-audit.md listing what to carry forward (layout proportions, panel composition, component naming) and what to discard (Next.js App Router patterns, server components, next/font, next/image, the shadcn/ui wiring as configured for Next.js).
2. Scaffold a fresh Vite project at the root of this folder with the locked stack. Use Vite's react-ts template as the starting point. Keep the existing foundation files (CLAUDE.md, PLANNING.md, README.md, ROADMAP.md, handoff.md, docs/, .agents/skills/, .claude/skills/, skills-lock.json) untouched.
3. Wire Tailwind CSS v4 into the Vite project. Confirm a Tailwind class renders on a test page.
4. Install Pixi v8, @pixi/react beta, GSAP, Howler, ZzFX, Zustand. Pin versions in package.json.
5. Build a minimal scaffold of the three-layer architecture: a React shell page with a Pixi canvas mounted inside it, a Zustand store that both layers subscribe to, and one demonstration interaction (a slider in the React shell that changes a value the Pixi canvas reads from the store and renders, like a circle moving across the canvas).
6. Make sure `npm run dev` starts the local dev server and the scaffold runs.
7. Initialize Git in the project folder. Add a .gitignore covering node_modules, dist, .DS_Store, and the Vite default exclusions. Do not push to GitHub yet; that comes after Phase 1 sign-off.
8. Append a Phase 1 completion entry to handoff.md following the protocol in CLAUDE.md.

Working conventions:

- No em dashes, en dashes, or hyphens used as punctuation in any output. Commas, periods, semicolons, colons, parentheses only. Hyphens inside compound words are fine.
- Each terminal command or path I am meant to paste verbatim goes in its own single-line code block. Never combine commands.
- TypeScript strict mode throughout. No implicit any. No escape hatches.
- Pure functions for engine logic. Side effects only in hooks and effects.
- The 25 PixiJS v8 skills are installed at .agents/skills/. Use the pixijs skill first when any Pixi decision comes up; it routes to the specific skill you need.
- The 10 project-local skills are at .claude/skills/. Most relevant for Phase 1: plainspoken for any docs or commit messages, game-layer-architect when the state library boundary needs to be designed.

What is out of scope for Phase 1:

- Authoring scenarios (that lives with Cowork Claude, using the boiler-scenario-author skill)
- The compute function and chemistry math (that lives in the sibling BlueprintWater project; the port happens after the game-layer-architect skill formalizes the boundary)
- Win and fail screens
- Sound design
- The Stamp of Approval cinematic
- Connor's content review
- The full boiler diagram; for Phase 1 the canvas only needs to prove the architecture works, not render a real schematic

Start by reading the three foundation files and confirming. Then work through Phase 1 deliverables 1 through 8 in one pass without stopping for checkpoints. The handoff.md entry at the end is the deliverable that tells me what to review.
```

---

## Notes on this prompt

Phase 1 runs as one pass with no mid-flight checkpoints. The handoff.md entry Claude Code writes at the end is the artifact you review. If the v0 audit surfaces something unexpected (embedded game logic, scenario data), Claude Code captures it in the audit doc and proceeds; you can act on it after the scaffold is up.

The state library decision is intentionally pushed to Zustand for the scaffold even though PLANNING.md §1 lists it as TBD. Reasoning: Zustand is the cheaper-to-rip-out choice if `game-layer-architect` later decides on XState. XState would be harder to remove. Scaffolding with Zustand and isolating it behind a store boundary keeps the door open.

The prompt does not tell Claude Code to push to GitHub or wire Netlify. Those come after Phase 1 sign-off in a second session so you can review the scaffold before it's a public artifact.
