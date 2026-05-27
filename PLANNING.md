# PLANNING.md, Blueprint Operator Game

Decisions get made here. Section headers are stubs until the `game-layer-architect` skill (or a focused decision session) fills them in. Every section points to the relevant slice of [docs/research-deep-dive.md](docs/research-deep-dive.md) so the research stays the source of truth until it gets superseded section by section.

## 1. Stack

Status: locked for core rendering and build tooling. Remaining TBDs noted below.

Locked: React 19 + TypeScript + Vite + Tailwind v4 + Pixi v8 + @pixi/react v8 (graduated from beta) + GSAP + Howler.js + ZzFX. Supersedes the vanilla HTML/JS default from the research deep-dive.

- State library: Zustand for Phase 1 scaffold, behind a clean store boundary so XState v5 can swap in if the `game-layer-architect` skill determines statecharts are the better fit for "scaling, fouling, trip" failure chains. The Phase 1 commit pins `zustand ^5.0.2`. See research §3.
- Gauge library: resolved by Pixi-primary rendering. Canvas-based gauges rendered in Pixi; no third-party gauge library needed. See §8.
- Tween/juice: GSAP (locked). See research §3.
- Sound: Howler.js for ambient + alarms, ZzFX for procedural beeps/clicks (both locked). See research §4.
- Particles/confetti: Pixi v8 particles (no separate library needed). See research §4.
- Save state: TBD. Dexie.js (IndexedDB) likely once scenario library grows; localStorage fine for MVP. See research §5.
- Analytics: PostHog leaning yes. See research §10.

## 2. Game-layer architecture

Status: undecided. The `game-layer-architect` skill formalizes this.

Open questions:

- Where exactly does state live? Single store, multiple stores keyed by module, statechart per module?
- How do sliders emit events? Direct setState, action creators, statechart events?
- How do gauges subscribe to derived state? Selectors, signals, observable pattern?
- How are failure modes expressed? Pure predicate functions over state, statechart states with guards, both?
- How does scenario JSON load into state? Initial conditions only, or full scripted timeline?

## 3. Scenario schema

Status: undecided.

The schema is the contract between this project and BlueprintWater's `verify-calculator-math` fixtures. It needs to be locked before `boiler-scenario-author` and `scenario-fixture-builder` are written.

Open questions:

- Required fields: initial state, allowed actions, win conditions, fail conditions, scoring rubric.
- Optional fields: time pressure, hint reveal triggers, narrative beats.
- Versioning: how schema changes propagate to existing scenarios without breaking fixtures.

## 4. Juice budget

Status: undecided.

The `game-juice-audit` skill will set the bar. Default principle from research: every meaningful state change needs a visual or audio response. Section §4 of the research doc lists tools.

Open questions:

- Frame budget per interaction (60fps target).
- Sound-on-by-default vs. opt-in.
- Haptics for mobile (Vibration API, see research §4).
- Screen shake/flash thresholds (when to escalate from gauge needle whip to full-screen flash).

## 5. Observability

Status: undecided.

Open questions:

- What events get tracked (scenario_started, boiler_tripped, conductivity_pinned, etc.).
- Funnel definitions for measuring the addiction loop.
- Session replay yes/no (PostHog supports it, see research §10).

## 6. Hosting

Auto-deploy to Netlify on commit, per global project preferences. Same pattern as BlueprintWater.

Open questions:

- Single Netlify site or subdomain off blueprintofwater.netlify.app.
- Shared Supabase project with BlueprintWater or separate.

## 7. Cross-project contract with BlueprintWater

Status: in force.

- Calculator math stays pure in BlueprintWater. No game logic in calculator JSX.
- This project subscribes to derived state from the calculators; it does not mutate calculator internals.
- Slider ranges, new inputs, result shape changes, and new failure thresholds in BlueprintWater calculators propagate to the scenario schema here.
- When cooling tower or softener ports happen in BlueprintWater, scenario stubs get authored here at the same time.

## 8. Rendering architecture

Status: locked.

Pixi-primary, three-layer model.

**Layer 1: React shell.** Routing, layout, scenario loading, education rail, level select, win/fail screens. Standard React 19 components. Tailwind v4 for styling. No game rendering here.

**Layer 2: Pixi rendering.** The game canvas mounts inside a React component via @pixi/react beta. All diagram drawing, gauge needles, pipe flow, vessel states, and animated components render in Pixi v8. The canvas fills its container; layout is React's concern.

**Layer 3: Pixi effects.** Bloom, particles, screen shake, and cinematic effects run entirely within the canvas layer. GSAP drives tween logic for gauge needle motion, number tick animations, and React DOM transitions.

Cross-layer communication: React shell and Pixi canvas both subscribe to the same Zustand (or XState) store. Game events flow into the store; both layers react. No game rendering in React DOM. No React state in Pixi rendering logic. The store is the only bridge.

Rationale: the schematic diagram needs GPU-accelerated rendering for smooth animation, bloom, and particles at 60fps. React DOM components cannot achieve this at a reasonable cost. Pixi v8 with WebGPU/WebGL handles it cleanly. @pixi/react beta integrates Pixi into the React tree without fighting the framework.

The `game-juice-audit` skill pairs with this section: every feedback pattern it recommends maps to one of these three layers.

## 9. V0 prototype migration

Status: in progress.

A working prototype was built in Next.js via V0.dev and is parked at `v0-source/` in this folder. The prototype demonstrates the layout concept and some initial game structure. It is not the production codebase.

Migration plan: rewrite from Next.js to Vite + React 19 per the locked stack (§1). The V0 source is reference material only, not a base to build on.

Reasons Next.js is not the target:

- This game is a pure client-side app. No SSR or server components are needed; Next.js is server-first and adds friction without value.
- V0-generated code reflects Next.js App Router patterns that conflict with the Vite build target.
- Pixi v8 and @pixi/react beta require full client-side control; Next.js complicates this.
- Tailwind v4 integration is cleaner in Vite at this stage.

What to carry forward from v0-source:

- Component structure and naming as reference
- Layout proportions and panel composition
- Any game logic or scenario data worth extracting

What to discard:

- All Next.js-specific imports (next/font, next/image, app/ directory structure)
- Server component patterns
- The existing shadcn/ui wiring as configured for Next.js (may re-add components individually in the Vite project)

Phase 1 migration begins after architectural updates to foundation files are complete.
