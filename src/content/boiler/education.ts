/**
 * Boiler module education content.
 *
 * Ported verbatim from v0-source/components/game/education-rail.tsx. The
 * wording is Connor's voice and stays untouched until the Cowork-side
 * blueprint-game-voice skill reviews it. Only the typing was reshaped:
 * anonymous Record value-types in v0 became named interfaces here so the
 * shapes are explicit and importable.
 *
 * See docs/v0-audit.md "Education content" for the carry-forward plan.
 */

/**
 * Hover, click, and long-press context emitted by interactive elements
 * (sliders, gauges, diagram components, formula labels, readouts). Drives
 * which content panel the EducationRail renders.
 */
export interface EducationContext {
  type: 'default' | 'slider' | 'gauge' | 'component' | 'formula' | 'readout'
  id?: string
  formulaData?: Record<string, number | string>
}

export interface SliderContent {
  title: string
  formula?: string
  explanation: string
  chapter: string
}

export interface GaugeContent {
  title: string
  explanation: string
  healthy: string
  warning: string
  critical: string
  chapter: string
}

export interface ComponentContent {
  title: string
  description: string
  chapter: string
  relatedSliders?: string[]
}

export interface FormulaContent {
  title: string
  formula: string
  calculation: (data: Record<string, number | string>) => string
  chapter: string
}

export interface ReadoutContent {
  title: string
  explanation: string
  chapter: string
}

export interface DefaultContent {
  title: string
  body: string
  attribution: string
}

// Content database for sliders - Connor's voice, 2-4 sentences
export const SLIDER_CONTENT: Record<string, SliderContent> = {
  sulfiteFeed: {
    title: 'Sulfite Feed Rate',
    formula: '2 Na₂SO₃ + O₂ → 2 Na₂SO₄',
    explanation:
      'Sodium sulfite scavenges dissolved oxygen before it can pit your tubes. The field rule is simple: 10 ppm sulfite per 1 ppm oxygen, targeting 20-60 ppm residual in the boiler. Too little and you get pitting. Too much and you waste chemical.',
    chapter: 'Ch. 13: Oxygen Scavengers',
  },
  blowdownRate: {
    title: 'Blowdown Rate',
    formula: 'Blowdown % = (Feedwater TDS / Boiler TDS) × 100',
    explanation:
      'Blowdown is how you remove the dissolved solids that concentrate as steam leaves the drum. Insufficient blowdown lets conductivity climb until you get carryover. Excessive blowdown wastes heat, water, and treatment chemicals.',
    chapter: 'Ch. 13: Blowdown Systems',
  },
  chemFeed: {
    title: 'Chemical Feed Rate',
    formula: 'Feed Rate = (Steam Load × Target ppm) / (% Active × 8.34)',
    explanation:
      'Your alkalinity and phosphate program maintains pH and precipitates hardness before it becomes scale. Feed rate must match steam load—underfeed and you lose corrosion protection, overfeed and you waste money and risk caustic attack.',
    chapter: 'Ch. 13: Internal Treatment',
  },
  cyclesTarget: {
    title: 'Cycles of Concentration Target',
    formula: 'COC = Boiler Water TDS / Makeup Water TDS',
    explanation:
      'Cycles tell you how many times the dissolved solids have concentrated versus your makeup water. Higher cycles save water and chemicals, but increase scale and carryover risk. Most industrial boilers run 4-8 cycles depending on makeup quality.',
    chapter: 'Ch. 13: Concentration and Cycles',
  },
  condensateReturn: {
    title: 'Condensate Return Rate',
    formula: 'Makeup % = 100% − Condensate Return %',
    explanation:
      'Condensate is distilled water—the purest water in your system. Every percent you return saves makeup water, chemicals, and fuel. Low return rates usually mean steam trap failures or process losses worth investigating.',
    chapter: 'Ch. 13: Condensate Systems',
  },
}

