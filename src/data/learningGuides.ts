import { PageId } from '../types/bjt';

export interface LearningGuide {
  definition: string;
  equations: string[];
  symbols: string;
  steps: string[];
  example: string;
  mistakes: string[];
  examPoint: string;
  check: string;
  answer: string;
  links: { page: PageId; label: string; reason: string; moduleId?: string; lessonId?: string }[];
}

const guide = (
  definition: string,
  equations: string[],
  symbols: string,
  steps: string[],
  example: string,
  mistakes: string[],
  examPoint: string,
  check: string,
  answer: string,
  links: LearningGuide['links']
): LearningGuide => ({ definition, equations, symbols, steps, example, mistakes, examPoint, check, answer, links });

const fundamentals = guide(
  'A BJT is a three-terminal semiconductor device made from two coupled PN junctions. In its forward-active model, a small base drive controls a larger collector-to-emitter current.',
  ['I_E = I_C + I_B', 'β = I_C / I_B (forward-active magnitude convention)'],
  'I_E, I_C, I_B are nonnegative terminal-current magnitudes in the project convention; β is forward current gain.',
  ['Identify the emitter, base and collector.', 'Bias the emitter-base junction to inject carriers.', 'Use the collector-base field to collect carriers that cross the thin base.'],
  'For β = 100 and I_B = 20 µA, the simplified active model gives I_C ≈ 2 mA, provided the collector circuit can support it.',
  ['A BJT is not an ideal current amplifier at every bias.', 'The base current is not zero in the practical model.', 'The β relation does not remove the collector load limit.'],
  'State the operating-region assumption before applying a current-gain equation.',
  'If β = 80 and I_B = 25 µA, what active-model collector-current magnitude is predicted?',
  'I_C = βI_B = 2 mA, subject to the circuit load and region limits.',
  [{ page: 'lab', label: 'Open Visual Lab', reason: 'See the base drive and collector current respond together.' }, { page: 'quiz', label: 'Check understanding', reason: 'Practice core BJT definitions and current relationships.' }]
);

const structure = guide(
  'A transistor is built with two closely coupled junctions and unequal emitter, base and collector regions. NPN and PNP devices use complementary doping and polarity.',
  ['NPN: n–p–n layers', 'PNP: p–n–p layers'],
  'n and p identify donor-doped and acceptor-doped semiconductor regions; E, B and C denote emitter, base and collector.',
  ['Read the emitter arrow to identify polarity.', 'Locate the thin, lightly doped base between emitter and collector.', 'Apply the polarity and current reference appropriate to NPN or PNP.'],
  'A silicon NPN symbol has its emitter arrow pointing outward; a PNP symbol has the arrow pointing inward.',
  ['The emitter and collector are not interchangeable in a real device.', 'Do not infer carrier direction from conventional-current arrows without stating which is shown.', 'Two separate diodes do not reproduce a thin coupled BJT base.'],
  'Label the layer order and emitter-arrow direction before analyzing a schematic.',
  'Which terminal carries the symbol arrow, and what does that arrow represent?',
  'The emitter; the arrow indicates conventional positive-current direction at that junction.',
  [{ page: 'lab', label: 'Inspect NPN and PNP', reason: 'Switch polarity and compare carrier-flow illustrations.' }, { page: 'circuits', label: 'Open Circuit Bench', reason: 'Identify terminals in a complete schematic.' }]
);

const carrierMotion = guide(
  'BJT action depends on carrier injection across the emitter-base junction and transport through a thin base. Electrons and holes both participate, while conventional current is defined in the positive-charge direction.',
  ['I_E = I_C + I_B', 'I_C ≈ α I_E in forward-active operation (simplified model)'],
  'α is common-base forward current gain; I_E, I_C and I_B are terminal-current magnitudes here.',
  ['Forward-bias the emitter-base junction.', 'Inject majority carriers from the emitter into the base.', 'A small fraction recombines; most cross the base and are collected.'],
  'In NPN, electrons move emitter-to-collector while conventional collector current is directed collector-to-emitter.',
  ['Electron motion and conventional current point in opposite directions.', 'The base is thin but not perfectly recombination-free.', 'Carrier animations illustrate the model, not microscopic device simulation.'],
  'Name the carrier type and the current convention when describing direction.',
  'In an NPN transistor, which way do electrons move compared with conventional collector current?',
  'Electrons move from emitter toward collector; conventional collector current is opposite.',
  [{ page: 'lab', label: 'Watch carrier flow', reason: 'Visualize carrier and conventional-current directions.' }, { page: 'regions', label: 'Inspect junction bias', reason: 'Connect carrier injection to the two junction states.' }]
);

