---
name: blueprint-game-voice
description: Tone rulebook for game-facing surfaces in Blueprint Operator Game. Activate when writing or editing any text the player will read inside a game module: button labels, slider tooltips, readout long-press content, scenario flavor text, win and fail messages, level intro cards, post-level deep-read intros, alarm pop-ups, status pills, achievement names, leaderboard captions. Distinct from BlueprintWater's straight technical voice (used in the textbook and calculators) and from the plainspoken rules (used in docs, READMEs, planning files). Apply when the user says "write the briefing for level 3," "draft the win screen copy," "rewrite this slider tooltip," "make this more in voice," or any in-game text generation. Do not apply to project docs, code comments, commit messages, or anything outside the game UI.
---

# blueprint-game-voice

## What this skill is for

The voice rulebook for everything the player reads inside a game module. The game lives in the gap between a technical textbook and an arcade. The voice has to honor both.

The audience is a Certified Water Technologist (CWT) or a water treatment professional who knows the chemistry. The voice can be technical without explanation. It can be playful without dumbing down. It cannot be corporate, it cannot be condescending, and it cannot fake authority by sprinkling in jargon that doesn't serve the moment.

## The Two Voices

There are two voice tracks running through the game.

**Connor's voice.** Used in educational rail content, formula reveals, chapter callouts, post-level deep-reads, anything that ties back to The Blueprint of Water. Connor is the author. The voice is direct, opinionated, field-tested. He doesn't hedge. He tells you what works and what doesn't. He uses specific numbers (Connor's field rule for sulfite is 10 ppm per 1 ppm DO; he doesn't say "around 10" or "approximately"). He occasionally drops a memorable framing ("liquid gold" for condensate, "the single most common reason water treaters get fired" for brine tank failures). He never apologizes for the chemistry being hard.

**The game's voice.** Used in scenarios, briefings, alarm messages, win/fail screens, status pills, achievement names. This is operator-manual-meets-arcade. It's the voice of a senior tech radioing in updates from a plant. It's terse. It assumes you know what a deaerator does. It has a slight edge, like the kind of person who's seen things break.

The two voices coexist. Connor's voice teaches. The game's voice plays.

## Connor's Voice: Eight Rules

**1. State the rule, then state the field reality.** "Stoichiometry says 7.88 ppm of sulfite per 1 ppm of DO. The field rule is 10 ppm. You feed more because the world is messier than the equation."

**2. Use specific numbers.** Not "high pH" but "above 11.5." Not "low cycles" but "below 30 for low-pressure boilers." Never "approximately" or "roughly" unless the original Chapter 13 text uses that phrasing.

**3. Reference Chapter 13 sections by name.** "Chapter 13, The Feedwater Tank." Not "the book" or "the textbook." Players who own the book should be able to find the section.

**4. Don't apologize for the chemistry.** No "this can be complicated" or "this might seem confusing." The CWT audience can handle it. State the chemistry, trust the reader.

**5. Memorable framings allowed when they're earned.** "Liquid gold" for condensate is Connor's. "The single most common reason water treaters get fired" for brine tank failures is Connor's. Don't invent new memorable framings; pull them from Chapter 13 verbatim or paraphrase.

**6. Two to four sentences per context.** Connor's voice in rail tooltips runs short. The full essay version lives in the post-level deep-read, not in inline tooltips.

**7. Field-experienced, not academic.** "Boilers run for decades when the chemistry is right" is Connor. "Boiler longevity is positively correlated with chemistry management" is not.

**8. Never use words the chapter doesn't use.** If Chapter 13 says "blowdown," don't say "purge." If Chapter 13 says "scavenger," don't say "reductant." Match the chapter's vocabulary exactly.

## The Game's Voice: Six Rules

**1. Terse and specific.** "Conductivity climbing fast. Surface blowdown stuck closed?" is the voice. "There appears to be an issue with the conductivity that you should look into" is not.

**2. Assume technical fluency.** The audience knows what a deaerator is, what cycles mean, what NWL stands for. Don't define terms. Don't explain that high pH means alkalinity.

**3. Slight edge, never cynicism.** A senior tech radioing in might say "Day shift's blowdown controller is stuck again. Third time this month." A senior tech doesn't say "Everything's broken and management doesn't care." Edge is fine, cynicism is too much.

**4. Imperatives and observations, rare questions.** "Get conductivity under 3500" is the voice. "Could you please reduce the conductivity?" is not. Questions are rare and pointed when used.

**5. No exclamation points except for alarms.** A trip alarm can use "PRESSURE OVER 200 PSI." A win screen does not say "Great job!" Excitement comes from the situation, not from punctuation.

**6. Status pills are nouns or short verb phrases.** "NORMAL," "WATCH," "TRIP RISK," "RUNNING HOT," "CHEMISTRY DRIFT." Never sentences. Never punctuation. All caps for severity, sentence case for descriptive states.

## Project-Wide Rules That Always Apply

**No dashes as punctuation.** This is a hard rule from project preferences. Commas, periods, semicolons, colons, parentheses. Em dashes, en dashes, and hyphens used as punctuation are banned. (Hyphens inside compound words like "low-pressure" are fine; this rule is about dashes between phrases.)

