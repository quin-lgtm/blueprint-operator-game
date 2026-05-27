# Browser-Based Educational Simulation Game Toolkit: A Reference for the Boiler Sim Project

**Bottom line:** For a slider-and-gauge industrial simulator deployed on Netlify + Supabase, you should **stay vanilla HTML/JS at the core**, layer in a focused gauge library (JustGage v2 or canvas-gauges), add Zustand or XState for game state, GSAP or Motion for "juice," tsParticles + canvas-confetti + Howler/ZzFX for feedback, and Dexie for richer save states — and skip a heavyweight game engine entirely. Phaser 4 only becomes worth its weight if you later add real-time animated equipment scenes or a campaign map.

---

## TL;DR — Top 3 Takeaways

- **You do not need a game engine.** Your sim is a dashboard, not a platformer. The right stack is a thin "game layer" over your existing JS: a state library (Zustand or XState), gauge components (JustGage v2 / canvas-gauges), a tween library (GSAP or Motion), and juice libraries (tsParticles, canvas-confetti, Howler.js, ZzFX). All are MIT, CDN-loadable, and Netlify-friendly.
- **The "must-try unknowns" most generalist devs miss:** **ZzFX** (sub-1KB procedural sound FX — perfect for alarm beeps), **LittleJS** (7KB HTML5 engine if you ever need a 2D scene), **Miniplex** (gentlest ECS in JS), **rot.js noise + simplex-noise** (procedural scenario seeds), the **anthropics/skills** repo (Claude can author your scenarios as a Skill), and **PhET's SceneryStack** (the actual library PhET sims are built on).
- **For LLM-driven scenario generation, lean into Anthropic Skills + MCP** — package your scenario format as a Skill, then use the Claude Agent SDK to generate broken-state JSON on demand. The game-asset-mcp server can even auto-generate sprite art for equipment.

---

## Top 10 Must-Try (Ranked for This Project)