// Content database for gauges - ranges in Connor's voice
export const GAUGE_CONTENT: Record<string, GaugeContent> = {
  pressure: {
    title: 'Steam Drum Pressure',
    explanation:
      'Operating pressure determines your steam temperature and affects everything from treatment chemistry to blowdown losses. This boiler is rated for 150 PSI normal operation.',
    healthy: '100-150 PSI: Normal operating range for this boiler class.',
    warning:
      'Below 90 or above 160 PSI: Process upset likely. Check firing rate and steam demand.',
    critical:
      'Below 80 or above 180 PSI: Automatic trip imminent. Safety valve lifts at 185.',
    chapter: 'Ch. 14: Pressure Control',
  },
  conductivity: {
    title: 'Boiler Water Conductivity',
    explanation:
      'Conductivity is your proxy for total dissolved solids. It tells you how concentrated the boiler water has become. This is the measurement that drives your blowdown decisions.',
    healthy: '2000-3000 μS/cm: Good control, acceptable carryover risk.',
    warning:
      '3000-3500 μS/cm: Elevated TDS. Increase blowdown or check cycles.',
    critical:
      'Above 3500 μS/cm: Carryover and foaming risk. Immediate blowdown required.',
    chapter: 'Ch. 13: Concentration and Cycles',
  },
  ph: {
    title: 'Boiler Water pH',
    explanation:
      'pH tells you if your alkalinity program is working. The goal is to keep the boiler water alkaline enough to prevent corrosion but not so alkaline you cause caustic attack.',
    healthy: '10.5-11.5: Ideal range for phosphate programs.',
    warning: '9.5-10.5 or 11.5-12.0: Adjust chemical feed to correct.',
    critical:
      'Below 9.5 or above 12.0: Corrosion or caustic gouging risk. Stop and investigate.',
    chapter: 'Ch. 13: pH and Alkalinity',
  },
  cycles: {
    title: 'Cycles of Concentration (Actual)',
    explanation:
      'This is your actual cycles right now—calculated from conductivity ratio. Compare it to your target to see if the blowdown system is keeping up.',
    healthy: '4-7 cycles: Economic operation with acceptable risk.',
    warning: '3-4 or 7-8 cycles: Either wasting blowdown or pushing limits.',
    critical:
      'Below 3 or above 9 cycles: System not responding to controls. Check valves and sensors.',
    chapter: 'Ch. 13: Cycles Control',
  },
}

