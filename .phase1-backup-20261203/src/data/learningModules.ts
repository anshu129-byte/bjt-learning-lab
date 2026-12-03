import { LearningModule } from '../types/bjt';

export const LEARNING_MODULES: LearningModule[] = [
  {
    id: 'mod-1',
    number: 1,
    title: 'Introduction to BJT',
    subtitle: 'Structure, polarity, terminals, doping profiles, and schematic notation',
    lessons: [
      {
        id: 'm1-what-is-transistor',
        title: 'What is a Transistor?',
        durationMin: 6,
        summary:
          'A three-terminal semiconductor device where a small input current or voltage at the base controls a much larger current between collector and emitter.',
        keyTakeaways: [
          'Transistor combines "transfer" and "varistor" (transfer resistor).',
          'Performs two foundational roles: electronic switching and linear current/voltage amplification.',
          'Unlike passive resistors, a BJT acts as a current-controlled current source in its active region.',
        ],
        sections: [
          {
            heading: 'Core Engineering Principle',
            body: [
              'Before 1947, electronic circuits relied on bulky, hot vacuum tubes. The Bipolar Junction Transistor (BJT), invented at Bell Labs, replaced vacuum triodes with a solid-state sandwich of doped silicon.',
              'In practical circuits, you use a BJT in two distinct regimes: either slammed fully OFF or ON as a digital switch (logic gates, relay drivers, LED drivers), or biased cleanly in the middle as a linear amplifier (audio preamplifiers, sensor front-ends).',
            ],
            callout: {
              label: 'Mental Model',
              text: 'Think of the BJT as a precision hydraulic valve: a tiny finger pressure on the Base control valve regulates a high-pressure flow between Collector and Emitter.',
            },
          },
        ],
        diagramType: 'intro-switch-amp',
      },
      {
        id: 'm1-bipolar-device',
        title: 'Why BJT is Called a Bipolar Device',
        durationMin: 5,
        summary:
          'Unlike unipolar FETs/MOSFETs that rely on only one carrier type, BJT conduction requires both electrons and holes.',
        keyTakeaways: [
          '"Bipolar" means two polarities of charge carriers participate simultaneously: negatively charged electrons and positively charged holes.',
          'Both majority and minority carrier injection across PN junctions govern BJT current.',
          'Compare with MOSFETs (unipolar), where current flows strictly via a single majority-carrier channel.',
        ],
        sections: [
          {
            heading: 'Dual-Carrier Transport',
            body: [
              'In an NPN transistor, electrons are injected from the N-type emitter into the P-type base (where they become minority carriers) and swept into the collector. Simultaneously, holes are injected from the P-type base back into the emitter and recombine in the base.',
              'Because current continuity across the device depends on both electrons (−q) and holes (+q), the device is fundamentally bipolar.',
            ],
          },
        ],
        diagramType: 'bipolar-carriers',
      },
      {
        id: 'm1-npn-vs-pnp',
        title: 'NPN vs PNP Construction',
        durationMin: 7,
        summary:
          'Two complementary three-layer semiconductor sandwiches: N-P-N and P-N-P, forming two back-to-back PN junctions.',
        keyTakeaways: [
          'NPN places a thin P-type base between two N-type regions; PNP places a thin N-type base between two P-type regions.',
          'NPN transistors are usually preferred in high-speed circuits because electron mobility (~1350 cm²/V·s in Si) exceeds hole mobility (~480 cm²/V·s).',
          'Note: You cannot build a functional BJT by wiring two discrete diodes back-to-back because the base must be ultra-thin and continuous.',
        ],
        sections: [
          {
            heading: 'Complementary Polarity',
            body: [
              'Every BJT contains two junctions: the Emitter-Base (EB) junction and the Collector-Base (CB) junction. In NPN, conventional current enters the Collector and Base and leaves the Emitter.',
              'In PNP, all voltage polarities and current directions reverse: conventional current enters the Emitter and exits through the Base and Collector.',
            ],
          },
        ],
        diagramType: 'npn-vs-pnp-structure',
      },
      {
        id: 'm1-terminals',
        title: 'Emitter, Base and Collector',
        durationMin: 8,
        summary:
          'Physical asymmetry is critical: the three terminals differ dramatically in doping concentration and physical cross-sectional area.',
        keyTakeaways: [
          'Emitter (E): Heavily doped (n++ or p++), moderate area — designed to inject massive numbers of charge carriers.',
          'Base (B): Lightly doped and ultra-thin (< 1 µm) — minimizes recombination so >98% of carriers survive across to the collector.',
          'Collector (C): Moderately doped, physically largest area — collects carriers and dissipates heat safely.',
        ],
        sections: [
          {
            heading: 'Why Emitter and Collector Cannot Be Swapped',
            body: [
              'Even though an NPN transistor looks symmetric on paper (N-P-N), it is physically asymmetric. The Emitter is doped roughly 100× heavier than the Base to achieve high injection efficiency.',
              'The Collector is larger to sustain reverse-bias depletion fields and dissipate thermal power (P = V_CE · I_C). Swapping E and C puts the BJT in Reverse-Active mode with severely degraded gain (β_R ≈ 2–5 instead of 100+).',
            ],
          },
        ],
        diagramType: 'terminal-doping',
      },
      {
        id: 'm1-symbols',
        title: 'Transistor Symbol and Conventions',
        durationMin: 5,
        summary:
          'Reading IEEE/IEC schematic symbols accurately by checking the Emitter arrow direction.',
        keyTakeaways: [
          'The arrow is ALWAYS drawn on the Emitter terminal.',
          'The arrow always points in the direction of conventional positive current flow (from P to N across the Base-Emitter junction).',
          'Mnemonic: NPN = "Not Pointing iN" (arrow points out); PNP = "Pointing iN Proudly" (arrow points in toward base).',
        ],
        sections: [
          {
            heading: 'Reading Schematics Without Guesswork',
            body: [
              'In an NPN symbol, the arrow on the emitter points outward away from the vertical base bar, showing conventional current exiting the emitter (electrons flow opposite, into the emitter).',
              'In a PNP symbol, the arrow points inward toward the base bar, indicating positive emitter current entering the P-type emitter.',
            ],
          },
        ],
        diagramType: 'symbols',
      },
    ],
  },
  {
    id: 'mod-2',
    number: 2,
    title: 'Working Mechanism',
    subtitle: 'Carrier transport, diffusion, junction biasing, and fundamental current laws',
    lessons: [
      {
        id: 'm2-npn-operation',
        title: 'NPN Transistor Operation',
        durationMin: 9,
        summary:
          'Step-by-step physical transport of electrons from Emitter through Base into the Collector under forward-active bias.',
        keyTakeaways: [
          'Forward-biasing E-B (V_BE ≈ 0.7 V) lowers the potential barrier, injecting electrons from N-emitter into P-base.',
          'Because the base is ultra-thin and lightly doped, only ~1–2% of electrons recombine with base holes.',
          'The remaining ~98–99% diffuse to the reverse-biased C-B depletion edge and are swept into the Collector by the strong electric field.',
        ],
        sections: [
          {
            heading: 'Three Simultaneous Carrier Currents',
            body: [
              '1. Emitter Injection: Majority electrons cross from N++ Emitter into P− Base. Simultaneously, a small number of holes cross from Base into Emitter.',
              '2. Base Recombination: A tiny base current I_B supplies holes to replace those lost to recombination and emitter back-injection.',
              '3. Collector Sweep: Electrons reaching the C-B depletion zone feel a steep electric field pointing from N-collector to P-base, accelerating them into the collector terminal as I_C.',
            ],
            formula: 'I_C = α · I_E + I_CBO   (where α ≈ 0.98 – 0.995)',
          },
        ],
        diagramType: 'npn-operation',
      },
      {
        id: 'm2-pnp-operation',
        title: 'PNP Transistor Operation',
        durationMin: 8,
        summary:
          'Complementary transport where majority holes injected from the P-type Emitter govern Collector current.',
        keyTakeaways: [
          'In PNP forward-active mode, Emitter is positive relative to Base (V_EB ≈ 0.7 V, or V_BE ≈ −0.7 V).',
          'Holes are injected from the heavily doped P-emitter into the thin N-base.',
          'Reverse-biased C-B junction (Collector more negative than Base) sweeps holes out of the Collector.',
        ],
        sections: [
          {
            heading: 'Hole-Dominated Transport',
            body: [
              'Every equation and physical mechanism mirrors NPN, with electrons and holes swapped and terminal voltage polarities inverted.',
              'Conventional current flows IN at the Emitter, and splits OUT through the Base (electrons entering base to recombine) and Collector.',
            ],
          },
        ],
        diagramType: 'pnp-operation',
      },
      {
        id: 'm2-electron-hole',
        title: 'Electron & Hole Movement Dynamics',
        durationMin: 7,
        summary:
          'Distinguishing drift, diffusion, minority carrier concentration gradients, and conventional current direction.',
        keyTakeaways: [
          'Across the Base, carriers move primarily by DIFFUSION down a steep concentration gradient.',
          'Across the Collector-Base depletion zone, carriers move by DRIFT under a strong electric field.',
          'Remember: electron particle velocity points opposite to conventional electrical current arrow.',
        ],
        sections: [
          {
            heading: 'Diffusion vs Drift Inside the Silicon',
            body: [
              'Students often wonder why electrons cross into a reverse-biased collector junction if reverse bias blocks current. Reverse bias only blocks majority carriers!',
              'Once Emitter electrons enter the P-base, they are minority carriers. To the reverse-biased C-B field, minority electrons are pushed straight downhill into the Collector!',
            ],
          },
        ],
        diagramType: 'bipolar-carriers',
      },
      {
        id: 'm2-biasing',
        title: 'Forward and Reverse Biasing of Junctions',
        durationMin: 7,
        summary:
          'How applied terminal voltages compress or widen the two depletion layers inside the BJT.',
        keyTakeaways: [
          'Forward Bias narrows the depletion layer (~0.1–0.2 µm) and lowers the built-in barrier (~0.7 V in Si).',
          'Reverse Bias widens the depletion layer, creating a strong internal electric field that blocks majority flow but sweeps minority carriers.',
          'The 4 combinations of (EB bias, CB bias) directly define the 4 operating regions of the BJT.',
        ],
        sections: [
          {
            heading: 'Depletion Width Modulation',
            body: [
              'In Forward Active operation, the EB junction has a thin depletion wall allowing easy injection, while the CB junction has a wide depletion zone supporting high V_CB without breakdown.',
              'As V_CE rises, the CB depletion region penetrates slightly deeper into the base, narrowing the effective base width — this is the Early Effect.',
            ],
          },
        ],
        diagramType: 'junction-biasing',
      },
      {
        id: 'm2-current-relations',
        title: 'Current Relationships & Gains',
        durationMin: 8,
        summary:
          'Deriving Kirchhoff’s Current Law for a BJT node and relating α (common-base gain) to β (common-emitter gain).',
        keyTakeaways: [
          'Node Law: I_E = I_B + I_C always holds in all regions.',
          'Common-base current gain: α = I_C / I_E (typically 0.98 to 0.996).',
          'Common-emitter current gain: β = I_C / I_B = α / (1 − α) (typically 50 to 300).',
        ],
        sections: [
          {
            heading: 'Algebraic Conversion Between α and β',
            body: [
              'Starting from I_E = I_B + I_C and substituting I_C = α·I_E gives I_B = (1 − α)·I_E. Dividing I_C by I_B yields β = α / (1 − α).',
              'Conversely, α = β / (β + 1). Notice how sensitive β is: changing α from 0.98 to 0.99 doubles β from 49 to 99!',
            ],
            formula: 'I_E = I_B + I_C   |   β = α / (1 − α)   |   α = β / (β + 1)',
          },
        ],
        diagramType: 'current-kcl',
      },
    ],
  },
  {
    id: 'mod-3',
    number: 3,
    title: 'Operating Regions',
    subtitle: 'Cut-off, Forward Active, Saturation, and Reverse Active regimes',
    lessons: [
      {
        id: 'm3-cutoff',
        title: 'Cut-off Region (OFF Switch)',
        durationMin: 5,
        summary:
          'Both EB and CB junctions are reverse-biased (or V_BE < 0.5 V), halting carrier injection.',
        keyTakeaways: [
          'Bias condition: EB Reverse, CB Reverse (for NPN: V_BE < 0.5 V, V_BC < 0).',
          'Terminal currents: I_B ≈ 0, I_C ≈ I_CEO (microamp leakage), I_E ≈ 0.',
          'V_CE rises near full supply V_CC; transistor models an open switch.',
        ],
        sections: [
          {
            heading: 'Digital Low / Switch Open State',
            body: [
              'When base drive drops below the silicon threshold (~0.5–0.6 V), thermal energy cannot overcome the EB barrier. Practically zero collector current flows through the load resistor, so V_C = V_CC.',
            ],
          },
        ],
        diagramType: 'region-cutoff',
      },
      {
        id: 'm3-active',
        title: 'Forward Active Region (Linear Amplifier)',
        durationMin: 7,
        summary:
          'EB forward-biased and CB reverse-biased — collector current tracks base current proportionally (I_C = β·I_B).',
        keyTakeaways: [
          'Bias condition: EB Forward (V_BE ≈ 0.7 V), CB Reverse (V_CE > V_CE(sat), typically > 0.3 V).',
          'Collector current is controlled by I_B and nearly independent of V_CE.',
          'Used for all linear analog amplification, current mirrors, and active loads.',
        ],
        sections: [
          {
            heading: 'Proportional Current Amplification',
            body: [
              'In Forward Active, the collector behaves like a controlled current sink of value β·I_B. Adding a small AC signal onto I_B produces a β-times larger AC swing in I_C, generating voltage gain across R_C.',
            ],
          },
        ],
        diagramType: 'region-active',
      },
      {
        id: 'm3-saturation',
        title: 'Saturation Region (ON Switch)',
        durationMin: 7,
        summary:
          'Both EB and CB junctions are forward-biased; collector current hits the circuit limit and V_CE drops to ~0.2 V.',
        keyTakeaways: [
          'Bias condition: EB Forward (V_BE ≈ 0.7–0.8 V), CB Forward (V_CE ≤ 0.2–0.3 V).',
          'The relation I_C = β·I_B NO LONGER HOLDS — instead I_C < β·I_B because the circuit limits current.',
          'Forced beta: β_forced = I_C(sat) / I_B < β_F. Used for digital logic LOW and relay/LED switching.',
        ],
        sections: [
          {
            heading: 'Why I_C Stops Growing With I_B',
            body: [
              'Once I_C · R_C pulls the collector voltage down near 0.2 V, the Collector-Base junction becomes forward-biased and begins injecting carriers back into the base, opposing further collector current rise.',
              'To guarantee reliable saturation in switch design, engineers deliberately overdrive the base so I_B ≥ (2 to 5) × I_C(sat) / β.',
            ],
          },
        ],
        diagramType: 'region-saturation',
      },
      {
        id: 'm3-reverse-active',
        title: 'Reverse Active Region',
        durationMin: 5,
        summary:
          'EB reverse-biased and CB forward-biased — Emitter and Collector swap roles with poor gain.',
        keyTakeaways: [
          'Bias condition: EB Reverse, CB Forward.',
          'Reverse beta β_R is very small (typically 1 to 5) due to low collector doping and larger collector geometry.',
          'Rarely used intentionally except in classic TTL multi-emitter input gates and bidirectional analog switches.',
        ],
        sections: [
          {
            heading: 'Asymmetric Penalty',
            body: [
              'Because the lightly doped collector cannot inject efficiently into the base and the small emitter intercepts fewer carriers, most injected carriers recombine in the base, keeping β_R low.',
            ],
          },
        ],
        diagramType: 'region-reverse',
      },
      {
        id: 'm3-practical-conditions',
        title: 'Practical Operating Conditions Summary',
        durationMin: 5,
        summary:
          'Quick-reference junction matrix and boundary checks for circuit analysis.',
        keyTakeaways: [
          'Step 1: Check V_BE. If < 0.5 V (and V_BC < 0.5 V), BJT is in Cut-off.',
          'Step 2: Assume Active (V_BE = 0.7 V, I_C = β·I_B) and compute V_CE.',
          'Step 3: If computed V_CE < 0.2 V, active assumption fails -> transistor is in Saturation (set V_CE = 0.2 V).',
        ],
        sections: [
          {
            heading: 'Engineering Verification Workflow',
            body: [
              'In circuit analysis, you rarely know the region beforehand. Always assume Forward Active first, compute I_B, I_C = β·I_B, and V_CE = V_CC − I_C·R_C. If V_CE drops below 0.2 V (or negative), discard the active result and clamp V_CE = V_CE(sat) = 0.2 V.',
            ],
          },
        ],
        diagramType: 'region-map',
      },
    ],
  },
  {
    id: 'mod-4',
    number: 4,
    title: 'Configurations',
    subtitle: 'Common Base (CB), Common Emitter (CE), and Common Collector (CC) topologies',
    lessons: [
      {
        id: 'm4-cb',
        title: 'Common Base (CB) Configuration',
        durationMin: 7,
        summary:
          'Base is AC-grounded and shared between input (Emitter) and output (Collector). High voltage gain, low input impedance.',
        keyTakeaways: [
          'Input: Emitter-Base (I_E, V_EB). Output: Collector-Base (I_C, V_CB).',
          'Current gain α = I_C / I_E < 1 (no current gain, ~0.99).',
          'Very low input resistance (~10–50 Ω), very high output resistance (~MΩ), high voltage gain, non-inverting.',
          'Excels at RF / high-frequency stages because grounded base eliminates Miller capacitance feedback.',
        ],
        sections: [
          {
            heading: 'Current Buffer & RF Workhorse',
            body: [
              'Even though current gain is slightly less than 1, the huge impedance transformation (from tens of ohms at input to megaohms at output) yields substantial voltage gain.',
            ],
          },
        ],
        diagramType: 'config-cb',
      },
      {
        id: 'm4-ce',
        title: 'Common Emitter (CE) Configuration',
        durationMin: 8,
        summary:
          'Emitter is shared between input (Base) and output (Collector). The most widely used amplifier & switch topology.',
        keyTakeaways: [
          'Input: Base-Emitter (I_B, V_BE). Output: Collector-Emitter (I_C, V_CE).',
          'High current gain β (~100), high voltage gain, highest power gain of all three topologies.',
          '180° phase inversion between input voltage V_in and output voltage V_out.',
          'Moderate input resistance (~1–5 kΩ) and moderate output resistance (~40–100 kΩ).',
        ],
        sections: [
          {
            heading: 'Why CE Dominates Analog & Digital Design',
            body: [
              'Common Emitter is the only BJT topology that provides both large current gain AND large voltage gain simultaneously, maximizing power gain (A_p = A_v · A_i).',
              'When V_in rises, I_B rises, I_C rises, the drop I_C·R_C increases, and V_out = V_CC − I_C·R_C falls — producing the classic 180° phase shift.',
            ],
          },
        ],
        diagramType: 'config-ce',
      },
      {
        id: 'm4-cc',
        title: 'Common Collector (Emitter Follower)',
        durationMin: 7,
        summary:
          'Collector is AC-grounded; output is taken at the Emitter. Unity voltage gain (~0.99) with high current gain and impedance buffering.',
        keyTakeaways: [
          'Input: Base-Collector. Output: Emitter-Collector (load connected to Emitter).',
          'Voltage gain A_v ≈ 1 (never exceeds 1; V_E = V_B − 0.7 V, non-inverting).',
          'Current gain γ = 1 + β (~101). High input impedance, very low output impedance.',
          'Used as an impedance-matching voltage buffer to drive heavy low-resistance loads.',
        ],
        sections: [
          {
            heading: 'The Emitter Follower',
            body: [
              'Because the Emitter "follows" the Base minus a 0.7 V diode drop, any tiny current into the Base delivers (1 + β) times more current into the load without loading down the preceding stage.',
            ],
          },
        ],
        diagramType: 'config-cc',
      },
      {
        id: 'm4-characteristics',
        title: 'Input & Output Characteristics Comparison',
        durationMin: 6,
        summary:
          'Side-by-side comparison of impedance, gain, phase shift, and typical applications across CB, CE, and CC.',
        keyTakeaways: [
          'Power Gain Ranking: CE (Highest) > CB / CC.',
          'Input Impedance Ranking: CC (Highest) > CE > CB (Lowest).',
          'Phase Inversion: Only CE inverts (180°); CB and CC are non-inverting (0°).',
        ],
        sections: [
          {
            heading: 'Topology Selection Rules',
            body: [
              'Choose CE when you need voltage + power amplification or switching. Choose CC to buffer high-impedance sensors into low-impedance loads (speakers, ADCs). Choose CB for RF / cascode stages.',
            ],
          },
        ],
        diagramType: 'config-comparison',
      },
    ],
  },
  {
    id: 'mod-5',
    number: 5,
    title: 'Characteristics and Numericals',
    subtitle: 'Static curves, α/β conversions, DC load line, Q-point, and problem solver',
    lessons: [
      {
        id: 'm5-input-char',
        title: 'Input Characteristics (I_B vs V_BE)',
        durationMin: 6,
        summary:
          'Forward-biased diode curve showing exponential base current turn-on around V_BE ≈ 0.65–0.75 V.',
        keyTakeaways: [
          'Plotted at constant V_CE values (e.g., V_CE = 0 V, 1 V, 10 V).',
          'Resembles a silicon PN diode forward curve with cut-in knee around 0.6–0.7 V.',
          'Increasing V_CE shifts the curve slightly right (lower I_B for same V_BE) due to Early base-width narrowing.',
        ],
        sections: [
          {
            heading: 'Dynamic Input Resistance',
            body: [
              'The dynamic input resistance h_ie = ΔV_BE / ΔI_B (at constant V_CE) is the inverse slope of the input curve, typically around 1 kΩ to 3 kΩ in active operation.',
            ],
          },
        ],
        diagramType: 'char-input',
      },
      {
        id: 'm5-output-char',
        title: 'Output Characteristics (I_C vs V_CE)',
        durationMin: 7,
        summary:
          'Family of collector current curves parameterized by constant base current I_B steps, revealing Cut-off, Saturation, and Active zones.',
        keyTakeaways: [
          'Saturation Region: Steep rise for 0 < V_CE < 0.3 V.',
          'Active Region: Nearly flat horizontal plateaus spaced proportionally by ΔI_C ≈ β·ΔI_B.',
          'Early Effect: Slight upward tilt in active region; extrapolating backward intersects −V_A on the negative voltage axis.',
        ],
        sections: [
          {
            heading: 'Reading Dynamic Output Resistance',
            body: [
              'In the active plateau, the small upward slope gives output resistance r_o = ΔV_CE / ΔI_C = V_A / I_C (typically tens of kΩ).',
            ],
          },
        ],
        diagramType: 'char-output',
      },
      {
        id: 'm5-alpha-beta',
        title: 'Current Gain α and β Relationships',
        durationMin: 6,
        summary:
          'Quantitative mastery of emitter, base, and collector current formulas including leakage currents I_CBO and I_CEO.',
        keyTakeaways: [
          'I_C = α·I_E + I_CBO',
          'I_C = β·I_B + (1 + β)·I_CBO = β·I_B + I_CEO',
          'Typical values: α = 0.99 → β = 99; α = 0.995 → β = 199.',
        ],
        sections: [
          {
            heading: 'Why Leakage Multiplies in Common Emitter',
            body: [
              'Notice that collector-base leakage I_CBO is amplified by (1 + β) in Common Emitter configuration: I_CEO = (1 + β)·I_CBO. Thermal rise doubles leakage every ~10°C, making bias stabilization essential.',
            ],
            formula: 'I_CEO = (β + 1) · I_CBO',
          },
        ],
        diagramType: 'gain-alpha-beta',
      },
      {
        id: 'm5-load-line',
        title: 'DC Load Line & Q-Point',
        durationMin: 8,
        summary:
          'Graphical intersection between the external collector circuit constraint and the transistor output curves.',
        keyTakeaways: [
          'KVL around Collector-Emitter loop: V_CE = V_CC − I_C · R_C.',
          'Y-intercept (saturation endpoint, V_CE = 0): I_C(max) = V_CC / R_C.',
          'X-intercept (cut-off endpoint, I_C = 0): V_CE(max) = V_CC.',
          'Quiescent Point (Q-point) lies where the load line crosses the active I_B curve; centering Q-point at V_CE ≈ V_CC / 2 maximizes undistorted AC swing.',
        ],
        sections: [
          {
            heading: 'Slope and Q-Point Placement',
            body: [
              'The load line slope is −1 / R_C. Lowering R_C makes the load line steeper and increases maximum collector current.',
              'If Q-point sits too close to saturation, positive input peaks clip the bottom of V_out; if too close to cut-off, negative input peaks clip the top of V_out.',
            ],
            formula: 'I_C = (V_CC / R_C) − (1 / R_C) · V_CE',
          },
        ],
        diagramType: 'dc-load-line',
      },
      {
        id: 'm5-numerical-solver',
        title: 'Interactive Numerical Problem Solver',
        durationMin: 10,
        summary:
          'Solve BJT biasing, α/β conversion, and DC load line numericals step-by-step with automated verification.',
        keyTakeaways: [
          'Verify region assumption before finalizing I_C and V_CE.',
          'Keep track of mA vs µA units (1 mA = 1000 µA) and kΩ vs Ω.',
          'Use the interactive solver below to test textbook and exam numericals.',
        ],
        sections: [
          {
            heading: 'Built-In ECE Numerical Calculator',
            body: [
              'Enter your circuit values (V_CC, V_BB, R_B, R_C, β) or α/β parameters in the interactive solver panel to inspect full step-by-step KVL equations, region check, and DC load line endpoints.',
            ],
          },
        ],
        diagramType: 'numerical-solver',
      },
    ],
  },
];
