import { QuizQuestion } from '../types/bjt';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // BEGINNER
  {
    id: 'q-b1',
    difficulty: 'Beginner',
    category: 'Concept',
    prompt: 'Why is a Bipolar Junction Transistor (BJT) described as "bipolar"?',
    options: [
      'It requires both positive and negative power supplies to operate',
      'Both electrons and holes participate in current conduction',
      'It can only amplify AC signals with two polarities',
      'It has two collector terminals',
    ],
    correctIndex: 1,
    explanation:
      'In a BJT, both negatively charged electrons and positively charged holes contribute to charge transport across the junctions, unlike unipolar MOSFETs.',
  },
  {
    id: 'q-b2',
    difficulty: 'Beginner',
    category: 'Diagram',
    prompt:
      'Inspect the transistor schematic symbol shown. Identify the transistor type and the terminal with the arrow.',
    diagramHint: {
      kind: 'npn-symbol',
      label: 'Arrow points OUTWARD on bottom terminal',
    },
    options: [
      'PNP transistor; arrow indicates Collector',
      'NPN transistor; arrow indicates Emitter',
      'NPN transistor; arrow indicates Base',
      'PNP transistor; arrow indicates Emitter',
    ],
    correctIndex: 1,
    explanation:
      'The arrow is always on the Emitter terminal. An outward-pointing arrow ("Not Pointing iN") identifies an NPN transistor.',
  },
  {
    id: 'q-b3',
    difficulty: 'Beginner',
    category: 'MCQ',
    prompt:
      'Which region of a BJT has the highest doping concentration, and which has the largest physical area?',
    options: [
      'Base has highest doping; Emitter has largest area',
      'Collector has highest doping; Base has largest area',
      'Emitter has highest doping; Collector has largest area',
      'All three regions are identically doped and sized',
    ],
    correctIndex: 2,
    explanation:
      'The Emitter is heavily doped to inject carriers efficiently, the Base is ultra-thin and lightly doped to prevent recombination, and the Collector is largest to dissipate heat.',
  },
  {
    id: 'q-b4',
    difficulty: 'Beginner',
    category: 'Region',
    prompt:
      'To use an NPN BJT as a closed ON switch (digital logic switch), which operating region is required?',
    options: [
      'Cut-off region',
      'Forward Active region',
      'Saturation region',
      'Reverse Active region',
    ],
    correctIndex: 2,
    explanation:
      'In Saturation, both junctions are forward-biased and V_CE drops to ~0.2 V, allowing maximum circuit-limited current to flow like a closed switch.',
  },
  {
    id: 'q-b5',
    difficulty: 'Beginner',
    category: 'Numerical',
    prompt:
      'If a BJT has Base current IB = 40 µA and Collector current IC = 3.96 mA, what is the Emitter current IE?',
    options: ['3.92 mA', '4.00 mA', '4.36 mA', '0.40 mA'],
    correctIndex: 1,
    explanation:
      'By KCL, IE = IB + IC = 0.04 mA + 3.96 mA = 4.00 mA.',
  },

  // INTERMEDIATE
  {
    id: 'q-i1',
    difficulty: 'Intermediate',
    category: 'Region',
    prompt:
      'An NPN silicon transistor measures V_B = 2.7 V, V_E = 2.0 V, and V_C = 8.5 V. Determine its operating region.',
    diagramHint: {
      kind: 'junction-bias',
      vbe: 'V_BE = +0.7 V',
      vbc: 'V_BC = −5.8 V',
    },
    options: [
      'Cut-off',
      'Forward Active',
      'Saturation',
      'Reverse Active',
    ],
    correctIndex: 1,
    explanation:
      'V_BE = 2.7 − 2.0 = +0.7 V (EB junction Forward-biased), and V_BC = 2.7 − 8.5 = −5.8 V (CB junction Reverse-biased). Therefore it is in Forward Active mode.',
  },
  {
    id: 'q-i2',
    difficulty: 'Intermediate',
    category: 'Numerical',
    prompt:
      'A BJT has a common-base current gain α = 0.99. What is its common-emitter current gain β?',
    options: ['0.99', '49.5', '99', '100'],
    correctIndex: 2,
    explanation:
      'Using β = α / (1 − α) = 0.99 / (1 − 0.99) = 0.99 / 0.01 = 99.',
  },
  {
    id: 'q-i3',
    difficulty: 'Intermediate',
    category: 'Diagram',
    prompt:
      'In this configuration, the Base is AC-grounded, input is applied at the Emitter, and output is taken from the Collector. Which statement is true?',
    diagramHint: {
      kind: 'cb-config',
      label: 'Common Base (CB)',
    },
    options: [
      'It provides high current gain and 180° phase inversion',
      'It has very low input impedance and current gain α < 1',
      'It is mainly used as an impedance-matching voltage buffer',
      'Its output impedance is lower than its input impedance',
    ],
    correctIndex: 1,
    explanation:
      'Common Base (CB) has very low input impedance (~10–50 Ω), current gain α < 1, high voltage gain, zero phase inversion, and great high-frequency performance.',
  },
  {
    id: 'q-i4',
    difficulty: 'Intermediate',
    category: 'Concept',
    prompt:
      'Which BJT configuration produces a 180° phase shift between input and output voltages and gives the highest power gain?',
    options: [
      'Common Base (CB)',
      'Common Emitter (CE)',
      'Common Collector (CC)',
      'Emitter Follower',
    ],
    correctIndex: 1,
    explanation:
      'Common Emitter (CE) provides both large current gain (β) and large voltage gain (Av), resulting in the highest power gain and a 180° phase inversion.',
  },
  {
    id: 'q-i5',
    difficulty: 'Intermediate',
    category: 'Region',
    prompt:
      'A silicon NPN BJT has V_BE = 0.75 V and V_CE = 0.15 V. What is the state of its Collector-Base (CB) junction?',
    options: [
      'Reverse-biased by 0.60 V',
      'Forward-biased by 0.60 V (Saturation)',
      'Zero-biased (Cut-off)',
      'Broken down',
    ],
    correctIndex: 1,
    explanation:
      'V_BC = V_BE − V_CE = 0.75 − 0.15 = +0.60 V. Since V_BC > 0.4–0.5 V, the CB junction is forward-biased alongside the EB junction, placing the transistor in Saturation.',
  },

  // ADVANCED
  {
    id: 'q-a1',
    difficulty: 'Advanced',
    category: 'Numerical',
    prompt:
      'In a CE circuit: VCC = 10 V, RC = 1 kΩ, RB = 100 kΩ, Vin = 5.7 V, β = 150, VBE(on) = 0.7 V, VCE(sat) = 0.2 V. Find actual IC and VCE.',
    options: [
      'IC = 7.5 mA, VCE = 2.5 V (Active)',
      'IC = 9.8 mA, VCE = 0.2 V (Saturation)',
      'IC = 15.0 mA, VCE = −5.0 V (Active)',
      'IC = 0 mA, VCE = 10.0 V (Cut-off)',
    ],
    correctIndex: 0,
    explanation:
      'IB = (5.7 − 0.7) / 100 kΩ = 50 µA. Assuming Active: IC = 150 × 50 µA = 7.5 mA. Check VCE = 10 − (7.5 mA × 1 kΩ) = 2.5 V > 0.2 V. Assumption holds: Active!',
  },
  {
    id: 'q-a2',
    difficulty: 'Advanced',
    category: 'Numerical',
    prompt:
      'Same circuit as before (VCC = 10 V, RC = 1 kΩ, RB = 50 kΩ, Vin = 5.7 V, β = 150). Now what are actual IC and VCE?',
    options: [
      'IC = 15.0 mA, VCE = −5.0 V',
      'IC = 9.8 mA, VCE = 0.2 V (Saturation)',
      'IC = 10.0 mA, VCE = 0.0 V',
      'IC = 7.5 mA, VCE = 2.5 V',
    ],
    correctIndex: 1,
    explanation:
      'IB = 5.0 V / 50 kΩ = 100 µA. Active assumption gives β·IB = 15 mA, which would force VCE = 10 − 15 = −5 V (impossible!). Thus the BJT saturates: VCE = 0.2 V and IC = (10 − 0.2)/1 kΩ = 9.8 mA.',
  },
  {
    id: 'q-a3',
    difficulty: 'Advanced',
    category: 'Concept',
    prompt:
      'What causes the slight upward slope of IC vs VCE curves in the Forward Active region (the Early Effect)?',
    options: [
      'Increasing VCE narrows the forward-biased EB depletion layer',
      'Increasing VCE widens the CB depletion layer into the base, reducing effective base width',
      'Base current increases linearly with VCE',
      'Thermal runaway occurs above 2 V',
    ],
    correctIndex: 1,
    explanation:
      'Higher reverse bias across the Collector-Base junction expands its depletion zone into the lightly doped base, reducing effective base width (base-width modulation). Shorter base width lowers recombination and raises α and IC slightly.',
  },
  {
    id: 'q-a4',
    difficulty: 'Advanced',
    category: 'Numerical',
    prompt:
      'For a DC load line with VCC = 12 V and RC = 600 Ω, what are the saturation and cut-off intercepts (IC_max, VCE_max)?',
    options: [
      '(12 mA, 6 V)',
      '(20 mA, 12 V)',
      '(50 mA, 12 V)',
      '(20 mA, 6 V)',
    ],
    correctIndex: 1,
    explanation:
      'At VCE = 0 (y-intercept), IC_max = VCC / RC = 12 V / 600 Ω = 20 mA. At IC = 0 (x-intercept), VCE_max = VCC = 12 V.',
  },
  {
    id: 'q-a5',
    difficulty: 'Advanced',
    category: 'Concept',
    prompt:
      'Why does Reverse-Active mode exhibit a dramatically lower current gain (βR ≈ 2–5) than Forward-Active mode?',
    options: [
      'Collector doping is lower than Emitter doping and its larger area causes poor injection efficiency into the base',
      'Electrons move slower in reverse mode',
      'Both junctions are reverse-biased',
      'Kirchhoff’s current law reverses sign',
    ],
    correctIndex: 0,
    explanation:
      'A BJT is physically asymmetric. In Reverse-Active mode, the lightly doped, large-area Collector acts as emitter while the small Emitter acts as collector, causing severe base recombination and poor collection efficiency.',
  },
];
