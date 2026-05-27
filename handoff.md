# handoff.md, Blueprint Operator Game

Rolling session log. Newest entry at the top of "Latest Entry". When a new entry is written, the previous one moves into the Archive section below.

## Current Focus

Foundation stage. The five game-side skills are next. The first real engineering work is the `game-layer-architect` skill, which formalizes the math/game boundary.

## Open Decisions

- State library: Zustand vs XState (see PLANNING.md §1).
- Gauge library: JustGage v2 vs canvas-gauges (see PLANNING.md §1).
- Scenario schema shape (see PLANNING.md §3).
- Hosting: subdomain off blueprintofwater.netlify.app vs standalone site (see PLANNING.md §6).
- Supabase: shared with BlueprintWater vs separate.

## Latest Entry

### 2026-05-26 (Cowork, night) — Education content ported verbatim, EducationRail renders Connor voice

**Changed:** The five content databases from v0-source/components/game/education-rail.tsx are now in the production tree at [src/content/boiler/education.ts](src/content/boiler/education.ts). SLIDER_CONTENT (5 entries), GAUGE_CONTENT (4 entries), COMPONENT_CONTENT (12 entries), FORMULA_CONTENT (5 entries with calculation functions), READOUT_CONTENT (7 entries), DEFAULT_CONTENT, and the EducationContext type are all exported. Content text was not edited; the Cowork-side blueprint-game-voice skill owns voice. The only reshape: the anonymous `Record<string, {...}>` value types from v0 became named exported interfaces (SliderContent, GaugeContent, ComponentContent, FormulaContent, ReadoutContent, DefaultContent) so each shape is explicit and importable.

[src/components/shell/EducationRail.tsx](src/components/shell/EducationRail.tsx) now imports SLIDER_CONTENT and renders the sulfiteFeed entry as the default body: title in steel small caps, the "2 Na₂SO₃ + O₂ → 2 Na₂SO₄" formula in a bordered code box, the four-sentence Connor explanation in italic serif, and the "Ch. 13: Oxygen Scavengers" chapter marker. The hardcoded Phase 1 placeholder text is gone.

Typecheck passed (`npm run typecheck` clean under all strict flags including `noUncheckedIndexedAccess` and `verbatimModuleSyntax`). The dev server picked up the change via HMR. Verified in the browser preview: the rail body reads the real entry, no console errors, and the Pixi canvas also mounted on this reload with the copper circle responding to the demo slider.

**Blocked:** Nothing blocking. The content is on disk, typed, and rendering.

**Open questions:**
- The rail still only accepts `chapter` and `section` props. The full v0 render branches (FORMULA reveal, GAUGE healthy/warning/critical pills, COMPONENT with related-slider chips, READOUT detail) are unused. Land the full render branches in Phase 1.5 alongside the five-slider port and a `context: EducationContext` prop, or wait for game-layer-architect to formalize where the context originates (store-driven vs. event-driven)?
- The v0-audit said the content should pass blueprint-game-voice review before locking in. It is now in src/. Does the Cowork-side voice review happen in-place against this file, or in a sibling branch that gets merged in?
- FORMULA_CONTENT's `calculation` functions accept `Record<string, number | string>`. With `noUncheckedIndexedAccess`, every key access is `T | undefined`. The functions work today via JS-level NaN propagation but they're loose. Worth tightening to a per-formula input shape (CyclesInput, BlowdownInput, SulfiteInput, etc.) when game-layer-architect locks the boundary?

**Next step:** Land the first commit so the Phase 1 scaffold plus this content port survive any future experiment. Then either harden the review items (ResizeObserver/StrictMode mount fragility, lint, error boundary around GameCanvas, one Vitest spec for the store), or proceed straight to game-layer-architect to formalize the store and EducationContext flow.

## Archive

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