// Content database for diagram components - Connor's voice, 2-4 sentences
export const COMPONENT_CONTENT: Record<string, ComponentContent> = {
  drum: {
    title: 'Steam Drum',
    description:
      "The heart of your water-tube boiler. This is where steam separates from boiler water, where you measure conductivity and pH, and where chemical feed enters. The normal water level mark shows you've got enough water to keep tubes covered without flooding the steam separators.",
    chapter: 'Ch. 13: Steam Generation',
    relatedSliders: ['chemFeed', 'cyclesTarget'],
  },
  mudDrum: {
    title: 'Mud Drum (Lower Drum)',
    description:
      'The collector at the bottom of the circulation loop. Sediment and sludge settle here, which is why your bottom blowdown valve is connected to it. Downcomer tubes carry water down from the steam drum; riser tubes carry the steam/water mixture back up after absorbing heat from the furnace.',
    chapter: 'Ch. 13: Boiler Internals',
    relatedSliders: ['blowdownRate'],
  },
  firebox: {
    title: 'Firebox / Furnace',
    description:
      "Where combustion happens. Fuel and air mix at the burner ports, flame radiates heat to the waterwall tubes. Refractory protects the shell. The firing rate responds to steam demand, but you can only push it so hard before you exceed the boiler's steaming capacity.",
    chapter: 'Ch. 14: Combustion Systems',
  },
  deaerator: {
    title: 'Deaerator',
    description:
      "The deaerator heats incoming feedwater to its boiling point using live steam, driving dissolved oxygen and CO₂ out of solution. A healthy DA delivers feedwater below 10 ppb dissolved oxygen. If your DA isn't working, all that oxygen ends up pitting your boiler tubes.",
    chapter: 'Ch. 13: The Feedwater Tank',
    relatedSliders: ['sulfiteFeed'],
  },
  softener: {
    title: 'Water Softener',
    description:
      'The first line of defense against scale. Ion exchange resins swap calcium and magnesium for sodium, turning hard water into soft water. When the softener exhausts, hardness breaks through and your boiler starts scaling. Watch your softener discharge hardness—zero is the only acceptable number.',
    chapter: 'Ch. 12: External Treatment',
  },
  feedPump: {
    title: 'Boiler Feed Pump',
    description:
      'A high-pressure centrifugal pump that overcomes boiler operating pressure to deliver feedwater to the drum. Sized for maximum steaming rate plus margin. If this pump fails or cavitates, you lose feedwater flow and the low-water cutoff trips the burner.',
    chapter: 'Ch. 13: Feedwater Systems',
    relatedSliders: ['condensateReturn'],
  },
  blowdownValve: {
    title: 'Surface Blowdown Valve',
    description:
      "This valve skims concentrated water from near the normal water level, where TDS concentration is highest. It's your primary tool for controlling cycles of concentration. The blowdown rate slider adjusts this valve's position.",
    chapter: 'Ch. 13: Blowdown Systems',
    relatedSliders: ['blowdownRate', 'cyclesTarget'],
  },
  safetyValve: {
    title: 'Safety Relief Valves (PSV-101, PSV-102)',
    description:
      "Spring-loaded valves that lift at set pressure to prevent overpressure. ASME code requires enough capacity to relieve maximum steaming rate. Two independent valves provide redundancy. Never isolate, gag, or tamper with safety valves—they're the last line of defense.",
    chapter: 'Ch. 14: Boiler Safety',
  },
  levelGlass: {
    title: 'Gauge Glass / Level Column',
    description:
      'A sight glass showing actual water level in the steam drum. The NWL mark indicates proper operating level—high enough to keep tubes covered, low enough to leave steam separation space. Low water is the single most dangerous boiler condition.',
    chapter: 'Ch. 14: Level Controls',
  },
  condensateReceiver: {
    title: 'Condensate Receiver',
    description:
      'Collects condensate returning from steam traps throughout the plant. This water is distilled-pure and still hot—returning it saves makeup water, treatment chemicals, and fuel. Low level in the receiver usually means steam trap failures somewhere in the system.',
    chapter: 'Ch. 13: Condensate Systems',
    relatedSliders: ['condensateReturn'],
  },
  sulfiteInjection: {
    title: 'Sulfite Injection Point',
    description:
      'The oxygen scavenger enters here, upstream of the boiler. Field rule: feed 10 ppm sulfite per 1 ppm dissolved oxygen to maintain a 20-60 ppm residual in the boiler. The sulfite reacts with any oxygen the deaerator missed before it can reach the boiler tubes.',
    chapter: 'Ch. 13: Oxygen Scavengers',
    relatedSliders: ['sulfiteFeed'],
  },
  chemInjection: {
    title: 'Chemical Feed Point',
    description:
      'Where your internal treatment program enters the system—typically a blend of phosphate, polymer, and alkalinity builders. Feed rate must match steam load. This injection point is downstream of the feedwater regulator so chemicals reach the drum continuously.',
    chapter: 'Ch. 13: Internal Treatment',
    relatedSliders: ['chemFeed'],
  },
}

// Formula data for long-press reveal
export const FORMULA_CONTENT: Record<string, FormulaContent> = {
  cycles: {
    title: 'Cycles of Concentration',
    formula: 'COC = Boiler Water Conductivity / Feedwater Conductivity',
    calculation: (data) =>
      `Current: ${data.boilerConductivity} / ${data.feedwaterConductivity} = ${data.cycles}`,
    chapter: 'Ch. 13: Engineering Notes',
  },
  blowdown: {
    title: 'Blowdown Percentage',
    formula: 'Blowdown % = 1 / (COC - 1) × 100',
    calculation: (data) =>
      `At ${data.cycles} cycles: 1 / (${data.cycles} - 1) × 100 = ${((1 / (Number(data.cycles) - 1)) * 100).toFixed(1)}%`,
    chapter: 'Ch. 13: Engineering Notes',
  },
  sulfite: {
    title: 'Sulfite Demand',
    formula:
      'Stoichiometric: 7.88 ppm Na₂SO₃ per 1 ppm O₂\nField rule: 10 ppm Na₂SO₃ per 1 ppm O₂',
    calculation: (data) =>
      `At ${data.dissolvedOxygen} ppm O₂: ${(Number(data.dissolvedOxygen) * 10).toFixed(0)} ppm sulfite feed needed`,
    chapter: 'Ch. 13: Engineering Notes',
  },
  chemFeed: {
    title: 'Chemical Feed Rate',
    formula: 'Feed Rate = (Steam Load × Target ppm) / (% Active × 8.34)',
    calculation: () => `Adjust feed to maintain pH 10.5-11.5 in boiler water`,
    chapter: 'Ch. 13: Engineering Notes',
  },
  condensate: {
    title: 'Condensate Return Economics',
    formula: 'Makeup % = 100% − Condensate Return %\nFuel Savings ∝ Return %',
    calculation: (data) =>
      `At ${data.cycles} cycles: Higher return = less makeup treatment needed`,
    chapter: 'Ch. 13: Engineering Notes',
  },
}