const npnGuide: LearningGuide = {
  ...carrierMotion,
  definition: 'In forward-active NPN operation, the emitter-base junction injects electrons from the N emitter into the thin P base, and the reverse-biased collector-base junction collects most carriers that cross the base.',
  equations: ['I_E = I_B + I_C', 'I_C ≈ α I_E ≈ β_F I_B while forward-active and not load-limited'],
  symbols: 'Electrons move E→C; conventional collector current is directed C→E. Terminal current fields in this project are nonnegative magnitudes.',
  steps: ['Raise the NPN base above its emitter enough to forward-bias BE.', 'Keep the collector above the base so BC is reverse-biased.', 'Track base recombination and collector collection; verify load limits and KCL.'],
  example: 'With VBE about 0.7 V and an adequate collector supply, the simplified model enters forward-active operation; the numerical current still depends on base drive and RC.',
  check: 'In forward-active NPN operation, what is the direction of electron transport?',
  answer: 'From the N emitter through the P base toward the collector; conventional current points oppositely.',
};
const pnpGuide: LearningGuide = {
  ...carrierMotion,
  definition: 'In forward-active PNP operation, the emitter-base junction injects holes from the P emitter into the thin N base, and the reverse-biased collector-base junction collects most carriers that cross the base.',
  equations: ['I_E = I_B + I_C (terminal-current magnitude relationship)', 'Use the PNP signed-voltage references; current magnitudes remain nonnegative in this project'],
  symbols: 'Holes move E→C in forward-active PNP operation; conventional current follows positive-charge motion. Voltage polarities are complementary to NPN.',
  steps: ['Set the PNP emitter at the higher potential needed to forward-bias BE.', 'Keep BC reverse-biased under PNP polarity.', 'Follow hole transport through the base and check terminal magnitudes against KCL.'],
  example: 'A PNP high-side switch turns on when its base is driven sufficiently below its emitter; the load and supply still determine collector current.',
  check: 'Which carrier is injected from the PNP emitter in forward-active operation?',
  answer: 'Holes, from the P-type emitter through the N-type base toward the collector.',
};

const bias = guide(
  'Junction bias describes the polarity across a PN junction. The two BJT junctions must be considered together to determine the operating condition.',
  ['NPN forward-active: BE forward-biased, BC reverse-biased', 'PNP forward-active: BE forward-biased under the PNP reference convention, BC reverse-biased'],
  'BE means base-emitter; BC means base-collector. The page readouts use signed voltages and explicit polarity labels.',
  ['Choose NPN or PNP and establish the reference polarity.', 'Evaluate BE bias.', 'Evaluate BC bias, then classify the combined state.'],
  'An NPN with its base slightly above the emitter and collector above the base is the usual forward-active arrangement.',
  ['One junction alone does not define the region.', '“Forward” and “reverse” are junction-relative, not synonyms for positive/negative voltage without a polarity convention.', 'Near-threshold states may be transitional in the project model.'],
  'Write both junction-bias states before naming a region.',
  'For forward-active operation, how are BE and BC biased?',
  'BE is forward-biased and BC is reverse-biased under the stated device polarity convention.',
  [{ page: 'regions', label: 'Open Operating Regions', reason: 'Adjust voltages and inspect both junction labels.' }, { page: 'lab', label: 'Open Visual Lab', reason: 'Observe how bias changes carrier flow.' }]
);