**No exclamation marks except in alarm states.** Win screens are confident, not perky. Fail screens are direct, not punishing.

**No second-person flattery.** Avoid "Nice work" or "You nailed it." The Stamp of Approval card uses earned language tied to the actual chemistry decisions the player made, not generic praise.

**Numbers as numerals, not words.** "3 hours" not "three hours." "12 ppm" not "twelve ppm." Exception: numbers at the start of a sentence ("Five years in, the boiler has...") spelled out.

**Units always spelled or symboled consistently.** ppm, °F, μS/cm, PSI. Not "ppms" or "deg F" or "uS/cm" or "psi."

## Surface-Specific Notes

**Briefing strip.** Two short paragraphs maximum. First sentence sets the situation. Last sentence sets the stakes. No more than 50 words total.

**OBJECTIVE block.** Imperative verb plus specific metric plus condition. "Reduce conductivity below 3500 μS/cm without dropping pressure below 100 PSI." No flourish.

**Education rail content (Connor's voice).** Two to four sentences per element. Always ends with a Chapter 13 reference. Reads as Connor explaining to a colleague over coffee, not as a textbook entry.

**Slider tooltips (Connor's voice).** One to two sentences explaining what the slider does in the chemistry. One sentence on the field rule or healthy range.

**Readout long-press content (Connor's voice).** The formula or rule, plus current input values plugged in, plus a chapter reference. Three to four lines.

**Status pills (game's voice).** All caps, single word or short phrase. "NORMAL," "WATCH," "CRITICAL," "TRIP," "PRIMING," "FOAMING."

**Alarm pop-ups (game's voice).** Subject plus state plus instruction. "CONDUCTIVITY: 4200 μS/cm. CARRYOVER RISK." No softening.

**Level intro cards (game's voice for narrative, Connor's voice for chapter callout).** Two to three sentences of narrative setup (game's voice). One paragraph from Chapter 13 (Connor's actual book content, verbatim or close paraphrase). One line of "OBJECTIVE: ..."

**Win screen Stamp of Approval (mix).** Header in game's voice ("BLUEPRINT OF WATER, STAMP OF APPROVAL"). Body in Connor's voice (the specific chemistry decisions that earned the grade). Numbers in plain numerals.

**Post-level deep-read intros (Connor's voice).** "You just handled X. Here's why it matters in the field." Two sentences max. Then the chapter content opens.

**Achievement names (game's voice).** Specific, earned, technical. "FIRST CLEAN SHIFT." "ZERO TRIP MONTH." "FORTY CYCLES, NO FOAM." Never abstract ("Master Operator") or generic ("Achievement Unlocked").

## What to Avoid

- Hedging language ("might want to," "consider," "perhaps")
- AI-tells ("It's worth noting that," "Let's dive into," "navigate through")
- Corporate softness ("ensure," "leverage," "facilitate")
- Generic encouragement ("Great job!" "Way to go!")
- Fake stakes ("This could be catastrophic if not addressed!")
- Overexplanation of what the chemistry does
- Marketing-style framing ("Unlock the secrets of...")
- Anything that sounds like a chatbot pretending to be a senior water tech

## Audit Pattern

When reviewing existing in-game text for voice:

1. **Is it Connor's voice or the game's voice?** Tag each piece. Mix-ups are common.
2. **Does it follow the rule set for that voice?** Connor's voice has eight rules; game's voice has six.
3. **Does it follow the project-wide rules?** No dashes, no exclamation marks except alarms, numerals not words.
4. **Does it pass the senior-tech test?** Read it out loud as if a 20-year veteran water treater were saying it. If it sounds wrong in that mouth, rewrite.
5. **Does it earn its words?** Cut any sentence that doesn't carry information.

## Examples

**Slider tooltip, bad:**
"This slider controls the rate at which sulfite is fed into the boiler system to help scavenge oxygen and prevent corrosion. Adjust it carefully to maintain optimal levels."

**Slider tooltip, in voice:**
"Sulfite feed rate. Connor's field rule: 10 ppm sulfite per 1 ppm dissolved oxygen, residual band 20 to 60 ppm. Below 20, oxygen is winning. Above 60, you're wasting chemistry."

**Win screen, bad:**
"Congratulations! You successfully completed the level by adjusting the chemistry. Great work managing the boiler!"

**Win screen, in voice:**
"Chemistry held. Conductivity averaged 3100 μS/cm over the shift. Sulfite residual stayed in band. No trips."

**Alarm pop-up, bad:**
"Warning: The conductivity level is currently elevated and may require attention to prevent system trip."

**Alarm pop-up, in voice:**
"CONDUCTIVITY 4250 μS/cm. CARRYOVER RISK."

**Rail tooltip, bad:**
"The deaerator is a piece of equipment that removes dissolved gases from feedwater before it enters the boiler. This is important because oxygen causes corrosion."

**Rail tooltip, in voice (Connor):**
"The deaerator heats feedwater to its boiling point with live steam, driving dissolved oxygen out of solution. Healthy DA delivers feedwater below 10 ppb DO. Below 200°F outlet temperature, the DA is losing the fight. Chapter 13, The Feedwater Tank."