// Content database for readout long-press - Connor's voice, detailed context
export const READOUT_CONTENT: Record<string, ReadoutContent> = {
  ph: {
    title: 'Boiler Water pH',
    explanation:
      'Steam boiler pH target: 10.5 to 11.5. Below 10, corrosion accelerates. Above 12, caustic embrittlement and carryover risk climb. The chemistry envelope is narrower than it looks.',
    chapter: 'Ch. 13: Inside the Boiler',
  },
  coc: {
    title: 'Current Cycles of Concentration',
    explanation:
      'Cycles of Concentration = Boiler Water Conductivity / Feedwater Conductivity. Low-pressure boilers can run 30-50 cycles on clean feedwater. Each cycle reduces blowdown and saves fuel.',
    chapter: 'Ch. 13: Concentration and Cycles',
  },
  fwTemp: {
    title: 'Feedwater Temperature',
    explanation:
      'Feedwater temperature, leaving the deaerator. Target: 206°F at typical DA pressures. Below 200°F, dissolved oxygen rises and the sulfite scavenger gets overwhelmed. The temperature paradox: corrosion accelerates faster than oxygen leaves the water.',
    chapter: 'Ch. 13: The Feedwater Tank',
  },
  condRtn: {
    title: 'Condensate Return Percentage',
    explanation:
      "Condensate return percentage. The single most important variable in the boiler circuit. 90% return is healthy; 40% means lost energy, lost water, and cascading chemistry problems. Connor: 'Liquid gold.'",
    chapter: 'Ch. 13: The Steam-Condensate Loop',
  },
  pressure: {
    title: 'Steam Drum Pressure',
    explanation:
      'Steam pressure, measured at the boiler outlet. Operating range varies by boiler design and process requirements. Drop below the process minimum and downstream operations starve. Climb above the safety limit and the PSV-101/PSV-102 reliefs lift.',
    chapter: 'Ch. 13: Steam Generation',
  },
  conductivity: {
    title: 'Boiler Water Conductivity',
    explanation:
      'Boiler water conductivity. Proxy measurement for total dissolved solids. ASME limit for this pressure tier: roughly 3500 μS/cm. Above the limit, foaming and carryover risk become real. The conductivity controller drives the surface blowdown valve.',
    chapter: 'Ch. 13: Engineering Notes, Cycles of Concentration',
  },
  sulfite: {
    title: 'Sulfite Residual',
    explanation:
      "Sulfite residual in the boiler. Connor's field rule: feed 10 ppm sulfite per 1 ppm dissolved oxygen to maintain a 20-60 ppm residual. Below 20: oxygen attacking metal. Above 60: wasting chemistry and adding TDS.",
    chapter: 'Ch. 13: Engineering Notes, Oxygen Scavenger Stoichiometry',
  },
}

// Default chapter content when nothing is hovered
export const DEFAULT_CONTENT: DefaultContent = {
  title: 'Chapter 13: The Boiler System',
  body: `The package firetube boiler is the workhorse of industrial steam generation. Water surrounds the combustion gases, absorbing heat through the tube walls. Dissolved solids concentrate as pure steam leaves the drum—this is why blowdown and chemical treatment aren't optional, they're essential.

Your job as the water treatment rep is to maintain the chemistry envelope: enough alkalinity to prevent corrosion, enough blowdown to control conductivity, and enough sulfite to scavenge oxygen. Get it right and the boiler runs for decades. Get it wrong and you're replacing tubes.`,
  attribution: '— CWT Training Manual, 4th Edition',
}
