# handoff.md, Blueprint Operator Game

Rolling session log. Newest entry at the top of "Latest Entry". When a new entry is written, the previous one moves into the Archive section below.

## Current Focus

Foundation stage closed. The `game-layer-architect` skill is locked. Repo is on GitHub (public) and auto-deploys to Netlify on push. Next: the boiler engine port (Pattern 1: pure `compute.ts`) from the BlueprintWater calculator, the predicates library, and the per-module boiler store. The remaining four game-side skills (`blueprint-game-voice`, `boiler-scenario-author`, `scenario-fixture-builder`, `game-juice-audit`) can land in parallel with engine work.

## Open Decisions

- Default tick rate per scenario (architect skill Open For Quin #1; deferred to scenario authoring).
- Connor signoff mechanism (architect skill Open For Quin #2; deferred to first port review).
- Supabase: shared with BlueprintWater vs separate.

## Latest Entry

### 2026-05-27 (Cowork, late night), GitHub + Netlify wiring, build hardening, site live

**Changed:** Repo and deploy pipeline shipped. The site is now live at https://blueprint-operator-game.netlify.app and every push to `main` auto-deploys.

Build hardening before push: `npm run build` (`tsc -b && vite build`) was failing with three `TS4114` errors in `src/components/canvas/CanvasErrorBoundary.tsx` (class members missing the `override` modifier under `noImplicitOverride`). The Phase 1 hardening session had verified `npm run typecheck` but not the full build, so this had been latent since `cf2f033`. Fixed by adding `override` to `state`, `componentDidCatch`, and `render`. Build now passes locally (1.26s, 583KB main bundle; Pixi v8 is the chunk-size warning, defer the manualChunks split until bundle weight actually matters).

GitHub:
- `gh repo create quin-lgtm/blueprint-operator-game --private --source=. --remote=origin --push` created the repo and pushed three commits.
- Flipped to public via `gh repo edit ... --visibility public --accept-visibility-change-consequences`. Reasoning: no secrets in the repo, the architect skill and math/game boundary writeup are genuinely good portfolio artifacts, and going public lowers the activation energy for any future CWT or water treatment person who finds the project.
- Override fix landed as a follow-up commit before Netlify wiring.

Netlify:
- Connected via Web Dashboard (Add new site → Import from Git → quin-lgtm/blueprint-operator-game). `netlify.toml` auto-detected; build command, publish dir, Node 22 all picked up correctly.
- Site name set to `blueprint-operator-game` at create time, so the URL is the clean `https://blueprint-operator-game.netlify.app` without any random-word suffix.
- Team: Tasting Room (Casa Rondeña team). Not the ideal home for portfolio projects; revisit later to move to a personal team alongside BlueprintWater.
- First deploy: Node 22.22.3 pulled fresh, 265 packages installed in 4s, build finished, 14 files uploaded to dist, site live in ~70s end-to-end. No warnings.
- Auto-deploy hook verified by pushing a README change (`3e1d5bf`, "Add live URL to README..."). New deploy triggered automatically; the webhook is alive.

Foundation doc touch: README.md now has a "Live at" line directly under the h1 pointing at the Netlify URL.

**Hosting decision resolved:** The "subdomain off blueprintofwater.netlify.app vs standalone site" question is now answered. Went standalone at `blueprint-operator-game.netlify.app`. Cleaner separation between the calculator project and the game project; matches the math/game boundary at the hosting layer. Custom domain (something like `game.blueprintofwater.com`) is a future decision when the game starts driving real traffic.

**Blocked:** Nothing blocking.

**Open questions:**
- Netlify team is "Tasting Room." Move to personal team to keep portfolio sites consolidated, or leave for now since it works either way? Two-click change in Netlify settings when convenient.
- Bundle size warning (583KB main chunk; Pixi runtime is the bulk). `manualChunks` to split Pixi out is a 10-minute Vite config addition. Not blocking; the gzipped main is 182KB, well within usable. Worth doing before the second module ships, not now.
- The 5-minute "wire the frozen Pixi demo circle to sulfiteFeed" cleanup is still pending from the previous handoff. Cosmetic until BoilerSchematic lands.
- The architect skill describes `app` store + per-module store; the current `src/store/gameStore.ts` is shaped as a single boiler-flavored store. Migration to per-module stores (`src/store/boilerStore.ts` + `src/store/appStore.ts`) is a small refactor for the boiler engine session, not blocking now.

**Next step:** Boiler engine port (Pattern 1). Set up `src/engine/boiler/` with `types.ts`, `constants.ts`, `predicates.ts`, and a `compute.ts` stub (real math waits on Connor's BlueprintWater calculator review). The `boiler-scenario-author` skill can be written against the locked Scenario schema in parallel.

## Archive

### 2026-05-27 (Cowork, early morning), architect skill reviewed and locked, foundation docs updated

**Changed:** Reviewed the `game-layer-architect` SKILL.md that Claude Code produced overnight (its own self-summary entry is now archived below). The file landed at 497 lines and answers all five kickoff questions decisively. Honest evaluation:

- Pattern 1 (Pure compute function): solid. Signature, file location, import discipline, Connor signoff hook all locked.
- Pattern 2 (Engine constants + Connor signoff protocol): solid. `signoffs.json` with per-module records; scenario-author gates on `compute_signed_off`.
- Pattern 3 (Zustand state): locked decisively. One store per module, thin `app` store on top, slice layout sketched for the boiler.
- Pattern 4 (Failure modes): hybrid. Three predicate evaluation modes (instant, sustained, windowed) cover nine of ten boiler levels and all six cooling-tower scenarios from the audit. Level 10 Perfect Storm cascade uses a scenario-loaded XState v5 machine carried as a `failure_cascade` field on the Scenario type. XState is data, not a competing state library.
- Pattern 5 (Scenarios as versioned data): locked at schema_version `'1.0'`. Full TypeScript schema in the skill, optional `timeline_events`, `failure_cascade`, `sensor_modifiers`, `scenario_flags`. Scenarios reference predicates and effects by name; no JS functions.

This session locked the cascade hybrid via Quin's call. Strict Zustand was rejected because Level 10 IS statechart-shaped; the hybrid keeps the substrate simple while letting one scenario type carry cascade complexity. The `xstate` npm dep is deferred until Level 10 authoring begins. The architect skill's "Open For Quin" item #1 (XState now vs later) was decided and the item removed from the skill; remaining "Open For Quin" items renumbered to (1) default tick rate and (2) Connor signoff format, both deferred per Quin's call.

Foundation doc updates:
- CLAUDE.md "math/game boundary" section rewritten from a TBD list into the locked headline decisions, with a pointer at the architect skill for the canonical reference.
- PLANNING.md §1 (Stack): state-library bullet locked to Zustand with the scenario-payload XState note. Pin held at `zustand ^5.0.2`.
- PLANNING.md §2 (Game-layer architecture): undecided → locked. Five-bullet summary mirroring CLAUDE.md.
- PLANNING.md §3 (Scenario schema): undecided → locked at schema_version `'1.0'`. Required fields and optional fields enumerated; migrations path captured.

The "Gauge library" item dropped out of Open Decisions; gauges are Pixi-rendered (PLANNING.md §1 already locked this) so no third-party library applies.

**Blocked:** Nothing blocking. The architect skill is the canonical reference; engine and scenario work can proceed against it.

**Open questions:**
- GitHub push + Netlify wiring still pending from the previous handoff (`netlify.toml` is already in repo root). Worth doing before the boiler engine work starts so every engine commit auto-deploys.
- The 5-minute "wire the frozen Pixi demo circle to sulfiteFeed" cleanup also still pending. Cosmetic until BoilerSchematic lands.
- The architect skill describes `app` store + per-module store; the current `src/store/gameStore.ts` is shaped as a single boiler-flavored store. Migration to per-module stores (`src/store/boilerStore.ts` + `src/store/appStore.ts`) is a small refactor for the boiler engine session, not blocking now.

**Next step:** GitHub push + Netlify wiring (gh repo create + connect). Then the boiler engine port (Pattern 1): set up `src/engine/boiler/` with `types.ts`, `constants.ts`, `compute.ts` (stub until Connor's BlueprintWater calculator is locked), `predicates.ts`. The `boiler-scenario-author` skill can be written against the locked Scenario schema in parallel.

## Archive

### 2026-05-26 (Cowork, late night), game-layer-architect skill rewritten with five locked decisions

**Changed:** [.claude/skills/game-layer-architect/SKILL.md](.claude/skills/game-layer-architect/SKILL.md) replaced. Now 497 lines (was ~197). The five foundational questions from the prompt are answered as locked decisions inside five named patterns:

1. **Pattern 1, Pure compute function.** `compute(inputs) → readings` at `src/engine/[module]/compute.ts`. Imports constants and formula helpers only. No imports from `src/store/`, `src/components/`, or `src/content/`.
2. **Pattern 2, Engine constants and Connor signoff protocol.** Module-scoped `constants.ts` with `@source` docstring per constant. Signoff tracked in `src/engine/signoffs.json`. `boiler-scenario-author` refuses to generate scenarios for a module whose `compute_signed_off` is false.
3. **Pattern 3, State lives in a per-module Zustand store.** One store per module. Small `app` store on top for navigation, saves, and settings. XState is allowed only inside scenario-scoped failure cascades, never as the substrate. The cooling tower audit's six compounds, twelve readouts, six scenarios, ramp-up lag, and pulse decay all fit comfortably inside one module store.
4. **Pattern 4, Predicates are universal, cascades are scenario-scoped XState.** Three predicate modes (instant, sustained, windowed) cover Levels 1, 7, and 9. Level 10 Perfect Storm rehydrates a scenario-declared XState machine whose transitions are guarded by predicate IDs. Level 7 lying sensor expressed as `sensor_modifiers` array (UI applies bias; compute returns true reading; predicates fire on the truth).
5. **Pattern 5, Scenarios are versioned data with optional scripted timeline.** Initial state required, timeline optional. JSON only, no embedded functions. Read-only at runtime, reset re-instantiates. `schema_version` field plus a migrations folder pattern keep old scenarios playable as the schema evolves.

The full `Scenario` TypeScript type is included as the locked schema. It supports all ten boiler ROADMAP levels and the cooling tower prototype's six scenario shapes without modification. The reactive flow from slider-drag to Pixi-redraw is documented end to end. The eight-question Module Boundary Checklist and eight anti-patterns are explicit.

No code was written to `src/`. No edits to PLANNING.md, CLAUDE.md, or ROADMAP.md. The skill is documentation that future code follows; locking PLANNING.md §2 waits on Quin's review of the skill.

**Blocked:** Nothing technical. Three architectural forks are flagged in the skill's "Open For Quin" section and need owner calls before Phase 2 engine work starts:

1. Introduce XState in Phase 2 (proactive, build cascade rehydrator and types up front) or defer until Level 10 forces it (reactive, ship pure-Zustand for Levels 1 through 9). Skill leans defer for reversibility.
2. Default tick rate: match the cooling tower's 12 scenario-minutes per real second, or make time compression a per-scenario field. Skill leans per-scenario because Level 9 (six-week trend) at the cooling tower's rate is roughly 84 real-time minutes per session, too long.
3. Connor signoff mechanism: JSON file alone, or JSON file plus git tags (`signoff/boiler/v1`), or JSON file plus a PR review record. Skill leans JSON file plus manual update plus a stale-signoff reminder in handoff.md when a port is touched after signoff.

**Open questions:**
- Once Quin reviews the skill and the three forks resolve, PLANNING.md §2 gets locked with a pointer to this skill. Same review pass, or a follow-up session?
- The skill defines `signoffs.json` at `src/engine/signoffs.json` but the file doesn't exist yet. Create on Phase 2 entry (boiler engine port) or now as a placeholder with the boiler module set to `signed_off: false`?
- The `boiler-scenario-author` skill (already in place) references a "locked scenario schema" that this skill now provides. Worth a quick cross-check pass to confirm the author skill's example JSON matches the new TypeScript types exactly, or trust that the next author-skill invocation will reconcile?
- The previous handoff's open items (Pixi demo circle frozen reading obsolete `demoSliderValue`, EducationRail full render branches still unused, FORMULA_CONTENT calculation types loose) all still apply. None blocks this skill; some get resolved by Phase 2 work.

**Next step:** Quin reviews [.claude/skills/game-layer-architect/SKILL.md](.claude/skills/game-layer-architect/SKILL.md) and resolves the three "Open For Quin" forks. After that, Phase 1 closes by updating PLANNING.md §2 to point at the skill and (optionally) creating the `signoffs.json` placeholder. Then Phase 2 starts: port the boiler `compute.ts` from the BlueprintWater calculator, build the predicates library, wire the boiler module store, delete `demoSliderValue` once `BoilerSchematic` reads real readings, and ship the first playable scenario.

### 2026-05-26 (Cowork, late night) — Phase 1 hardening, first two commits, five-slider port, ready for game-layer-architect

**Changed:** Closed out Phase 1 hardening, landed the first two commits, and crossed into early Phase 2 with the five-slider port from v0-source. The project is now a real git repo with two commits and a Vite scaffold that boots, types, lints, and tests cleanly.

Hardening pass before any commits, addressing items from a read-only code review (both Cowork and Claude Code sides):

1. `src/components/canvas/GameCanvas.tsx`: switched the ResizeObserver setup from `useEffect` to `useLayoutEffect` with a synchronous `getBoundingClientRect()` read on mount. Fixes a StrictMode-vs-ResizeObserver race that intermittently kept the canvas blank in headless preview environments. The observer now also short-circuits on unchanged size, so unrelated re-renders no longer remount the Pixi Application. Comments document the remaining tradeoff (full remount on real resize) and point at the Phase 4 fix (call `app.renderer.resize` imperatively).
2. `src/components/canvas/CanvasErrorBoundary.tsx`: new React error boundary wrapping the canvas in BoilerGame. Catches WebGL context loss and renders a recoverable "CANVAS FAULT, RELOAD CANVAS" panel instead of white-screening the whole game. Logs to console for now; Phase 5 wires to PostHog.
3. `src/store/gameStore.ts`: tightened the misleading "swap to XState is cheap" comment. The hook signature is Zustand-shaped; XState needs an interpreter wrapper and a different mental model for setters. The decision should be locked by game-layer-architect BEFORE real scenario state lands.
4. `src/store/gameStore.test.ts`: three Vitest specs locking the cross-layer contract (initial value 50, setter mutates, full range accepted without clamping). The third assertion documents an architectural decision (store does not clamp, UI does).
5. `src/index.css`: added a `:focus-visible` copper ring on the slider thumb so keyboard focus is visible against the dark theme. Uses double box-shadow trick (2px navy gap, 2px copper ring).
6. `vite.config.ts`: added a `test` block for Vitest (jsdom, globals off). No separate vitest.config needed.
7. `eslint.config.js`: flat config with `js.configs.recommended`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`. Intentionally narrow; broad rule packs generate noise on a small scaffold.
8. `.prettierrc` and `.prettierignore`: single quotes, no semis, 2-space, trailing commas; ignores `v0-source`, `.agents`, `.claude`, `docs`, `*.md`.
9. `netlify.toml`: build = `npm run build`, publish = `dist`, Node 22, SPA fallback redirect. Netlify auto-picks this on repo connect.
10. `public/favicon.svg`: blueprint grid mark with a small copper center dot so it reads at 16x16.
11. `README.md`: full rewrite to reflect the actual Vite scaffold, layout, scripts, skills install locations, deploy plan. No more "no code yet" language.
12. `.gitignore`: added `.vite`, `vite.override.mjs`, `.netlify`, and `v0-source` (treat the prototype as local-only reference; never commits).
13. `package.json` scripts: added `format`, `lint`, `test`, `test:watch`.

Commit 1 `cf2f033`: "Phase 1 scaffold + hardening: Vite + React 19 + Pixi v8 + Zustand, synchronous canvas mount, error boundary, store spec, lint+format". This is the baseline the game-layer-architect skill diffs against.

Then Claude Code (parallel session) ran the five-slider port from v0-source ControlsSidebar:

14. `src/components/shell/ControlsSidebar.tsx`: demo slider replaced by five real sliders (sulfite feed HIC-101, blowdown rate HIC-102, chemical feed HIC-103, target COC AIC-101, condensate return FIC-102). DCS instrument tags read correctly to a CWT. Thumb colors shift across the healthy/warning/critical bands based on the current value.
15. `src/components/shell/HealthyRangeSlider.tsx`: new shared slider component with the healthy-range visual indicator (band marks on the track).
16. `src/store/gameStore.ts`: grew to hold five real slider fields alongside the original `demoSliderValue` (kept for now so the Pixi demo circle does not crash; deleted when BoilerSchematic lands).

Commit 2 `c1beede`: "Phase 2 start: port five-slider controls from v0-source, store grows to hold slider state. Demo circle frozen (reads obsolete demoSliderValue); BoilerSchematic rebuild will replace it."

Verified: `npm run typecheck` clean. `npm test` all 3 store specs pass under the new store shape (Claude Code preserved `demoSliderValue` and the original setter, so the contract still holds). Browser preview shows five sliders rendering with correct band-state thumb colors (four yellow warnings, one steel healthy on initial state, copper on condensate at 0%). Pixi circle frozen in place but not crashed.

**Blocked:** Nothing blocking. The repo is committable, deployable, and ready for the architect skill.

**Open questions:**
- GitHub push and Netlify wiring not yet done. `netlify.toml` is in place; just needs `gh repo create` (or manual repo create) and a Netlify connect. Worth doing before the architect skill commits start landing, so every architect-driven commit auto-deploys.
- The Pixi demo circle is now visibly frozen because nothing writes to `demoSliderValue` anymore. Acceptable transitional state; BoilerSchematic rebuild deletes it. Worth a five-minute "wire to sulfiteFeed" cleanup if anyone is going to demo the project before BoilerSchematic lands.
- The EducationRail full render branches (FORMULA reveal, GAUGE healthy/warning/critical pills, COMPONENT with related-slider chips, READOUT detail) are still unused. Waits on game-layer-architect to formalize where EducationContext originates (store-driven vs event-driven).
- FORMULA_CONTENT's `calculation` functions still loose (`Record<string, number | string>` inputs with `noUncheckedIndexedAccess`). Worth tightening to per-formula input shapes when architect locks the boundary.
- v0-source was kept local-only (gitignored, not committed) so we extract from it during Phase 2 then delete the folder, without carrying ~170 files of dead Next.js code in git history forever.

**Next step:** Run the game-layer-architect skill in a fresh Claude Code session (a draft prompt was written this session and is in the Cowork chat history). The skill must answer five questions decisively: where state lives (Zustand vs XState v5 with defended rationale), how scenarios load into state, how failure modes are expressed (must handle Level 1 single threshold through Level 10 cascade), how the compute function integrates, and the full TypeScript scenario schema. No code in src/ during that session; the skill is documentation that future sessions follow. After the skill lands, a fresh Cowork chat reviews Claude Code's output before any code-writing session uses it.

### 2026-05-26 (Cowork, late evening) — Phase 1 complete, Vite scaffold with three-layer architecture verified

**Changed:** Phase 1 of the V0-to-Vite migration is done. Eight deliverables landed and the scaffold runs cleanly.

1. `docs/v0-audit.md` filed. Inventories what carries forward from v0-source (layout proportions, color tokens, component naming, the five education content databases, SLIDER_TO_COMPONENTS map, calculateReadings chemistry as Phase 2 reference) and what gets discarded (Next.js App Router, next/font, server components, shadcn/ui wiring, Vercel Analytics).

2. Fresh Vite project scaffolded at the repo root. Layout:
   - Root configs: package.json, vite.config.ts, tsconfig.json (project references), tsconfig.app.json, tsconfig.node.json, index.html, .gitignore.
   - src/main.tsx, src/App.tsx, src/index.css (Tailwind v4 entry with @theme tokens).
   - src/store/gameStore.ts (Zustand).
   - src/components/shell/ (seven DOM components: TopBar, BriefingStrip, EducationRail, ControlsSidebar, StatusLine, HealthBar, CampaignStrip).
   - src/components/canvas/ (GameCanvas wrapper, DemoCircle Pixi child).
   - src/pages/BoilerGame.tsx (three-column layout matching v0-source proportions).
   - src/types/ (zzfx and vite-env declarations).
   - The existing foundation files (CLAUDE.md, PLANNING.md, README.md, ROADMAP.md, handoff.md, docs/, .agents/skills/, .claude/skills/, skills-lock.json, v0-source/) were left untouched.

3. Tailwind v4 wired via the `@tailwindcss/vite` plugin (the new path, not the legacy PostCSS plugin). Design tokens declared with `@theme` in src/index.css; custom utilities (bp-label, bp-numeral, bp-grid-bg) declared with `@utility`. Verified rendering in the browser, tokens compile correctly.

4. Pinned package versions installed without conflicts: react 19, pixi.js ^8.6.6, @pixi/react ^8.0.5, gsap ^3.13, howler ^2.2.4, zustand ^5.0.2, zzfx ^1.1.8, tailwindcss ^4, @tailwindcss/vite ^4, vite ^6, typescript ~5.7. Note: PLANNING.md §1 says "@pixi/react beta," but the package graduated to stable v8 since that decision was filed. Installed ^8.0.5 stable. Worth a one-line PLANNING.md §1 touch-up next session.

5. The three-layer architecture is live and verified.
   - Layer 1 (React shell): a DOM `<input type="range">` in ControlsSidebar writes to the Zustand store via `setDemoSliderValue`.
   - Layer 2 (Pixi canvas): the DemoCircle component subscribes to the store with `useGameStore`, computes circle position from slider value, draws a copper-filled, cream-stroked circle via `pixiGraphics`. The GameCanvas wraps the @pixi/react `Application` component and resizes via ResizeObserver.
   - Bridge: Zustand. No React DOM in the canvas; no Pixi code in the shell. The contract isolates cleanly so the game-layer-architect skill can swap in real module state without breaking either layer.

6. `npm run dev` boots in ~750ms. Verified at slider=50% (circle centered on the track) and slider=10% (circle near the left edge). No console errors beyond standard Vite hot-reload chatter and the React DevTools recommendation.

7. Git initialized in the project folder, default branch set to main pre-commit. .gitignore covers node_modules, dist, .env*, .DS_Store, *.log, .vscode (except extensions.json), .idea, *.local, *.tsbuildinfo. No commit created yet; the first commit waits on Phase 1 sign-off so you can review the scaffold before it lands in history.

8. `.claude/launch.json` written so the Claude Preview MCP can boot the dev server when verification is needed.

**Blocked:** Nothing blocking. The scaffold is ready for review.

**Open questions:**
- @pixi/react graduated from beta to stable. Does PLANNING.md §1 want a one-line update from "@pixi/react beta" to "@pixi/react v8 (graduated from beta)" next session, or leave it as historical?
- Phase 2 entry point: `game-layer-architect` skill formalization first (locks the store shape so it can hold module state), or BoilerSchematic Pixi rebuild first? Architect skill first looks safer; geometry can run in parallel once the store contract is fixed.
- The full five-slider port from v0-source ControlsSidebar (sulfite, blowdown, chem, cycles, condensate). Wait for the compute function and real readings, or land the slider UI in Phase 1.5 as visual-only with healthy-range indicators?

**Next step:** Review the scaffold. Run `npm run dev`, open http://localhost:5173, drag the demo slider, confirm the circle moves with the slider. If clean, create the first commit. Then Phase 2: kick off `game-layer-architect` to formalize the store, then start the BoilerSchematic Pixi rebuild.

### 2026-05-26 (Cowork, evening) — PixiJS skills installed to .agents/skills/, plugin scaffold retired

**Changed:** Ran `npx skills add https://github.com/pixijs/pixijs-skills` from the project root and installed all 25 official PixiJS v8 skills. The installer chose `.agents/skills/` (the shared cross-agent skills convention that serves Claude Code, Cursor, Amp, Codex, and others from one install) rather than the `.claude/plugins/pixijs-skills/` scaffold we had pre-built. The 25 skill folders are now at `.agents/skills/pixijs-*/` and a `skills-lock.json` lockfile landed at the project root recording versions and source.

Repointed CLAUDE.md's "Primary skill set" section to reference `.agents/skills/` and the `skills-lock.json` lockfile, with a refresh-via-`npx skills add` note. The earlier `.claude/plugins/pixijs-skills/` plugin scaffold is now unused and should be removed by the user (Cowork blocks writes inside `.claude/`).

The 10 project-local skills (blueprint-game-voice, boiler-scenario-author, game-juice-audit, game-layer-architect, plainspoken, port-excel-calculator, portfolio-orchestrator, scenario-fixture-builder, spine-review, verify-calculator-math) were also tarball-extracted into `.claude/skills/` during the same session and are in place.

**Blocked:** Nothing blocking. The user needs to run one `rm -rf` to delete the now-unused plugin scaffold; the chat above carries the exact command.

**Open questions:**
- Should `.agents/skills/` and `skills-lock.json` be committed to the eventual GitHub repo, or gitignored and reinstalled via `npx skills add` on each clone? Committing is simpler and survives upstream breakage; ignoring keeps repo size small.
- Same `.agents/skills/` install pattern for BlueprintWater and other portfolio projects, or only where Pixi or canvas work is in scope?
- Does the `skills` CLI version need to be pinned anywhere (a `.tool-versions` or package.json devDep) so future installs match this one?

**Next step:** User runs the scaffold-removal command provided in chat. Then Phase 1 migration (V0-to-Vite scaffold) resumes.

### 2026-05-26 (Cowork, afternoon) — V0 prototype experience, Pixi decision, migration plan

**Changed:** Locked the core stack: React 19 + TypeScript + Vite + Tailwind v4 + Pixi v8 + @pixi/react beta + GSAP + Howler.js + ZzFX. Supersedes the vanilla HTML/JS default from the research deep-dive. Updated PLANNING.md §1 to reflect locked status.

Locked the rendering architecture: Pixi-primary three-layer model (React shell, Pixi rendering, Pixi effects). Added PLANNING.md §8 with the full model, cross-layer communication pattern, and rationale. Added matching section to CLAUDE.md before "Cross-project coordination."

Documented the V0 prototype: a Next.js prototype built via V0.dev was parked at `v0-source/` (renamed from "blueprint-operator-game (1)/" for cleanliness). Added PLANNING.md §9 with the migration plan and rationale for why Next.js is not the target. V0 source is reference material only; the production project is a fresh Vite scaffold.

V0 prototype verdict: useful for layout reference and panel composition. Not a base to build on. Next.js App Router patterns conflict with the Pixi-primary architecture and Vite build target.

**Blocked:** Nothing new blocking. Stack and rendering architecture are locked. Migration can begin.

**Open questions:**
- Which components or naming from v0-source are worth carrying forward?
- Does the V0 prototype contain any scenario logic or chemistry data worth extracting before migration?
- Which @pixi/react beta version to pin before scaffolding?

**Next step:** Phase 1 migration. Read v0-source/ structure, scaffold Vite project with locked stack, port UI reference from prototype.

### 2026-05-26 (Cowork) — Cooling tower audit + folder merge planning

**Changed:** Audited the cooling tower prototype at `~/Desktop/Water GAME/cooling-tower-level-4-concept.html`. Filed `docs/cooling-tower-prototype-audit.md` with the full boundary surface: six compound definitions with dose ranges and cost formulas, twelve readout parameters with good ranges and severe thresholds, six scenario definitions with initial state shapes and win conditions, complete simulation physics (LSI formula, scale/biofilm/corrosion accumulation rates, ramp-up lag), advisory priority chain, and an explicit math/game boundary map showing what the calculator side owns vs. what the game layer owns.

Initiated folder merge planning: both projects (cooling tower game and Blueprint Operator Game) will live as sibling folders inside a shared Cowork parent. Neither absorbs the other. The cooling tower project keeps its own folder and chat; Blueprint Operator Game keeps its own. The audit doc is the coordination artifact.

**Blocked:** Cooling tower port (Phase 5) waits on: (1) the `game-layer-architect` skill formalizing the boundary interface, (2) Connor's review of the cooling tower calculator math in the BlueprintWater project, (3) a decision on whether the six existing prototype scenarios are the right six for the final module.

**Open questions:**
- Does the cooling tower game folder move to `~/Desktop/Cowork/` or stay at `~/Desktop/Water GAME/` until the port begins?
- The prototype has no `verify-calculator-math`-style fixtures. When the port happens, does the cooling tower calculator get written fresh in BlueprintWater (tested there), or does the prototype math get extracted and tested?
- The prototype's win conditions are threshold-only (state at day 90). Is a scoring rubric in scope for the cooling tower module, or does that wait for Phase 7?
- Should `docs/cooling-tower-prototype-audit.md` be cross-linked from PLANNING.md §7 (cross-project contract) now?

**Next step:** Send the sibling-chat handoff prompt into the BlueprintWater Cowork chat to get the boiler calculator status and boundary surface. Then start `game-layer-architect` skill. Cooling tower port follows Phase 5 sequencing.

### 2026-05-26 (Cowork) — Foundation scaffolding

**Changed:** Created handoff.md this session. Scaffolded the project foundation: README.md, CLAUDE.md, PLANNING.md, ROADMAP.md. Moved the research deep-dive from the folder root into docs/research-deep-dive.md to match the canonical path in project instructions. Drafted the sibling-chat handoff prompt (saved to outputs as `sibling-chat-handoff-prompt.md`).

**Blocked:** Nothing blocking. Foundation is skeletal by design; decisions deferred.

**Open questions:**
- Should the sibling BlueprintWater chat take this prompt as-is, or does it need a Connor-facing version too?
- When the `game-layer-architect` skill gets written, does it live under `.claude/skills/` in this folder or in a global skills location?
- Do we want a `.claude/skills/` folder scaffolded now (empty), or wait until the first skill is being written?

**Next step:** Send the handoff prompt into the sibling BlueprintWater Cowork chat. Then start the `game-layer-architect` skill in a fresh session, using the `skill-creator` skill.