1. **JustGage v2** — actively maintained SVG gauge library (~1.9k★, MIT, v2.0.1 released ~2025). Per the v2.0.1 release notes on GitHub: *"73% smaller minified — From 110.7 kB → 29.6 kB (81.1 kB saved!)"* and *"76% smaller gzipped — From 36.5 kB → 8.6 kB."* Drop-in for your boiler conductivity/pressure gauges.
2. **Zustand** — tiny (~1KB) hooks-based store. Perfect "game state" container without the ceremony of Redux or full XState. MIT.
3. **XState v5 / @xstate/store** — when you outgrow Zustand and need failure-mode logic ("scaling → fouling → trip"), statecharts are the right model. Used in indie games for entity behavior.
4. **GSAP** — per npmtrends.com (May 2026): **23,919★ and 2,164,138 weekly downloads** (gsap v3.14.2). As of April 2025, fully free for commercial use including all formerly paid plugins (see Caveats). The gold standard for "juice" tweens (gauge needle whips, number rollups, screen shake).
5. **canvas-confetti** + **tsParticles confetti preset** — one-line celebration when the user completes a scenario. tsParticles is MIT and accepts canvas-confetti syntax 1:1.
6. **Howler.js** (~25.3k★, MIT, v2.2.4 Sep 2024) — the dominant Web Audio library; in maintenance mode but rock solid for alarms and ambient pump hum.
7. **ZzFX** (Frank Force / KilledByAPixel, ~9,900 weekly npm downloads, MIT) — **under 1KB** procedural sound FX synthesizer. Best-kept secret for industrial beeps/clicks. No assets needed.
8. **Dexie.js** (~12k★, MIT, actively maintained; ~1.5M weekly npm downloads per PkgPulse) — IndexedDB wrapper with `useLiveQuery` for reactive saves. Far better than localStorage once your scenario library grows.
9. **PostHog** (1M events/month free tier — generous enough that *"most small teams can stay on the free plan indefinitely"* per PostHog's own real-time analytics writeup) — capture custom game events (`scenario_started`, `boiler_tripped`, `conductivity_pinned`). Funnels and session replay are gold for tuning addiction loops.
10. **anthropics/skills** (https://github.com/anthropics/skills, Anthropic-maintained, MIT) — package your scenario schema as a SKILL.md and let Claude generate broken-state initial conditions for an infinite scenario library.

---

## Interesting But Lower Priority (Bottom List)

- **Phaser 4** (now GA; CDN serves `phaser@4.1.0`) — only if you eventually animate a full plant diagram.
- **LittleJS** — for a JS13k-style "easter egg" minigame inside the sim.
- **PixiJS** — when SVG/Canvas gauges hit perf limits with 50+ live elements.
- **Three.js / Babylon.js** — for a stretch-goal 3D boiler explosion cutscene.
- **bitECS / Miniplex** — when you have 100+ simulated entities (e.g., a multi-train chemical dosing rig).
- **rot.js + simplex-noise** — procedural scenario parameter generation.
- **planck.js / matter.js** — only if you literally want fluid splashes or falling debris on failure.
- **Excalibur.js / Kaplay** — fine engines but no real edge over Phaser for this use case.
- **PhET SceneryStack** — heaviest dependency on this list but it's *the* educational sim toolkit.

---

# Detailed Findings By Category

## 1. Game Frameworks and Engines for the Browser

**Verdict for this project: skip the engine.** Your core UI is HTML form inputs + gauges + a status panel. A canvas-based engine adds rendering overhead you don't need. Reach for one only if you later add an animated plant diagram or campaign map.

### Phaser 3 / Phaser 4
- **What:** The most popular HTML5 2D game framework. Phaser 4 is the biggest release in Phaser's history.
- **Status update:** Phaser 4 has already GA'd. Per the phaserjs/phaser GitHub release page: *"After years of development, Phaser 4 is here. This is the biggest release in Phaser's history."* The CDN currently serves `phaser@4.1.0`. WebGPU rendering, native ES modules, full TypeScript.
- **Stars / license:** ~37.8k★ on Phaser 3, MIT.
- **Relevance:** Per jslegenddev's 2025 framework comparison: *"if you want stability and performance, you should pick Phaser… Phaser has an AI advantage. For example, if you ask ChatGPT a question related to Phaser, more likely than not, the answer provided will be right. As for KAPLAY and Excalibur, you'll get a lot more hallucinations."* This matters because Claude Code will write Phaser correctly.
- **Pitch:** Overkill for a dashboard sim, but the default choice if you ever animate equipment.

### PixiJS
- **What:** 2D WebGL renderer (not a game engine — you bring the loop and state). ~200KB.
- **License:** MIT.
- **Relevance:** Best if you ever need many animated SVG-killer particles, dense charts at 60fps, or shaders on gauge needles.
- **Pitch:** Pair with Miniplex if you need ECS, otherwise overkill.

### Three.js / Babylon.js
- **What:** 3D rendering libraries. Babylon.js is the more "framework-y" option with a Playground tool; Three.js is leaner.
- **Stars:** Babylon ~24k★, Three.js dominant in WebGL.
- **Pitch:** Only useful if you build a 3D boiler diagram. For your current use case, both are oversized.

### Excalibur.js
- **What:** TypeScript-first 2D engine (~300KB) with optional ECS, class-based like Unity/Godot.
- **License:** BSD-2-Clause.
- **Pitch:** Clean architecture, but per the same 2025 comparison: *"Excalibur didn't feel different enough from Phaser to warrant switching… considering Phaser is more performant, more featureful, and more popular."* Skip.

### Kaboom.js / Kaplay
- **What:** Kaplay is the maintained fork of Kaboom; minimal API, very beginner-friendly.
- **License:** MIT.
- **Pitch:** Per the 2025 benchmark: *"KAPLAY is the easiest one to learn but the least scalable of the 3."* Great for game jams; wrong shape for a slider sim.

### melonJS
- **What:** Older 2D framework, first released 2011. Still maintained.
- **License:** MIT.
- **Pitch:** Mature but eclipsed by Phaser. Skip.

### LittleJS (Frank Force / KilledByAPixel) — **HIDDEN GEM**
- **GitHub:** https://github.com/KilledByAPixel/LittleJS
- **Stars / license:** ~3.7k★ on the main framework topic listing (~2.7k★ when last spot-checked), MIT.
- **Maintenance:** Actively updated through mid-2025 with annual game jams.
- **What:** *"Tiny fast HTML5 game engine with many features and no dependencies… Super fast WebGL2 + Canvas2D hybrid rendering system… Robust particle effect system and effect design tool."* Has a JS13k branch that builds to a 7KB zip.
- **Pitch:** Worth knowing about for a JS13k-style retro minigame inside the sim. Also has a `LittleJS-AI` companion repo with Claude-friendly templates.

### Other modern engines worth knowing
- **Defold** — Lua-based, tiny builds. Production-grade.
- **PlayCanvas** — cloud-based collaborative 3D editor; runtime is MIT open source but the editor is commercial.
- **GDevelop** — visual no-code with AI assistants in 2025.
- **Godot Web** — improved WebAssembly export with experimental WebGPU build in 2025.
- **Construct 3** — commercial visual editor with multiplayer made simple.

**Benchmark note:** The well-known Shirajuki/js-game-rendering-benchmark on GitHub (covers Three.js, Pixi.js, Phaser, Babylon.js, melonJS, Kaboom, Kaplay, Kontra, Excalibur, Litecanvas, LittleJS) showed Babylon.js at 56 FPS and Phaser at 43 FPS in 2D-sprite stress tests; Kaboom/Kaplay scored 3 FPS — *"Despite being one of the slowest libraries in terms of performance, developing with Kaboom was the most enjoyable."*

---

## 2. UI and HUD Component Libraries

### Gauges and Meters (the core HUD elements for this project)

| Library | GitHub | Stars | License | Last update | Verdict |
|---|---|---|---|---|---|
| **JustGage v2** | toorshia/justgage | ~1.9k | MIT | v2.0.1 (~Oct 2025); v2.0 dropped Raphael for native SVG (73% smaller minified, 76% smaller gzipped per release notes) | **Top pick** — actively maintained, modern SVG |
| **canvas-gauges** | Mikhus/canvas-gauges | ~1.6k | MIT | v2.1.7 (stale ~6 yrs on npm but issues active to Mar 2025) | **Most "industrial" look** — RadialGauge + LinearGauge classes; zero deps |
| **gauge.js** | bernii/gauge.js | ~1.4k | MIT | v1.3.9 Oct 2024 | Lightly maintained; small fixes |
| **svg-gauge** | naikus/svg-gauge | ~240 (3,936 weekly npm downloads) | MIT | repo updated Jun 2024 | *"Minimalistic, configurable, animated SVG gauge. Zero dependencies."* Stable but quiet. |
| **react-gauge-chart** | Martin36/react-gauge-chart | ~230 | MIT | v0.4.0 Jul 2021 | **Largely unmaintained**; fork `srujithm/react-advanced-gauge-chart` more active |
| **react-circular-progressbar** | kevinsqi | widely depended-on | MIT | Mature/stable | *"A circular progressbar component, built with SVG and extensively customizable."* Good for round health gauges. |

**Recommendation:** Use **canvas-gauges** for the analog-needle look that says "industrial control room"; use **JustGage v2** for cleaner radial dials on the HUD. Both work without a build step from a CDN.

### Slider Libraries (beyond `<input type="range">`)

- **noUiSlider** (leongersen/noUiSlider, MIT) — *"Lightweight JavaScript range slider… compatible with a ton of (touch) devices."* The gold standard for fancy sliders with pips, ranges, and styling. No dependencies. Works as a CDN script.
- **rc-slider** (~3.06M weekly npm downloads per npmtrends, ~3,093★, MIT) — React-only. *"flexible and customizable… supports both single and range sliders, vertical sliders, marks, tooltips."* The most popular React slider.
- **react-range** — *"Range input with a slider. Accessible. Bring your own styles and markup… no wrapping divs or additional markup, bring your own! Works with keyboard, uses aria patterns for assistive technologies."* MIT. Best for design-system custom looks.
- **AVOID:** `react-input-slider` — officially deprecated.

### Dashboard / Chart Component Kits

- **Apache ECharts** — Apache 2.0. *"Supports line series, bar series, scatter series, pie charts… map series, heatmap series… funnel series and gauge series."* Includes a real gauge series (relevant!). Canvas + SVG renderers, handles millions of points, mobile-optimized. **Best for the historian/trends panel.**
- **Recharts** (~24k★, MIT) — composable React API on D3/SVG; clean DX.
- **Tremor** — Tailwind-flavored dashboard kit, only if you go React+Tailwind. *"Tremor is handy if you need a whole dashboard solution without writing everything from scratch."*
- **Visx** (Airbnb, ~17k★, MIT) — low-level React primitives over D3. Bundles as small as 15KB if you tree-shake. Use when you need pixel-perfect custom visualizations.
- **Nivo** — beautiful animated defaults, theme-friendly. D3-based.
- **Chart.js** (with react-chartjs-2) — canvas-based, easy.

### Animated Number Counters / Real-time Viz
- **CountUp.js** (inorganik/CountUp.js, MIT) — the standard for the "score counts up" effect.
- **Odometer** by HubSpot — slot-machine number rollups.
- Or just animate a number with GSAP's `tween` on a value and write it to a span.

---

## 3. Game State and System Design Tools

### State Machine Libraries

- **XState v5** (statelyai/xstate, MIT, actively maintained, last updated 2025-11-04) — *"The industry-standard library for creating, interpreting, and executing finite state machines and statecharts in JavaScript."* For game entities, see Asuka Wang's Jan 2025 writeup *"Thoughts on Building a Game with XState"*: a mob's `alive → dead` transition with HP context is the canonical example. **Use this for failure-mode logic.**
- **@xstate/store** — *"a small library for simple state management… meant for updating store data using events… comparable to libraries like Zustand, Redux, and Pinia."* <1KB. Bridge if you want one mental model.
- **Zustand** — *"Tiny, unopinionated store with hooks."* The community default for simple shared state without ceremony.
- **Jotai** — atomic state; only subscribed components update.

### Entity Component System (ECS) Libraries

- **bitECS** (NateTheGreatt/bitECS, MIT) — *"Flexible, minimal, data-oriented ECS library for Typescript."* High-performance, uses TypedArrays. Most starred JS ECS (~1k★ per webgamedev's 2025 listing, ~3k weekly npm downloads). Good if you go big.
- **Miniplex** (hmans/miniplex, MIT, ~1.2k★) — *"developer-friendly entity management system for games… The gentle game entity manager, focused on ease of use and developer experience."* No built-in scheduler — *"this is by design; your project will likely already have an opinion on how to schedule code execution."* **Best pick if you adopt ECS for your equipment fleet.**
- **Koota** (~600★, ~2k weekly npm downloads) — new, has React bindings.
- **ECSY** — Mozilla's entry. Listed as 💀 abandoned in the awesome-entity-component-system list.

### Game Loop Libraries

- **Kontra.js** — *"A lightweight JavaScript gaming micro-library, optimized for js13kGames."* MIT. Includes a fixed-timestep game loop. ~4KB.
- **raf-loop** — minimal requestAnimationFrame wrapper.
- For your sim, a `setInterval` tick at 1Hz for state and `requestAnimationFrame` for animation is probably enough.

### Tweening / Animation Libraries ("Juice")

Per npmtrends.com (May 2026):
- **GSAP** — **23,919★ and 2,164,138 weekly downloads** (gsap v3.14.2). The most powerful, fastest, plugin-rich. **License is now fully free** as of April 2025 (Webflow blog post "Webflow makes GSAP 100% free"); see Caveats for the verbatim quote.
- **Motion (formerly Framer Motion)** — **32,018★ and 35,405,136 weekly downloads** (framer-motion v12.39.0). *"Declarative animations with gestures and scroll support."* MIT, fully open. Motion's own benchmarks claim *"Motion is 2.5x faster than GSAP at animating from unknown values, and 6x faster at animating between different value types."*
- **Motion One** — sibling library by the same author, built on native browser APIs. *"Compared to similar libraries like Anime.js and GSAP, Motion One is incredibly small in bundle size. According to Bundlephobia, GSAP is almost five times as large as Motion One."*
- **anime.js** — 66k★, 319k weekly downloads. *"Lightweight JavaScript engine for CSS, SVG, and timelines."* Clean API; v4 site redesigned 2025.
- **GSAP vs others for "game feel":** Per ICS Media's 2025 comparison: *"GSAP and Anime.js also have the edge when it comes to animation-oriented features and plugin depth"* — relevant for snapping needles, value-tweens, and screen-shake.

---

## 4. "Juice" and Feedback Libraries

This is where the project gets addictive. Lean into it.

### Particle Effects

- **tsParticles** (tsparticles/tsparticles, MIT, very active) — *"Ready to use components available for React.js, Vue.js (2.x and 3.x), Angular, Svelte, jQuery, Preact, Inferno, Solid, Riot and Web Components."* Modular bundles (`@tsparticles/basic`, `@tsparticles/slim`, `@tsparticles/confetti`, `@tsparticles/fireworks`). Includes a drop-in **canvas-confetti compatible** API: *"for those asking, yes you can paste your canvas-confetti code and migrate to tsParticles Confetti without changing a thing."*
- **particles.js** — predecessor, still works but tsParticles is the maintained successor.

### Confetti

- **canvas-confetti** (catdad, MIT, ~12k★) — single-function `confetti()` call; the classic. Loads as one script.
- **@tsparticles/confetti** — drop-in replacement with more shapes (`square, circle, star, image, emoji, heart, polygon`) and finer particle control.

### Sound

- **Howler.js** (goldfire/howler.js, MIT, ~25.3k★, v2.2.4 Sep 2024) — *"Javascript audio library for the modern web."* Industry standard for sample-based audio in games. In maintenance mode but rock solid. CDN-loadable.
- **Tone.js** (Tonejs/Tone.js, MIT, ~14.6k★, repo updated May 2026) — *"A Web Audio framework for making interactive music in the browser."* Overkill for SFX; great if you want a dynamic ambient soundscape that responds to plant stress.
- **ZzFX** (KilledByAPixel/ZzFX, MIT, v1.3.2 ~Nov 2025, ~9,900 weekly downloads) — *"A Tiny JavaScript Sound FX System… Less than 1 kilobyte when compressed! 20 controllable parameters… Ideal for placeholder sound effects… Game Jams: Minimal overhead for size-limited competitions like JS13K."* **Best-kept secret on this list.** Zero assets needed — synthesize alarm beeps, valve clicks, and pump warbles inline.
- **jsfxr** (chr15m/jsfxr, ~1,919 weekly downloads, v1.4.0 ~Mar 2026) — *"JavaScript sound effects generator… A port of sfxr to HTML5 by Eric Fredricksen. Maintained by Chris McCormick."* Presets include `pickupCoin, laserShoot, explosion, powerUp, hitHurt, jump, blipSelect`. Live editor at https://sfxr.me.

### Haptic Feedback (mobile web)
- **Web Vibration API** — `navigator.vibrate([100, 30, 100])`. No library needed; just a wrapper. Works on Android Chrome; iOS Safari still doesn't support it as of 2025.

### Screen Shake / Flash
- Implement directly with GSAP/Motion (CSS transform on the root container). The "Art of Screenshake" talk (Vlambeer / Jan Willem Nijman, 2013) is the canonical reference.

### Toast / Notification Libraries
- **react-hot-toast** — feels game-like out of the box.
- **Sonner** (emilkowalski/sonner) — modern stacked toast with juicy enter/exit.
- **Notyf** — vanilla JS, lightweight.

---

## 5. Save State, Leaderboards, and Progression

### Local Storage

- **Dexie.js** (~12k★, MIT, very active; ~1.5M weekly npm downloads per PkgPulse's 2026 review) — *"With Dexie, we've made IndexedDB accessible to all web developers."* Typed tables, versioned schemas, transactions, and **`useLiveQuery`** React hook for reactive UI updates. **Recommended default** for game saves.
- **idb** (jakearchibald/idb, MIT, ~20M weekly npm downloads per PkgPulse) — Tiny promise wrapper over native IndexedDB. Best if you want minimal abstraction.
- **localForage** (~7.4M weekly downloads) — async key-value API; *in maintenance mode*. Fine for caches; per npm-compare: *"Avoid it for complex queries or new projects requiring advanced IndexedDB features, as it abstracts away the power of IndexedDB and is in maintenance mode."*
- **idb-keyval** — even tinier than idb; just key-value.

### Supabase Patterns for Leaderboards

The canonical pattern is documented directly in the Supabase docs:

```sql
create table leaderboard (
  id uuid references auth.users,
  high_score bigint
);

alter table leaderboard enable row level security;

-- Anyone can read; only the owner can update their own row
create policy "scores public" on leaderboard for select using (true);
create policy "own row insert" on leaderboard
  for insert with check (auth.uid() = id);
create policy "own row update" on leaderboard
  for update using (auth.uid() = id);
```

Key gotchas surfaced in the Supabase docs and MakerKit's production patterns:
- **Always enable RLS** on exposed tables. Without it, anyone with your `anon` key can read/modify everything.
- **Index columns referenced in RLS policies.** *"Missing indexes are the top performance killer."*
- **`USING` vs `WITH CHECK`:** USING filters reads/deletes/update-targets; WITH CHECK validates writes. UPDATE needs both.
- **Realtime respects RLS** — your leaderboard can broadcast new scores live with `supabase.channel('leaderboard').on('postgres_changes', …)`.
- **Anti-cheat:** validate scores in a Postgres function (or Edge Function) before insert. With the `anon` key in the client, the player can submit anything; use a server-side `validate_score()` SECURITY DEFINER function and only grant `insert` via that function.

### Achievement Systems
- No dominant JS library. The pattern: a JSON registry of `{id, predicate, reward, hidden}`, evaluated on each state change, persisted to Supabase + Dexie. XState makes this very clean (each achievement is a tiny machine).

---

## 6. AI and Procedural Content

### Anthropic Skills (the most important AI tool for this project)

- **anthropics/skills** — https://github.com/anthropics/skills (Anthropic-maintained; mixed MIT/Apache) — *"Public repository for Agent Skills."* Skills are folders with a `SKILL.md` (YAML frontmatter + instructions) that Claude loads dynamically. **Use case for you:** package your scenario schema (broken initial conditions, success thresholds, equipment health curves) as a Skill — Claude can then generate an unlimited library of scenarios that conform to your sim's exact data model.
- **agentskills.io** standard — https://github.com/agentskills/agentskills — *"Agent Skills are a lightweight, open format for extending AI agent capabilities with specialized knowledge and workflows… The Agent Skills format was originally developed by Anthropic, released as an open standard, and has been adopted by a growing number of agent products."* OpenAI Codex CLI and ChatGPT have also adopted the same format (per the December 2025 release noted in the SkillsMP marketplace).
- **Skills Marketplace (SkillsMP)** — https://skillsmp.com — community aggregator of 1.2M+ agent skills with quality filters.
- **mukul975/Anthropic-Cybersecurity-Skills** — example of a 754-skill domain library (not directly relevant, but the template for what a "boiler-operator-skills" library would look like).

### Claude Agent / Scenario Generator Patterns

- **claude-agent-sdk-python** (anthropics) — official SDK, MIT, ~7k★. Pattern: a "Game Master" agent that holds the sim's current state, generates the next plausible failure, and explains player decisions.
- **claude-cookbooks** (~44k★) — recipes; check for tool-use patterns.

### MCP Servers Worth Knowing

- **modelcontextprotocol/servers** (Anthropic-managed) — official directory. Reference servers: Everything, Fetch, Filesystem, Git, Memory, Sequential Thinking, Time. Archived: EverArt (image gen), Brave Search, etc.
- **Figma MCP** — https://github.com/figma/mcp-server-guide — official. Useful for designing the dashboard in Figma and pulling components into code via `get_design_context` and `get_screenshot`.
- **Canva MCP** — official, supports design generation and brand templates; can produce branded gauge faceplates or report exports.
- **game-asset-mcp** — https://github.com/MubarakHAlketbi/game-asset-mcp — *"An MCP server for creating 2D/3D game assets from text using Hugging Face AI models."* Uses Flux 2D Game Assets LoRA plus Hunyuan3D-2 for 3D. **Most directly applicable** if you want auto-generated equipment sprites.
- **shinpr/mcp-image** — *"AI image generation and editing MCP server for Cursor, Claude Code, Codex… powered by Nano Banana 2 and Nano Banana Pro (Google Gemini), with optional OpenAI GPT Image support."*
- **GongRzhe/Image-Generation-MCP-Server** — Replicate Flux backend, MIT.
- **excaliburjs/excalibur-jsfxr** — JSFXR-as-MCP-glue for engine integration.
- **Sound-effect MCPs**: thin coverage. **Ludo.ai** (commercial) exposes `createImage` and `createSoundEffect` tools. For now, generating sounds in code with ZzFX is the simpler path.

### Procedural Generation
- **rot.js** (ondras/rot.js, BSD) — *"ROguelike Toolkit in JavaScript."* Has built-in noise/simplex implementation, RNG with seeds, FOV. Useful for generating campaign maps if you grow into one.
- **simplex-noise** (jwagner/simplex-noise.js, MIT, v4.0.3, ~273k weekly npm downloads) — *"about 2k minified and gzipped and fairly fast (about 20 nanoseconds for a sample of 2d noise)."* Use to procedurally vary scenario parameters (feed-water quality drift, equipment-wear curves).
- **alea** — seedable PRNG to pair with simplex-noise for reproducible scenarios.

---

## 7. Anthropic Skills / Claude Tools (Deep Dive)

Beyond the main repo, the most relevant Claude-related tools for this project:
- **Claude Code plugins** — install Anthropic's example skills via `/plugin install document-skills@anthropic-agent-skills`. Includes a **PDF skill** (form-field extraction), useful if you ever need to parse boiler manuals into scenarios.
- **claude-plugins-official** — Anthropic-managed directory of high-quality Claude Code plugins.
- **Custom skill ideas for this project:**
  - `boiler-scenario-author` — generates `{name, narrative, initial_state, breakdowns, win_thresholds}` JSON.
  - `gauge-html-snippet` — produces canvas-gauges/JustGage HTML for a new instrument.
  - `failure-mode-explainer` — generates the post-mortem text shown to the player after a trip.

---

## 8. Educational Simulation Specific Tools

### PhET (the gold standard)
- **phetsims** GitHub org — https://github.com/phetsims — CC BY 4.0 for the compiled simulations.
- **SceneryStack** — the actual web libraries PhET uses internally. Per PhET: *"PhET Interactive Simulations are created using the SceneryStack web development libraries."*
- **Joist** (phetsims/joist) — *"the main framework for PhET Interactive Simulations."*
- **scenery-phet** — *"Reusable components based on Scenery that are specific to PhET simulations."*
- **Pitch:** SceneryStack is heavyweight but it's the only library expressly designed for HTML5 educational sims. Worth a deep look if you ever want a full PhET-style instrument panel; probably not worth adopting wholesale for your boiler sim.

### Physics Engines (only if you simulate fluid/debris)
- **Matter.js** (~16k★, MIT) — *"2D rigid body physics engine for the web."* Mostly maintained by one developer; still updated. Great docs.
- **Planck.js** (piqnt/planck.js, MIT, still updated) — *"2D JavaScript Physics Engine"* — Box2D port. Use for deterministic physics (replays, multiplayer).
- **p2-es** (pmndrs/p2-es) — maintained fork of p2.js by the pmndrs (Poimandres) community.
- **cannon-es** — maintained fork of Cannon.js (3D).
- **Rapier** (@dimforge/rapier2d, @dimforge/rapier3d) — Rust+WASM physics; per Cinevva's 2025-26 review: *"the most performant option for web games in 2025-2026, with 2-5x speed improvements over its 2024 version."* Modern choice.
- **Ammo.js** — Bullet Physics port; heaviest.

**Verdict for your sim:** None of these are needed for slider-and-gauge gameplay. Add Matter.js only if you want a "valve falls off and bounces around" moment after a catastrophic failure.

---

## 9. Game Design Frameworks and Patterns

### Required Reading (free)
- **Steve Swink, *Game Feel: A Game Designer's Guide to Virtual Sensation*** (Morgan Kaufmann, 2008) — the canonical text. *"Still the bible for game feel"* per Brendan Keogh's reader. Defines the vocabulary you need.
- **Martin Jonasson & Petri Purho, "Juice It or Lose It" (GDC Europe 2012)** — YouTube. The single best 20-minute primer on game juice; live demo of bare → polished Breakout. Source code on GitHub at grapefrukt/juicy-breakout.
- **Jan Willem Nijman (Vlambeer), "The Art of Screenshake" (2013)** — the screen-shake / impact-feedback bible.
- **Kyle Gabler et al., "How to Prototype a Game in Under 7 Days"** — Gamasutra (2005), one of the earliest "juice" essays.
- **Nir Eyal, *Hooked***  — for the addictive feedback loops (variable rewards, investment phase).

### Open-source management/tycoon games to study (closest genre)
- **OpenTTD** — https://github.com/OpenTTD/OpenTTD — GPL-2.0. Transport Tycoon Deluxe reimplementation. Best reference for resource-flow simulation loops.
- **OpenRCT2** — RollerCoaster Tycoon 2 reimplementation. Look at how it surfaces equipment health.
- **FreeRCT** — original-art rebuild of RCT.
- **Dev Studio Tycoon** (rkrehn) — *"a project management video game simulation."* Small, readable codebase.
- **Cytopia, Citybound, Egregoria** — open-source city builders (see bobeff/open-source-games for the curated list).

### Mastery Curves / Drip-Feed Patterns
- **Self-determination theory** in games (Ryan & Deci): competence, autonomy, relatedness.
- **Skill atom** (Daniel Cook, "The Chemistry of Game Design") — every interaction is *action → simulation → feedback → modeling*. This maps **exactly** onto a sim game: slider adjustment → equipment response → gauge feedback → mental model update.

---

## 10. Hosting, Analytics, and Deployment

### Netlify
- The current static-site setup is already optimal. Add:
  - **Netlify Functions** for any score-validation logic you don't want in Supabase Edge Functions.
  - **Netlify Forms** for non-game feedback (no JS state needed).
  - **Branch previews** for A/B testing scenarios.

### Analytics

- **PostHog** — free tier is *1 million events/month + 5,000 session recordings + 1M feature flag requests*, per the PostHog real-time analytics writeup: *"PostHog has the most generous free tier of any tool with serious real-time features… Most small teams can stay on the free plan indefinitely."* Built-in funnels, cohorts, session replay, feature flags, **and A/B testing** (next section). Pay-as-you-go beyond free at $0.00031/event. **This is the right choice for game-event tracking.**
- **Plausible** ($9/mo for 10k pageviews) — privacy-first, simple. Good for "how many people visit" but lacks deep event tracking; *"Key features like funnels, custom properties, and ecommerce tracking require the Business plan ($19/mo+)."*
- **Umami** — self-hostable alternative to Plausible. Free if you run it.
- **Fathom** — Plausible competitor, slightly cheaper at high pageview tiers ($15 vs $19 at 100K).

### A/B Testing
- **PostHog Feature Flags + Experiments** — built into the free tier. Test variant scenarios (e.g., does showing equipment health as a number vs a bar increase scenario completion?).
- **GrowthBook** — open-source alternative.

### Game-Specific Event Tracking Recipes for PostHog
```js
posthog.capture('scenario_started', { scenario_id, difficulty, initial_conductivity });
posthog.capture('boiler_tripped', { time_to_trip_sec, root_cause, scenario_id });
posthog.capture('mastery_score_improved', { previous, current, delta });
posthog.capture('addiction_loop_completed', { runs_per_session, time_to_quit_sec });
```
Then build a funnel: `scenario_started → first_slider_adjusted → conductivity_pinned → scenario_completed`. The drop-off points tell you exactly where to add juice.

---

# Recommendations (Staged)

## Stage 1 — Ship the MVP "Game Layer" in 1–2 weekends
1. Add **Zustand** for `gameStore` (current scenario, equipment health, score, timer).
2. Wrap each existing slider with **noUiSlider** (or keep native, but add a `change` event that fires `gameStore.actions.adjustSlider`).
3. Add **JustGage v2** OR **canvas-gauges** for conductivity ceiling, equipment health, and cycles-of-concentration gauges.
4. Add **GSAP** for one tween: gauge needle snapping + a "score counts up" effect.
5. Add **canvas-confetti** + **ZzFX** for win moments.
6. Add **Howler.js** for one alarm sound on trip.
7. Save state to **localStorage** (skip Dexie until you have multiple scenarios).
8. Push to Netlify; wire **PostHog** with five custom events.

**Benchmark to advance:** ≥30% of session-2 users return for session-3 within 7 days.

## Stage 2 — Scenario Library + Failure Modes (weeks 3–6)
1. Move state to **XState v5** for the failure-mode logic (`stable → fouling → alarming → tripped → recoverable`).
2. Move saves to **Dexie.js** with `useLiveQuery` for reactive UI.
3. Author 10 scenarios manually. Then package the scenario schema as an **Anthropic Skill** and generate 100 more with Claude.
4. Add **Supabase leaderboard** with RLS pattern above. Validate scores via SECURITY DEFINER function.
5. Add **tsParticles** for ambient "steam" particles around the boiler diagram.

**Benchmark to advance:** Median time-to-quit per session > 12 minutes, with 3+ scenarios per session.

## Stage 3 — Polish & Audience Expansion (weeks 7+)
1. Run a **PostHog feature flag experiment** on tutorial styles (guided vs throw-in).
2. Add a procedural scenario generator using **simplex-noise** for parameter drift curves.
3. (Optional) Build an animated boiler schematic with **Phaser 4** or **PixiJS** + **Miniplex**.
4. (Optional) Use **game-asset-mcp** to generate equipment iconography.

**Kill the project if:** by Stage 3, < 20% of users complete a 2nd scenario. The "fun" isn't there yet.

---

# Caveats

- **GSAP is now fully free for commercial use as of April 2025.** Per Webflow's official blog post "Webflow makes GSAP 100% free" (April 2025): *"Whether or not you're a Webflow customer, you can leverage all of GSAP's tools completely free of charge, including the previously paid Club plugins… We're also expanding the standard license to cover commercial use, so you're fully empowered to use GSAP anywhere, at no cost to you."* All formerly paid plugins (SplitText, MorphSVG, Physics2D, ScrollSmoother) are now free for all uses. (Earlier industry guides — including some quoted elsewhere in this report's comparison sections — predate this change.)
- **PhET sims are CC BY 4.0** as compiled HTML files, but their *internal libraries* (Joist, Scenery) are licensed individually — verify before pulling source.
- **`react-gauge-chart` is largely unmaintained** (last release v0.4.0 in July 2021). Use the active fork `srujithm/react-advanced-gauge-chart` or pick `JustGage` instead.
- **Phaser 4 is GA, not beta.** The CDN serves `phaser@4.1.0` and the project's release page describes it as *"the biggest release in Phaser's history."* Some third-party 2025 framework reviews still describe it as beta — those are outdated.
- **AI-generated scenarios** need a human review step before being shipped to learners — Claude will sometimes invent plausible-sounding but physically incorrect water-chemistry relationships. Lock the math model in code; let the LLM only choose *parameters*, not equations.
- **Mobile haptics are inconsistent**: `navigator.vibrate` works on Android Chrome, is ignored on iOS Safari. Don't make game feedback depend on it.
- **Supabase Realtime + RLS** has a learning curve — *"Realtime subscriptions respect RLS policies. Users only receive updates for rows they can access. Make sure your SELECT policies cover the rows users should receive in real-time."*
- **LocalForage is in maintenance mode** — don't pick it for new IndexedDB work in 2026; choose Dexie or idb.
- **Engine performance benchmarks** (Shirajuki/js-game-rendering-benchmark) measured Kaboom/Kaplay at 3 FPS in 2D-sprite stress tests, but the developer experience is widely praised — *performance is not the only axis*. For your dashboard sim, none of this matters; you're rendering ~20 UI elements, not 5,000 sprites.