const currents = guide(
  'Kirchhoff’s current law at the transistor requires emitter-current magnitude to equal the sum of base- and collector-current magnitudes. Gain relations depend on operating region and model assumptions.',
  ['I_E = I_B + I_C', 'α = I_C / I_E', 'β = I_C / I_B = α / (1 − α) (forward-active idealized relation)'],
  'All I fields are nonnegative terminal-current magnitudes; these equations are magnitude relationships, not signed reference currents.',
  ['Choose a region and polarity.', 'Apply KCL to the three terminal magnitudes.', 'Use α or β only under its stated operating assumptions.'],
  'If I_E = 2.02 mA and I_B = 20 µA, KCL gives I_C = 2.00 mA.',
  ['Do not add terminal magnitudes with signed-current conventions.', 'β is not constant for all physical devices or regions.', 'Do not extrapolate forward β into reverse-active operation.'],
  'Check units and KCL after every current calculation.',
  'If I_E = 1.5 mA and I_C = 1.46 mA, find I_B.',
  'I_B = 1.5 − 1.46 = 0.04 mA = 40 µA.',
  [{ page: 'graphs', label: 'Explore characteristics', reason: 'Relate current gain to plotted curves and Q-point.' }, { page: 'circuits', label: 'Test a circuit', reason: 'Compare terminal readings against KCL.' }, { page: 'quiz', label: 'Practice current laws', reason: 'Check current and gain calculations.' }]
);

const regions = guide(
  'An operating region is determined from the combined bias states of the base-emitter and base-collector junctions. The educational model also includes zero/sub-threshold transition states near its boundaries.',
  ['Cut-off: BE not forward, BC not forward', 'Forward active: BE forward, BC reverse', 'Saturation: BE forward, BC forward', 'Reverse active: BE reverse, BC forward'],
  '“Forward”/“reverse” are junction-bias labels; “transition” denotes a zero/sub-threshold boundary condition in this model.',
  ['Set device polarity and signed terminal voltages.', 'Classify each junction as forward, reverse or zero/sub-threshold.', 'Use the pair of states to determine the region; check load limits separately.'],
  'An NPN switch with both junctions forward-biased is in saturation in the model; its collector current is still limited by the external circuit.',
  ['Do not classify from VCE alone.', 'Saturation is not the same as a fixed current.', 'Transition is a boundary state, not another name for cut-off.'],
  'Show both junction states and distinguish transistor region from circuit-load limitation.',
  'What region corresponds to BE forward and BC reverse?',
  'Forward active.',
  [{ page: 'regions', label: 'Run the region simulator', reason: 'Explore all junction-state combinations interactively.' }, { page: 'circuits', label: 'Compare circuit limits', reason: 'See why a region label alone does not set load current.' }]
);

