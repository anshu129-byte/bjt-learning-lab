import { PracticalExperiment } from '../types/bjt';

export const PRACTICAL_EXPERIMENTS: PracticalExperiment[] = [
  {
    id: 'exp-switch',
    number: 'EXP-01',
    title: 'NPN Transistor as an Electronic Switch',
    shortTitle: 'NPN Switch',
    transistorType: 'NPN',
    objective:
      'To study and verify the switching action of an NPN BJT (e.g., BC547 / 2N2222) operating between Cut-off (OFF) and Saturation (ON) regions.',
    components: [
      'NPN Transistor (Silicon, β ≈ 100)',
      'DC Regulated Power Supplies (VCC = 5 V, Vin = 0–5 V)',
      'Base Current-Limiting Resistor RB = 10 kΩ',
      'Collector Load Resistor RC = 330 Ω',
      'Digital Multimeters (VBE, VCE, IB, IC)',
    ],
    theory: [
      'A BJT functions as a solid-state switch by toggling cleanly between two extremes: Cut-off (open switch) and Saturation (closed switch), avoiding prolonged operation in the high-dissipation Active region.',
      'When Vin < 0.5 V, the Base-Emitter junction is reverse/un-biased, IB ≈ 0, IC ≈ 0, and VCE ≈ VCC (Logic HIGH output / Switch OPEN).',
      'When Vin is raised sufficiently (e.g., 5 V through RB = 10 kΩ), IB = (Vin − 0.7)/RB ≈ 430 µA. Since β·IB ≈ 43 mA exceeds IC(sat) = (VCC − 0.2)/RC ≈ 14.5 mA, the transistor enters Saturation with VCE ≈ 0.2 V (Logic LOW output / Switch CLOSED).',
    ],
    formulas: [
      'IB = (Vin − VBE(on)) / RB',
      'IC(sat) = (VCC − VCE(sat)) / RC',
      'Saturation Condition: IB > IC(sat) / β  (Forced β < βF)',
    ],
    procedure: [
      'Set VCC = 5.0 V, RB = 10 kΩ, RC = 330 Ω, and β = 100.',
      'Start with Vin = 0.0 V. Measure IB, IC, and VCE and log the reading (Cut-off state).',
      'Increase Vin to 0.4 V, 0.8 V, 1.5 V, 3.0 V, and 5.0 V step-by-step.',
      'Observe the transition through Active mode into Saturation where VCE clamps near 0.20 V.',
      'Log at least 5 readings into the Observation Table and inspect the VCE vs Vin switching curve.',
    ],
    defaultParams: {
      vIn: 5.0,
      vcc: 5.0,
      rbKohm: 10,
      rcOhm: 330,
      beta: 100,
    },
    resultSummary:
      'The NPN transistor successfully transitions from Cut-off (VCE ≈ VCC, IC ≈ 0 mA) to Saturation (VCE ≈ 0.2 V, IC ≈ IC(sat)), demonstrating inverted solid-state switching.',
    vivaQuestions: [
      {
        q: 'Why must a base resistor RB always be connected when driving a BJT switch?',
        a: 'Because the Base-Emitter junction behaves like a forward-biased PN diode (~0.7 V). Applying 5 V directly without RB would draw destructive base current and burn out the junction.',
      },
      {
        q: 'What is "forced beta" in saturation?',
        a: 'Forced beta (β_forced = IC(sat) / IB) is smaller than the active gain βF. Designers typically pick IB so β_forced ≈ 10 to 20, guaranteeing hard saturation across temperature and device variations.',
      },
      {
        q: 'Why is power dissipation lowest in Cut-off and Saturation compared to Active mode?',
        a: 'Power P = VCE · IC. In Cut-off, IC ≈ 0 so P ≈ 0. In Saturation, VCE ≈ 0.2 V is tiny so P is very low. In Active mode, both VCE and IC are simultaneously large.',
      },
    ],
    limitations: [
      'Educational model clamps VCE(sat) at a fixed 0.20 V; real transistors exhibit a slight rise in VCE(sat) at high collector currents.',
      'Storage-time turn-off delay (minority carrier sweep-out in saturation) is not modeled in DC steady state.',
    ],
  },
  {
    id: 'exp-amplifier',
    number: 'EXP-02',
    title: 'NPN Transistor as a Linear Amplifier',
    shortTitle: 'CE Amplifier',
    transistorType: 'NPN',
    objective:
      'To bias an NPN transistor in the Forward Active region and verify linear current amplification (IC = β·IB) and collector voltage inversion.',
    components: [
      'NPN Transistor (β = 120)',
      'DC Power Supply (VCC = 12 V, Vin = 1.5–4.0 V)',
      'Base Bias Resistor RB = 100 kΩ',
      'Collector Resistor RC = 1.0 kΩ',
      'Voltmeter & Ammeters',
    ],
    theory: [
      'For linear amplification without clipping, the transistor must remain strictly in the Forward Active region where VBE ≈ 0.7 V and VCE > 0.3 V (ideally near VCC/2 ≈ 6 V).',
      'Small variations in input voltage ΔVin alter base current ΔIB = ΔVin / RB, producing a β-fold magnified change ΔIC = β · ΔIB.',
      'Because VCE = VCC − IC · RC, an increase in input voltage lowers output collector voltage (180° phase inversion), giving an approximate voltage gain |Av| ≈ β · RC / RB for this simplified base-bias test bench.',
    ],
    formulas: [
      'IB = (Vin − 0.7) / RB',
      'IC = β · IB',
      'VCE = VCC − IC · RC',
      'Optimal Q-point target: VCEQ ≈ VCC / 2',
    ],
    procedure: [
      'Set VCC = 12.0 V, RB = 100 kΩ, RC = 1000 Ω, β = 120.',
      'Adjust Vin until VCE sits close to 6.0 V (Q-point centered for maximum swing).',
      'Vary Vin in small ±0.5 V increments around the Q-point and log IB, IC, and VCE.',
      'Verify that ΔIC / ΔIB closely equals β and note the inverse change in VCE.',
    ],
    defaultParams: {
      vIn: 5.7,
      vcc: 12.0,
      rbKohm: 100,
      rcOhm: 1000,
      beta: 120,
    },
    resultSummary:
      'Within the Forward Active window (0.3 V < VCE < 11.8 V), collector current scales linearly as IC = β·IB and output voltage swings inversely with input drive.',
    vivaQuestions: [
      {
        q: 'What happens if the Q-point is set too close to VCC (near Cut-off)?',
        a: 'Positive swings of the output signal get clipped flat at VCC because the transistor turns OFF during the negative half-cycle of the input.',
      },
      {
        q: 'Why is simple fixed base-bias sensitive to temperature in real labs?',
        a: 'Both β and VBE shift with temperature, causing ICQ to drift. Practical amplifiers use voltage-divider bias with an emitter resistor RE for negative thermal feedback.',
      },
    ],
    limitations: [
      'Demonstrates DC Q-point movement and small-signal slope; AC coupling capacitors and frequency-dependent hybrid-π capacitances are omitted.',
    ],
  },
  {
    id: 'exp-ce-circuit',
    number: 'EXP-03',
    title: 'Common Emitter Static Characteristics & Load Line',
    shortTitle: 'CE Characteristics',
    transistorType: 'NPN',
    objective:
      'To plot the DC load line and verify the Common Emitter input/output operating characteristics across Cut-off, Active, and Saturation regimes.',
    components: [
      'NPN Transistor (β = 100)',
      'Dual DC Supply (VCC = 10 V, VBB = 0–10 V)',
      'RB = 47 kΩ, RC = 470 Ω',
      'Ammeters (µA, mA) & Voltmeter (V)',
    ],
    theory: [
      'In Common Emitter configuration, the Emitter is grounded as the common reference. Base is the input terminal and Collector is the output terminal.',
      'Applying Kirchhoff’s Voltage Law to the output loop yields VCE = VCC − IC·RC, defining a straight DC load line from (VCE = VCC, IC = 0) to (VCE = 0, IC = VCC/RC).',
      'Sweeping VBB moves the Q-point smoothly along this DC load line from Cut-off at the bottom-right to Saturation at the top-left.',
    ],
    formulas: [
      'VCE = VCC − IC · RC (DC Load Line)',
      'I_C(intercept) = VCC / RC',
      'V_CE(intercept) = VCC',
    ],
    procedure: [
      'Initialize VCC = 10 V, RB = 47 kΩ, RC = 470 Ω, β = 100.',
      'Sweep Vin (VBB) from 0 V to 10 V in 1 V steps and log each reading.',
      'Observe the Q-point sliding up the load line in the Graph tab.',
      'Identify the exact VBB value where the transistor crosses from Active into Saturation.',
    ],
    defaultParams: {
      vIn: 4.5,
      vcc: 10.0,
      rbKohm: 47,
      rcOhm: 470,
      beta: 100,
    },
    resultSummary:
      'Measured (VCE, IC) points lie directly along the theoretical DC load line connecting (10 V, 0 mA) and (0 V, 21.3 mA).',
    vivaQuestions: [
      {
        q: 'What is the slope of the DC load line?',
        a: 'The slope of IC vs VCE is −1 / RC.',
      },
      {
        q: 'Which configuration provides the highest power gain and why?',
        a: 'Common Emitter, because it combines high current gain (β) with high voltage gain (Av).',
      },
    ],
    limitations: [
      'Early effect slope is approximated linearly; real devices show slight upward curve curvature.',
    ],
  },
  {
    id: 'exp-led-driver',
    number: 'EXP-04',
    title: 'LED Switching & Current-Limiting Driver Circuit',
    shortTitle: 'LED Driver',
    transistorType: 'NPN',
    objective:
      'To design and test a microcontroller-compatible NPN low-side LED driver that safely powers a 2 V / 15 mA LED from a 5 V rail using a 3.3 V logic input.',
    components: [
      'NPN Transistor (β = 100)',
      'Red/Orange Indicator LED (Vf ≈ 2.0 V)',
      'Current-Limiting Resistor RC = 200 Ω',
      'Base Resistor RB = 4.7 kΩ',
      '5 V Power Rail + 3.3 V Logic Trigger',
    ],
    theory: [
      'Microcontroller GPIO pins often cannot sink or source heavy currents safely. A low-side NPN switch isolates the logic pin (drawing < 1 mA) while switching 10–20+ mA through the LED load.',
      'When logic input Vin = 3.3 V, IB = (3.3 − 0.7)/4.7 kΩ ≈ 553 µA. Available collector drive β·IB ≈ 55 mA easily saturates the transistor (VCE ≈ 0.2 V).',
      'LED current is then safely regulated by RC: I_LED ≈ (VCC − Vf_LED − VCE(sat)) / RC.',
    ],
    formulas: [
      'I_LED = (VCC − Vf_LED − VCE(sat)) / RC  (when saturated)',
      'IB = (V_GPIO − 0.7) / RB',
    ],
    procedure: [
      'Set VCC = 5.0 V, RB = 4.7 kΩ, RC = 200 Ω (LED forward drop modeled as ~2.0 V in LED driver mode).',
      'Toggle Vin between 0 V (GPIO LOW) and 3.3 V (GPIO HIGH).',
      'Inspect LED brightness, collector current IC, and base current IB.',
      'Experiment with increasing RB to 100 kΩ to see the LED dim as the BJT drops out of saturation into Active mode.',
    ],
    defaultParams: {
      vIn: 3.3,
      vcc: 5.0,
      rbKohm: 4.7,
      rcOhm: 200,
      beta: 100,
    },
    resultSummary:
      'A 553 µA GPIO base signal cleanly switches ~14 mA through the LED in Saturation mode without overloading the logic source.',
    vivaQuestions: [
      {
        q: 'Why is the LED placed on the Collector side (low-side switching) rather than the Emitter side?',
        a: 'Putting the LED on the Emitter raises VE by ~2 V, requiring Vin > 2.7 V just to turn on and preventing full saturation if V_GPIO = 3.3 V. Low-side switching keeps Emitter grounded at 0 V.',
      },
      {
        q: 'What happens if RC is omitted in an LED transistor circuit?',
        a: 'Once the BJT saturates, almost the entire VCC − 0.2 V drops across the LED, causing excessive current that destroys both the LED and transistor.',
      },
    ],
    limitations: [
      'LED forward drop is modeled as a fixed 2.0 V piecewise offset when LED load mode is active rather than a full Shockley exponential curve.',
    ],
  },
];
