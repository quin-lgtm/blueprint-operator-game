---
name: game-juice-audit
description: Audit feedback density on any interactive surface in Blueprint Operator Game. Activate when the user says "juice audit," "audit the boiler module," "is this game feeling juicy enough," "review the feedback density," "what's missing from the alarm states," or before any module ships to confirm every meaningful state change has a visual or audio response. Walks the surface element by element, lists missing feedback, suggests specific GSAP/Pixi/Howler/ZzFX patterns to add, and outputs a juice gap report. Does not write the implementation; produces a prioritized list of gaps and recommended patterns. Pairs with the rendering work in PLANNING.md §8.
---

# game-juice-audit

## What this skill does

Audits an interactive surface (a module, a screen, a single interaction) for feedback density. A game that feels good has a visual or audio response to every meaningful state change. A game that feels flat has state changes that happen silently.

This skill walks a surface, identifies every state change, asks "what feedback fires when this happens?", and lists the gaps. Output is a prioritized juice gap report, not code.

## The Core Principle

**Every meaningful state change deserves a visual or audio response.**

State changes worth feedback:

- Slider drag: visual change on the diagram (component highlight, pipe pulse intensifies)
- Gauge needle movement: weight, overshoot, settle (not a linear lerp)
- Readout value change: small tick or color flash on the new value
- Threshold cross (good to warning, warning to critical): color shift on the readout, status pill change, optional alarm sound
- Predicate transition (fail condition becomes true): cinematic moment with screen shake, copper bloom, alarm pop-up, alarm sound
- Score change: number ticks up with a tween, optional copper flash
- Grade tier reveal: stamp press with impact, particles, sound
- Level start: dramatic intro card animation, settling into game state
- Level end: win or fail cinematic
- Click on diagram component: glow pulse plus optional click sound
- Hover on slider: cross-highlight on diagram component, faint glow
- Education rail content change: slide or fade transition
- Trend trace update: pulse on the live indicator dot

State changes NOT worth feedback (or feedback that should be minimal):

- Background diagram ambient motion (already ambient; no extra needed)
- Settled value displays at steady state (no change, no feedback)
- Routine UI navigation (clicking between levels in the select strip)

## The Six Juice Channels

Feedback comes through six channels. A juiced surface uses several at once for important moments.

### Channel 1: Motion (via GSAP for React DOM, Pixi for canvas)

- Needle motion: weight, overshoot, settle
- Number tweens: tick up character by character
- Slide transitions: rail content sliding in
- Pulse animations: components glowing on hover or activation
- Screen shake: on hard trips
- Cinematic camera moves (Pixi): zoom to a component, pan to follow a cascade

### Channel 2: Color

- Status pill color (cream → yellow → copper → red)
- Readout value color when in warning/critical bands
- Component outline color when alarmed
- Trace color shift when a value crosses a threshold

### Channel 3: Light and Bloom (Pixi)

- Copper bloom pulse on alarmed components
- Heat distortion above the firebox at high firing rate
- Bright flash on trip events
- Subtle glow on the currently hovered slider's target component

### Channel 4: Particles (Pixi)

- Steam wisps from the steam outlet (volume = pressure)
- Combustion flames in the firebox
- Sparks on trip cinematics
- Confetti on S-tier grades (subtle, monochrome copper)
- Particle bloom outward from the Stamp of Approval impact

### Channel 5: Sound (Howler for ambient and alarms, ZzFX for clicks and beeps)

- Ambient: low-volume plant hum, water flow, occasional steam release
- Alarm: copper-toned warning tone when readings cross critical
- Trip: sharp impact sound, briefly louder
- Slider click: subtle tick (ZzFX procedural)
- Stamp of Approval: satisfying thud
- Level win: short positive musical phrase
- Level fail: low descending tone

### Channel 6: Haptics (mobile only; Vibration API)

- Subtle pulse on slider value crossing a threshold
- Sharper pulse on trip events
- Stronger pulse on Stamp of Approval reveal

(BlueprintWater is primarily desktop; haptics may be deprioritized.)

## The Audit Workflow

### Step 1: Define the surface scope

Confirm what's being audited:

- A whole module ("audit the boiler module")
- A specific screen ("audit the win screen")
- A specific interaction ("audit the slider experience")

If the user is vague, ask which.

### Step 2: List every state change in the surface scope

For a whole module audit, enumerate:

- Every slider in the controls panel
- Every gauge on the diagram
- Every readout (inline, free-floating, gauge-internal)
- Every diagram component (vessels, pumps, valves)
- Every predicate (fail condition)
- Every score-affecting event
- Every narrative beat trigger
- Every level transition (start, win, fail)

For a focused audit (just the alarm states, just the win screen), list the state changes within that scope.

### Step 3: For each state change, identify expected feedback

Walk through every state change. For each, write down:

- What visual feedback should fire (motion, color, bloom, particles)?
- What audio feedback should fire (sound)?
- What haptic feedback should fire (if mobile in scope)?
- Across how many channels does this state change deserve feedback?

A minor state change (sampling frequency slider moving from 30 to 15) might deserve a single small feedback (color flash on the slider value). A major state change (high conductivity trip) deserves feedback across all six channels.

### Step 4: Compare expected vs actual

For each state change, check the current implementation:

- Does the expected feedback exist?
- Is the feedback hitting the right channels?
- Is the feedback proportional to the importance of the state change?
- Is the feedback distinct from other feedback (so the player can tell what just happened)?

Common gaps:

- State change fires no feedback at all
- State change fires feedback but on the wrong channel (silent visual change that should have a sound)
- State change fires feedback that's too subtle (a small color shift on a critical event)
- State change fires feedback that's too dramatic (screen shake on a minor warning)
- Multiple state changes share the same feedback (player can't distinguish them)

### Step 5: Prioritize the gaps

Not all gaps are equal. Prioritize:

**P0 (must fix before ship)**: Major state changes with no feedback at all. Fail conditions that fire silently. Score changes that don't visibly update.

**P1 (should fix before ship)**: Minor state changes with no feedback. State changes with proportionally insufficient feedback.

**P2 (polish before ship)**: State changes with feedback that works but could be more distinct, more satisfying, or better calibrated.

**P3 (nice to have)**: Polish that adds delight but isn't essential.

### Step 6: Recommend specific patterns

For each gap, suggest specific implementation patterns the team can pick up:

- "Add GSAP tween on the conductivity gauge needle when value changes: from value to new value with ease 'expo.out', duration 0.3s, with overshoot of 5%, settle to new value."
- "Add ZzFX procedural beep on slider value change: pitch 800Hz, duration 0.05s, volume 0.1."
- "Add Pixi bloom on the CBD-101 valve component when isHighConductivityTrip becomes true: copper color, 4px outer glow, pulsing at 1.2x scale for 0.5s, sustained until predicate becomes false."
- "Add Howler ambient loop 'plant-hum.mp3' at volume 0.15, looping. Duck to 0.05 when an alarm sound plays."

Recommendations should be specific enough that an engineer can implement them without further design decisions.

### Step 7: Output the juice gap report

Output a structured report:

```markdown
# Juice Gap Report: [Surface]

## P0 Gaps (must fix before ship)

### Gap 1: High conductivity trip has no audio feedback
**Current**: When isHighConductivityTrip becomes true, the readout turns red and the status pill changes to "TRIP." No sound, no haptic, no screen effect.
**Expected**: Cinematic feedback across multiple channels.
**Recommended patterns**:
- Pixi: copper bloom on the conductivity gauge, 2x scale pulse, sustained for 1s
- Pixi: screen shake, intensity 8px, duration 0.4s, ease 'power2.out'
- Howler: trip-alarm.mp3 at volume 0.6, single play
- GSAP: status pill color from cream to red with shake animation, 0.2s

### Gap 2: ...

## P1 Gaps (should fix before ship)

### Gap N: ...

## P2 Gaps (polish before ship)

### Gap N: ...

## P3 Gaps (nice to have)

### Gap N: ...
```

## What Good Juice Looks Like

Reference patterns from games and software that nail this:

- **Vampire Survivors**: every kill is a small particle burst plus a quiet click sound; major events (level up, new weapon) get bigger feedback. The hierarchy is clear.
- **Spelunky 2**: every door opens with a satisfying thud; every coin collected has a tiny chime; major events (boss defeated) get full cinematic treatment.
- **Apple Pay confirmation**: a single haptic pulse plus a checkmark animation. Two channels, satisfying, communicates "done."
- **iOS Reachability**: subtle haptic, subtle animation, no sound. Quiet feedback for a minor action.

The principle: feedback proportional to importance, feedback on multiple channels for important moments, feedback distinct so the player can tell what happened.

## Anti-Patterns to Avoid

**Anti-pattern 1: Feedback on every micro-event.** If every pixel of slider movement makes a sound, the player gets fatigued. Aggregate small changes; reserve audio for meaningful events.

**Anti-pattern 2: Same feedback for different events.** If every fail condition uses the same alarm sound and same screen shake, players can't tell what failed. Distinct feedback for distinct events.

**Anti-pattern 3: Feedback that masks the underlying state.** Particle effects that obscure readings. Screen shake that makes sliders hard to drag. Feedback should enhance, never interfere.

**Anti-pattern 4: Generic celebrations.** Win-screen confetti and "" tones that don't tie to what the player accomplished. Win feedback should reference the specific decisions the player made.

**Anti-pattern 5: Decorative feedback that fires constantly.** Ambient motion in the diagram is fine. Ambient motion in critical readout areas pulls attention from the readouts. Reserve attention-grabbing motion for state changes.

**Anti-pattern 6: Feedback that fires before the state actually changes.** A gauge needle that starts moving before the slider drag completes (predictive animation) confuses the player. Feedback follows state, doesn't anticipate it.

## Surface-Specific Notes

**Sliders**: subtle feedback on drag (small bloom, very quiet tick), proportional feedback on threshold cross (status pill update, optional alert sound if crossing critical).

**Gauges**: needle motion with weight on every change. Color band crossing produces a visible color change. Pinning at extremes (max or min) gets a dramatic visual treatment.

**Readouts**: tick animation on value change. Color shift on threshold cross. Long-press / click triggers a satisfying reveal of the rail content.

**Diagram components**: subtle ambient breathing (alive feel). Hover highlight on cursor approach. Click highlight on selection. Alarm bloom on relevant predicate true.

**Briefing strip**: settles in on level start with a subtle fade. Updates with attention-getting motion only if the objective changes mid-level.

**Status line**: status pill changes are themselves the feedback. No additional motion needed unless the pill goes to a critical state (which gets a brief flash).

**Level select**: subtle hover state on each level box. Unlocked level animations are short and reserved.

**Win screen Stamp of Approval**: the most juiced moment in the game. Multiple channels, cinematic, earned, shareable.

**Fail screen**: direct, brief, not punishing. Sharp impact sound, brief red flash, transition to retry option.

## Audit Cadence

Run a juice audit:

1. Before any module ships
2. After major rendering changes (e.g., when Pixi diagram lands)
3. When a playtester reports the game feels "flat" or "unresponsive"
4. After adding new failure modes (each new predicate needs its own juice)
5. Before recording a demo or screenshot for marketing

Output the report. Discuss with the team. Prioritize the P0s. Iterate.