const cutoffGuide: LearningGuide = {
  ...regions,
  definition: 'Cut-off is the model state in which the base-emitter junction is not forward-biased and the collector-base junction is not forward-biased; the educational model treats terminal drive as off.',
  equations: ['BE: zero/sub-threshold or reverse; BC: zero/sub-threshold or reverse', 'I_C ≈ 0 in the simplified switching interpretation'],
  steps: ['Check BE bias against the selected NPN/PNP convention.', 'Check BC bias independently.', 'If neither junction is forward-biased, identify cut-off and inspect residual/model currents.'],
  example: 'An NPN with base and emitter at the same potential and collector above them has no forward base-emitter drive in the ideal switching picture.',
  mistakes: ['Cut-off does not mean every real leakage current is exactly zero.', 'Do not classify from base voltage alone; inspect both junctions.'],
  examPoint: 'State “approximately off” for the simplified model and distinguish leakage from the ideal switch analogy.',
  check: 'Which two junction states correspond to the canonical cut-off state?',
  answer: 'Neither BE nor BC is forward-biased.',
};
const activeGuide: LearningGuide = {
  ...regions,
  definition: 'Forward-active operation has a forward-biased BE junction and reverse-biased BC junction, allowing emitter injection and collector collection.',
  equations: ['BE: forward; BC: reverse', 'I_C ≈ β_F I_B, only while the model remains forward-active and the load permits it'],
  steps: ['Establish BE forward bias.', 'Keep BC reverse-biased.', 'Calculate the active current estimate, then check the collector load and Q-point.'],
  example: 'With βF = 100 and IB = 20 µA, the active estimate is 2 mA; an external load unable to supply that current forces a different operating condition.',
  mistakes: ['Do not use the active gain equation after the circuit enters saturation.', 'A forward BE junction alone is insufficient to prove forward-active operation.'],
  examPoint: 'Pair both junction biases with the active current relation and load check.',
  check: 'What bias pair defines forward-active operation?',
  answer: 'BE forward-biased and BC reverse-biased.',
};
const saturationGuide: LearningGuide = {
  ...regions,
  definition: 'Saturation is the canonical state where both BE and BC junctions are forward-biased. In a switching circuit, the external supply and load set the available collector current.',
  equations: ['BE: forward; BC: forward', 'I_C(load) ≈ (V_CC − V_CE(sat)) / R_C for a simple collector-resistor circuit'],
  steps: ['Apply sufficient base drive.', 'Check whether collector voltage brings BC forward-biased.', 'Calculate the load-limited current from the external loop rather than extending βIB indefinitely.'],
  example: 'At VCC = 5 V, RC = 1 kΩ and the model’s VCE(sat) = 0.2 V, the simple load estimate is 4.8 mA.',
  mistakes: ['Saturation does not mean unlimited current.', 'Do not equate saturation current with βIB.', 'The quoted saturation voltage is an educational approximation.'],
  examPoint: 'Explain that saturation is a junction-bias region and current is constrained by the circuit.',
  check: 'What primarily limits collector current in a saturated common-emitter switch?',
  answer: 'The external supply and load resistance, together with the assumed saturation voltage.',
};
const reverseGuide: LearningGuide = {
  ...regions,
  definition: 'Reverse-active operation interchanges the junction roles: BE is reverse-biased and BC is forward-biased. The project uses its documented reverse-gain parameter and current convention for this educational case.',
  equations: ['BE: reverse; BC: forward', 'Use the project reverse-gain convention only for its stated reverse-active model case'],
  steps: ['Confirm the selected polarity and signed voltages.', 'Verify BE reverse and BC forward.', 'Read the model’s reverse-active outputs without reusing forward βF assumptions.'],
  example: 'A polarity arrangement that forward-biases BC while reverse-biasing BE is classified as reverse-active by the junction-state table.',
  mistakes: ['Do not swap the forward-active gain formula into this region.', 'Do not describe the project parameter as a universal physical reverse gain.'],
  examPoint: 'Identify the two junction states first and clearly name the model convention used for any current relation.',
  check: 'Which junction is forward-biased in reverse-active operation?',
  answer: 'The collector-base junction; the base-emitter junction is reverse-biased.',
};
const transitionGuide: LearningGuide = {
  ...regions,
  definition: 'Transition is the project model’s explicit boundary or mixed-bias classification when a junction is zero-biased or below its forward threshold and the pair does not match a canonical region.',
  equations: ['Classify each junction as forward, reverse, or zero/sub-threshold', 'Transition applies when the pair is not one of the four canonical bias pairs'],
  steps: ['Evaluate both signed junction voltages.', 'Apply the model’s documented threshold/state rules.', 'Keep transition separate from cut-off and the four canonical regions.'],
  example: 'A forward-biased BE junction paired with a zero/sub-threshold BC junction is reported as a transition state in the model’s boundary table.',
  mistakes: ['Do not force a boundary case into cut-off.', 'Do not claim a universal physical threshold from an educational model threshold.'],
  examPoint: 'Show the state of both junctions and mention the model boundary convention.',
  check: 'Why is transition shown as a separate label?',
  answer: 'It identifies zero/sub-threshold or mixed states without ambiguously labeling them as a canonical region.',
};
const config = guide(
  'A BJT configuration names the terminal shared by the input and output circuits. The choice affects input/output behavior and voltage/current gain.',
  ['A_v = Δv_out / Δv_in', 'A_i = Δi_out / Δi_in', 'CB current gain: α = I_C / I_E; CE current gain: β = I_C / I_B'],
  'A_v and A_i are voltage/current gain; Δ denotes a small signal change. CB, CE and CC name common-base, common-emitter and common-collector topologies. Gain depends on bias and loading.',
  ['Identify the shared terminal.', 'Mark input and output port variables.', 'Read the corresponding characteristic curves and operating point.'],
  'A common-emitter stage is often used for voltage amplification; an emitter follower is a common-collector buffer.',
  ['Do not treat configuration names as operating regions.', 'A gain value cannot be specified without circuit and bias assumptions.', 'A displayed simplified model is not a complete small-signal device model.'],
  'Draw the shared terminal and label input/output before stating configuration behavior.',
  'Which configuration is commonly used as an emitter follower?',
  'Common collector.',
  [{ page: 'circuits', label: 'Open Circuit Bench', reason: 'Inspect the common-emitter circuit preset.' }, { page: 'practicals', label: 'Open Practical Mode', reason: 'Connect configuration theory to guided experiments.' }]
);

const characteristics = guide(
  'Transistor characteristic curves show how a terminal current varies with a terminal voltage under specified bias conditions. Their shape and spacing are interpreted within the chosen model.',
  ['Input characteristic: I_B = f(V_BE) at a stated V_CE', 'Output characteristic: I_C = f(V_CE) at a stated I_B'],
  'I_B is base-current magnitude, I_C is collector-current magnitude, and V_BE/V_CE are voltages under the selected polarity convention; f means a plotted dependence with the other condition held fixed.',
  ['Set device and circuit parameters.', 'Select the relevant curve family.', 'Read the operating point and compare it with the load line.'],
  'At a fixed base drive, the output curve gives the model’s collector-current trend as VCE changes.',
  ['A curve is not a direct guarantee of real-device accuracy.', 'Do not compare curves with different parameter settings as if they were one condition.', 'Check units and axis scales.'],
  'State the held-constant parameter when interpreting a characteristic curve.',
  'On an output characteristic family, what does each curve typically represent?',
  'A different base-drive or base-current setting.',
  [{ page: 'graphs', label: 'Open Live Graphs', reason: 'Adjust inputs and inspect curves, load line and marker.' }, { page: 'quiz', label: 'Check graph reading', reason: 'Practice interpreting characteristic plots.' }]
);

const inputCharacteristicGuide: LearningGuide = {
  ...characteristics,
  equations: ['I_B = f(V_BE) at constant V_CE', 'For a silicon junction, forward current rises rapidly around its model threshold'],
  symbols: 'I_B is base-current magnitude and V_BE is the signed base-emitter voltage under the selected device convention; f denotes the plotted dependence.',
  example: 'At a fixed VCE, increasing forward VBE increases the model base current; compare readings using the same voltage and current scales.',
  check: 'What is held constant when reading an input curve family?',
  answer: 'The output-side condition, commonly VCE, is held constant while IB is plotted against VBE.',
};
const outputCharacteristicGuide: LearningGuide = {
  ...characteristics,
  equations: ['I_C = f(V_CE) at constant I_B', 'V_CE = V_CC − I_C R_C for a simple collector-resistor load line'],
  symbols: 'I_C is collector-current magnitude, V_CE is signed collector-emitter voltage, and each output curve corresponds to a base-drive setting.',
  example: 'For each fixed base drive, trace the output curve and find where the circuit load line crosses it to locate the modeled Q-point.',
  check: 'What does each curve in an output characteristic family represent?',
  answer: 'A different fixed base-drive/base-current condition.',
};
const gain = guide(
  'Current gain is a ratio of terminal-current magnitudes for a stated region and configuration. α and β are related in the simplified forward-active model.',
  ['α = I_C / I_E', 'β = I_C / I_B', 'β = α / (1 − α)'],
  'α is common-base current gain; β is common-emitter current gain. Both are dimensionless ratios.',
  ['Identify the operating region.', 'Select the gain definition matching the known currents.', 'Check that the resulting currents satisfy KCL.'],
  'For α = 0.98, β = 0.98 / 0.02 = 49 in the idealized conversion.',
  ['A small change in α near 1 can cause a large change in calculated β.', 'Gain conversion assumes compatible forward-active conventions.', 'Do not assume real transistor gain is fixed.'],
  'Keep adequate precision when converting α close to unity.',
  'If α = 0.99, what is β under the idealized relation?',
  'β = 0.99 / 0.01 = 99.',
  [{ page: 'graphs', label: 'View the curve family', reason: 'See how selected gain settings affect the plotted model.' }, { page: 'quiz', label: 'Practice gain conversion', reason: 'Check α/β calculations.' }]
);

const loadLine = guide(
  'A DC load line represents the external collector circuit’s voltage-current constraint. Its intersection with a transistor characteristic curve defines the model Q-point when an intersection exists.',
  ['V_CE = V_CC − I_C R_C', 'I_C = (V_CC − V_CE) / R_C'],
  'VCC is supply voltage, RC is collector resistance, VCE is collector-emitter voltage, and IC is collector-current magnitude in the project convention.',
  ['Calculate the intercepts at IC = 0 and VCE = 0.', 'Draw the load line with the stated circuit values.', 'Find an intersection with the generated characteristic; report none if absent.'],
  'For VCC = 10 V and RC = 1 kΩ, the load-line endpoints are (VCE=10 V, IC=0) and (VCE=0, IC=10 mA).',
  ['Do not invent a Q-point when curves do not intersect.', 'A transistor’s requested current can exceed the load-line limit.', 'Q-point is tied to the selected supply and load.'],
  'Verify both KVL and curve intersection at the reported Q-point.',
  'For VCC = 12 V and RC = 2 kΩ, what is the load-line collector-current intercept?',
  '12 V / 2 kΩ = 6 mA at VCE = 0.',
  [{ page: 'graphs', label: 'Explore the Q-point', reason: 'Adjust the load and inspect the calculated intersection.' }, { page: 'circuits', label: 'Check circuit limits', reason: 'Compare characteristic demand with external load capability.' }]
);

const solver = guide(
  'A numerical BJT solver applies the project’s documented educational equations and region/load checks to supplied circuit values. Its result is conditional on those model assumptions.',
  ['Base loop: I_B ≈ (V_BB − V_BE) / R_B when the assumed junction condition applies', 'Collector loop: V_CE = V_CC − I_C R_C', 'KCL: I_E = I_B + I_C'],
  'VBB/RB describe base drive; VCC/RC describe collector load; VBE and VCE are signed voltages under the project convention.',
  ['Enter values with units.', 'Solve the base-drive estimate.', 'Check region and collector-load limit, then verify KCL and KVL.'],
  'With VCC = 5 V and RC = 1 kΩ, the collector load cannot support more than 5 mA at VCE = 0 in this simplified loop.',
  ['Do not accept an active-region estimate without checking the load.', 'Do not mix NPN and PNP sign conventions.', 'Treat the answer as educational, not SPICE-level prediction.'],
  'Show the equations, region assumption, and load-limit check in the solution.',
  'Why must a calculated βIB value be checked against the collector load?',
  'Because the external supply and resistor limit the available collector current; excess base drive moves the circuit toward saturation.',
  [{ page: 'learn', label: 'Use the Numerical Solver', reason: 'Enter a worked circuit and inspect the steps.', moduleId: 'mod-5', lessonId: 'm5-numerical-solver' }, { page: 'circuits', label: 'Compare with Circuit Bench', reason: 'Try the same assumptions in an interactive circuit.' }]
);

const guideByLesson: Record<string, LearningGuide> = {};
const assign = (ids: string[], value: LearningGuide) => ids.forEach((id) => { guideByLesson[id] = value; });
assign(['m1-what-is-transistor', 'm1-bipolar-device'], fundamentals);
assign(['m1-npn-vs-pnp', 'm1-terminals', 'm1-symbols'], structure);
assign(['m2-npn-operation'], npnGuide);
assign(['m2-pnp-operation'], pnpGuide);
assign(['m2-electron-hole'], carrierMotion);
assign(['m2-biasing'], bias);
assign(['m2-current-relations'], currents);
assign(['m5-alpha-beta'], gain);
assign(['m3-cutoff'], cutoffGuide);
assign(['m3-active'], activeGuide);
assign(['m3-saturation'], saturationGuide);
assign(['m3-reverse-active'], reverseGuide);
assign(['m3-practical-conditions'], transitionGuide);
assign(['m4-cb', 'm4-ce', 'm4-cc', 'm4-characteristics'], config);
assign(['m5-input-char'], inputCharacteristicGuide);
assign(['m5-output-char'], outputCharacteristicGuide);
assign(['m5-load-line'], loadLine);
assign(['m5-numerical-solver'], solver);

export const getLearningGuide = (lessonId: string): LearningGuide => guideByLesson[lessonId] ?? fundamentals;
