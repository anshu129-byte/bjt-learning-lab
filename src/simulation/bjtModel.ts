import {
  BjtParameters,
  BjtSimulationResult,
  JunctionBias,
  OperatingRegion,
  TransistorType,
} from '../types/bjt';

export const V_BE_ON = 0.7; // Silicon threshold approximation (V)
export const V_CE_SAT = 0.2; // Silicon saturation drop approximation (V)
export const V_THERMAL = 0.02585; // kT/q at 300 K (V)
export const V_EARLY = 80; // Illustrative Early voltage (V)
export const V_BE_FORWARD_THRESHOLD = 0.52; // Educational smooth-knee boundary (V)
export const V_BC_FORWARD_THRESHOLD = 0.45; // Educational collector-base boundary (V)

export const MODEL_ASSUMPTIONS = [
  'Temperature is fixed at 300 K; thermal voltage is approximately 25.85 mV.',
  'Voltage drive uses an illustrative exponential base-current curve calibrated near VBE = 0.70 V.',
  'Region-state thresholds are educational boundaries: EB = 0.52 V and CB = 0.45 V; they are not universal device constants.',
  'The transistor saturation knee is illustrative; circuit load limiting is computed only by the common-emitter solver.',
  'The Early effect is approximated linearly with VA = 80 V.',
  'Reverse-active operation is an explicit preset using standard betaR = IE / IB and terminal-magnitude KCL IC = IB + IE.',
];

export const REAL_WORLD_LIMITATIONS = [
  'Does not model thermal runaway or temperature-dependent VBE drift (−2 mV/°C).',
  'Does not include parasitic junction capacitances (Cπ, Cμ) or high-frequency fT roll-off.',
  'Breakdown effects (BVCBO, BVCEO, emitter-base Zener breakdown) are not triggered.',
  'Base spreading resistance rbb and high-level injection β-rolloff are omitted for educational clarity.',
];

/**
 * Evaluates a simplified, internally consistent educational BJT model.
 * Current outputs are nonnegative terminal magnitudes. Forward operation uses
 * IE = IB + IC; reverse-active operation uses IC = IB + IE because terminal
 * current directions reverse. This is not a SPICE-level device model.
 */
export function simulateBjt(params: BjtParameters): BjtSimulationResult {
  const { type, betaF, betaR = 3, driveMode, forceReverseActive } = params;

  // Determine effective |VBE| and |IB| according to the selected drive mode.
  let vbeMag = params.vbeDrive;
  let ibBaseMa = 0;

  if (driveMode === 'current') {
    ibBaseMa = Math.max(0, params.ibTargetUa) / 1000;
    if (ibBaseMa <= 1e-6) {
      vbeMag = 0;
    } else {
      // Illustrative diode relationship, clamped to a teaching range.
      const derived = 0.7 + 0.042 * Math.log(ibBaseMa / 0.05);
      vbeMag = Math.min(0.95, Math.max(0.5, derived));
    }
  } else if (vbeMag < 0.45) {
    ibBaseMa = 0;
  } else {
    // Smooth exponential turn-on approximation calibrated at 0.70 V and 0.80 V.
    const expTerm = Math.exp((vbeMag - 0.7) / 0.062);
    ibBaseMa = Math.min(1.5, 0.05 * expTerm);
    if (vbeMag < 0.55) {
      ibBaseMa *= Math.max(0, (vbeMag - 0.45) / 0.1);
    }
  }

  const vceMag = Math.max(0, params.vceSupply);
  const polarity = type === 'NPN' ? 1 : -1;
  const vbeSigned = polarity * vbeMag;
  const vceSigned = polarity * vceMag;
  const vbcSigned = vbeSigned - vceSigned;
  const ebForwardDrive = polarity * vbeSigned;
  const cbForwardDrive = polarity * vbcSigned;

  // Explicit teaching override for reverse-active operation. Choose a VCE
  // magnitude that also satisfies VBC = VBE - VCE and makes CB forward-biased.
  if (forceReverseActive) {
    const vbeRevMag = 0.1;
    const reverseVceMag = Math.max(vceMag, vbeRevMag + V_BC_FORWARD_THRESHOLD);
    const reverseVbeSigned = -polarity * vbeRevMag;
    const reverseVceSigned = -polarity * reverseVceMag;
    const reverseVbcSigned = reverseVbeSigned - reverseVceSigned;
    const ibMa = Math.max(0.05, ibBaseMa || 0.08);
    // Standard reverse common-emitter gain: betaR = IE / IB.
    // Reverse-active magnitude KCL: IC = IB + IE.
    const ieMa = ibMa * betaR;
    const icMa = ibMa + ieMa;

    return {
      type,
      region: 'reverse-active',
      regionLabel: 'Reverse Active',
      vbeSigned: reverseVbeSigned,
      vceSigned: reverseVceSigned,
      vbcSigned: reverseVbcSigned,
      vbeMag: vbeRevMag,
      vceMag: reverseVceMag,
      vbcMag: Math.abs(reverseVbcSigned),
      ibMa,
      icMa,
      ieMa,
      betaEffective: betaR,
      alphaEffective: betaR / (1 + betaR),
      powerMw: reverseVceMag * icMa + vbeRevMag * ibMa,
      ebBias: 'Reverse',
      cbBias: 'Forward',
      ebDepletionRatio: 0.9,
      cbDepletionRatio: 0.2,
      electronIntensity: 0.35,
      holeIntensity: 0.3,
      recombinationRatio: 0.45,
      explanation:
        'Reverse-active operation is an explicit educational override. betaR = IE / IB and terminal-magnitude KCL gives IC = IB + IE; terminal voltages satisfy VBC = VBE - VCE.',
    };
  }

  const ebBias = classifyJunctionBias(ebForwardDrive, V_BE_FORWARD_THRESHOLD);
  const cbBias = classifyJunctionBias(cbForwardDrive, V_BC_FORWARD_THRESHOLD);
  const region = classifyOperatingRegion(ebBias, cbBias);
  const regionLabel =
    region === 'active'
      ? 'Forward Active'
      : region === 'saturation'
        ? 'Saturation'
        : region === 'reverse-active'
          ? 'Reverse Active'
          : region === 'transition'
            ? 'Bias Transition'
            : 'Cut-off';

  let icMa = 0;
  let ibMa = ibBaseMa;
  let ieMa = 0;
  let betaEffective = 0;
  let explanation = '';

  if (region === 'cutoff') {
    ibMa = 0;
    icMa = 0.001; // Illustrative 1 uA leakage; breakdown is not modeled.
    ieMa = 0.001;
    explanation =
      'Neither junction is classified as forward-biased. The model reports illustrative 1 uA leakage and does not model breakdown.';
  } else if (region === 'transition' && ebBias !== 'Forward') {
    // The CB diode current is outside this simplified transport model.
    ibMa = 0;
    icMa = 0;
    ieMa = 0;
    explanation =
      'Mixed junction bias is between canonical regions. This simplified model does not solve collector-base diode current in this condition.';
  } else if (region === 'saturation') {
    // This transistor knee is illustrative and is not a circuit load-current cap.
    const kneeFactor = 1 - Math.exp(-vceMag / 0.09);
    const idealActiveIc = ibMa * betaF * (1 + vceMag / V_EARLY);
    icMa = idealActiveIc * kneeFactor;
    ieMa = icMa + ibMa;
    betaEffective = ibMa > 0 ? icMa / ibMa : 0;
    explanation =
      'Both junctions are forward-biased. Collector current follows the educational saturation-knee approximation; external load limiting is calculated only by the common-emitter circuit solver.';
  } else {
    // Forward Active and the forward-EB transition retain the smooth transport
    // approximation; only the canonical state is labeled Forward Active.
    const earlyMultiplier = 1 + vceMag / V_EARLY;
    const kneeFactor = 1 - Math.exp(-vceMag / 0.09);
    icMa = ibMa * betaF * earlyMultiplier * kneeFactor;
    ieMa = icMa + ibMa;
    betaEffective = ibMa > 0 ? icMa / ibMa : betaF;
    explanation =
      region === 'active'
        ? 'Emitter-Base is forward-biased and Collector-Base is reverse-biased. Collector transport uses betaF and the linear Early-effect approximation.'
        : 'Emitter-Base is forward-biased while Collector-Base is below its forward-bias threshold. The smooth active-transport approximation is used at this boundary.';
  }

  const alphaEffective = ieMa > 0.001 ? icMa / ieMa : betaF / (betaF + 1);
  const powerMw = Math.abs(vceSigned) * icMa + Math.abs(vbeSigned) * ibMa;
  const ebDepletionRatio =
    ebBias === 'Forward' ? 0.18 : ebBias === 'Reverse' ? 0.78 : 0.48;
  const cbDepletionRatio =
    cbBias === 'Forward'
      ? 0.22
      : cbBias === 'Reverse'
        ? Math.min(1.0, 0.55 + Math.abs(cbForwardDrive) * 0.04)
        : 0.45;

  const totalIntensity =
    region === 'cutoff' ? 0 : Math.min(1, Math.log10(1 + icMa * 2) / 1.5);
  const electronIntensity =
    type === 'NPN' ? totalIntensity : totalIntensity * 0.35;
  const holeIntensity =
    type === 'PNP' ? totalIntensity : totalIntensity * 0.35;
  const recombinationRatio =
    ieMa > 0 ? Math.min(0.4, (ibMa / ieMa) * 3) : 0;

  return {
    type,
    region,
    regionLabel,
    vbeSigned,
    vceSigned,
    vbcSigned,
    vbeMag: Math.abs(vbeSigned),
    vceMag: Math.abs(vceSigned),
    vbcMag: Math.abs(vbcSigned),
    ibMa,
    icMa,
    ieMa,
    betaEffective,
    alphaEffective,
    powerMw,
    ebBias,
    cbBias,
    ebDepletionRatio,
    cbDepletionRatio,
    electronIntensity,
    holeIntensity,
    recombinationRatio,
    explanation,
  };
}

function classifyJunctionBias(forwardDrive: number, forwardThreshold: number): JunctionBias {
  if (forwardDrive >= forwardThreshold) return 'Forward';
  if (forwardDrive < 0) return 'Reverse';
  return 'Zero / Sub-threshold';
}

/** Classifies every emitter-base / collector-base bias-state combination. */
export function classifyOperatingRegion(
  ebBias: JunctionBias,
  cbBias: JunctionBias
): OperatingRegion {
  if (ebBias === 'Forward' && cbBias === 'Forward') return 'saturation';
  if (ebBias === 'Forward' && cbBias === 'Reverse') return 'active';
  if (ebBias === 'Reverse' && cbBias === 'Forward') return 'reverse-active';
  if (ebBias !== 'Forward' && cbBias !== 'Forward') return 'cutoff';
  return 'transition';
}
export interface CharacteristicPoint {
  v: number;
  [key: string]: number;
}

/**
 * Generates Input Characteristics (I_B in uA vs V_BE in V) for several V_CE values.
 */
export function generateInputCharacteristics(
  type: TransistorType,
  betaF: number
): CharacteristicPoint[] {
  const points: CharacteristicPoint[] = [];
  const vceSteps = [0, 1, 5, 10];
  for (let v = 0; v <= 0.95; v += 0.025) {
    const row: CharacteristicPoint = { v: Number(v.toFixed(3)) };
    for (const vce of vceSteps) {
      // Early / base-width modulation slightly lowers I_B at higher V_CE for fixed V_BE
      const sim = simulateBjt({
        type,
        vbeDrive: v,
        vceSupply: vce,
        ibTargetUa: 50,
        driveMode: 'voltage',
        betaF,
        betaR: 3,
      });
      const vceModulation = vce === 0 ? 1.25 : 1 - Math.min(0.18, vce * 0.012);
      row[`vce_${vce}`] = Number((sim.ibMa * 1000 * vceModulation).toFixed(2));
    }
    points.push(row);
  }
  return points;
}

/**
 * Generates Output Characteristics (I_C in mA vs V_CE in V) for a family of I_B curves,
 * optionally overlaying a DC Load Line (VCC, RC).
 */
export function generateOutputCharacteristics(
  type: TransistorType,
  betaF: number,
  ibStepsUa: number[],
  vcc?: number,
  rcOhm?: number
): CharacteristicPoint[] {
  const points: CharacteristicPoint[] = [];
  const maxV = Math.max(12, vcc ?? 12);
  const step = maxV / 40;

  for (let vce = 0; vce <= maxV + 0.001; vce += step) {
    const vRounded = Number(vce.toFixed(2));
    const row: CharacteristicPoint = { v: vRounded };

    for (const ibUa of ibStepsUa) {
      const sim = simulateBjt({
        type,
        vbeDrive: 0.72,
        vceSupply: vRounded,
        ibTargetUa: ibUa,
        driveMode: 'current',
        betaF,
        betaR: 3,
      });
      row[`ib_${ibUa}`] = Number(sim.icMa.toFixed(3));
    }

    if (vcc !== undefined && rcOhm !== undefined && rcOhm > 0) {
      const loadIcMa = Math.max(0, ((vcc - vRounded) / rcOhm) * 1000);
      row.loadLine = Number(loadIcMa.toFixed(3));
    }

    points.push(row);
  }
  return points;
}

export interface GraphOperatingPoint {
  type: TransistorType;
  region: OperatingRegion;
  ibUa: number;
  icMa: number;
  ieMa: number;
  vbe: number;
  vce: number;
  icSatMa: number;
  vRc: number;
  powerMw: number;
}

/**
 * Finds the intersection of a generated output characteristic and its DC load
 * line. Returns null when the supplied curve has no bracketed intersection.
 * The generated samples provide the bracket; bisection then evaluates the same
 * educational transistor model at higher resolution.
 */
export function solveGraphOperatingPoint(params: {
  type: TransistorType;
  betaF: number;
  ibUa: number;
  vcc: number;
  rcOhm: number;
  characteristic: CharacteristicPoint[];
}): GraphOperatingPoint | null {
  const { type, betaF, ibUa, vcc, rcOhm, characteristic } = params;
  if (!Number.isFinite(vcc) || !Number.isFinite(rcOhm) || vcc < 0 || rcOhm <= 0) {
    return null;
  }

  const curveKey = `ib_${ibUa}`;
  const loadCurrentMa = (vce: number) => Math.max(0, ((vcc - vce) / rcOhm) * 1000);
  const modelCurrentMa = (vce: number) =>
    simulateBjt({
      type,
      vbeDrive: 0.72,
      vceSupply: vce,
      ibTargetUa: ibUa,
      driveMode: 'current',
      betaF,
      betaR: 3,
    }).icMa;
  const residualMa = (vce: number) => modelCurrentMa(vce) - loadCurrentMa(vce);

  let bracket: { low: number; high: number; fLow: number; fHigh: number } | null = null;
  for (let i = 0; i < characteristic.length - 1; i++) {
    const first = characteristic[i];
    const second = characteristic[i + 1];
    if (!(curveKey in first) || !(curveKey in second)) continue;
    const fFirst = residualMa(first.v);
    const fSecond = residualMa(second.v);
    if (Math.abs(fFirst) <= 1e-6) {
      bracket = { low: first.v, high: first.v, fLow: fFirst, fHigh: fFirst };
      break;
    }
    if (Math.abs(fSecond) <= 1e-6) {
      bracket = { low: second.v, high: second.v, fLow: fSecond, fHigh: fSecond };
      break;
    }
    if (fFirst * fSecond < 0) {
      bracket = {
        low: Math.min(first.v, second.v),
        high: Math.max(first.v, second.v),
        fLow: residualMa(Math.min(first.v, second.v)),
        fHigh: residualMa(Math.max(first.v, second.v)),
      };
      if (bracket.fLow * bracket.fHigh <= 0) break;
      bracket = null;
    }
  }
  if (!bracket) return null;

  let low = bracket.low;
  let high = bracket.high;
  let fLow = bracket.fLow;
  let vce = low;
  let f = fLow;
  const currentToleranceMa = 1e-6;
  const voltageToleranceV = 1e-6;

  if (low !== high) {
    for (let i = 0; i < 80; i++) {
      vce = (low + high) / 2;
      f = residualMa(vce);
      if (Math.abs(f) <= currentToleranceMa && high - low <= voltageToleranceV) break;
      if (fLow * f <= 0) {
        high = vce;
      } else {
        low = vce;
        fLow = f;
      }
    }
    if (Math.abs(f) > currentToleranceMa || high - low > voltageToleranceV) return null;
  }

  const sim = simulateBjt({
    type,
    vbeDrive: 0.72,
    vceSupply: vce,
    ibTargetUa: ibUa,
    driveMode: 'current',
    betaF,
    betaR: 3,
  });
  const icMa = sim.icMa;
  if (Math.abs(icMa - loadCurrentMa(vce)) > currentToleranceMa) return null;
  const ibMa = sim.ibMa;
  const rc = Math.max(10, rcOhm);
  return {
    type,
    region: sim.region,
    ibUa,
    icMa,
    ieMa: sim.ieMa,
    vbe: sim.vbeMag,
    vce,
    icSatMa: Math.max(0, ((vcc - V_CE_SAT) / rc) * 1000),
    vRc: (icMa / 1000) * rc,
    powerMw: Math.abs(sim.vceSigned) * icMa + sim.vbeMag * ibMa,
  };
}

/**
 * Solves a Common-Emitter DC biasing circuit with base resistor R_B, collector resistor R_C,
 * supply V_CC, and base input V_BB (or voltage V_in).
 */
export function solveCommonEmitterCircuit(params: {
  type: TransistorType;
  vIn: number;
  vcc: number;
  rbKohm: number;
  rcOhm: number;
  beta: number;
}) {
  const { type, vIn, vcc, rbKohm, rcOhm, beta } = params;
  const polarity = type === 'NPN' ? 1 : -1;
  const rbOhm = Math.max(100, rbKohm * 1000);
  const rc = Math.max(10, rcOhm);
  const supply = Math.max(0, vcc);

  if (vIn <= V_BE_ON) {
    // Piecewise ideal cutoff with the same 0.70 V threshold used by the solver.
    // Keep the existing illustrative leakage current and account for its drop.
    const leakageMa = 0.001;
    const vRc = (leakageMa / 1000) * rc;
    const vce = Math.max(0, supply - vRc);
    return withSignedCircuitVoltages({
      region: 'cutoff' as OperatingRegion,
      vbe: Math.max(0, vIn),
      ibUa: 0,
      icMa: leakageMa,
      ieMa: leakageMa,
      vce,
      icSatMa: Math.max(0, ((supply - V_CE_SAT) / rc) * 1000),
      vRc,
      powerMw: vce * leakageMa,
      type,
    }, polarity);
  }

  const ibAmps = Math.max(0, (vIn - V_BE_ON) / rbOhm);
  const ibUa = ibAmps * 1e6;
  const ibMa = ibAmps * 1000;
  const icActiveMa = ibMa * beta;
  const icSatMa = Math.max(0, ((supply - V_CE_SAT) / rc) * 1000);

  if (icActiveMa >= icSatMa) {
    // External collector-load limit for this piecewise common-emitter circuit.
    const icMa = icSatMa;
    const ieMa = icMa + ibMa;
    const vce = Math.min(supply, V_CE_SAT);
    const vRc = (icMa / 1000) * rc;
    return withSignedCircuitVoltages({
      region: 'saturation' as OperatingRegion,
      vbe: V_BE_ON,
      ibUa,
      icMa,
      ieMa,
      vce,
      icSatMa,
      vRc,
      powerMw: vce * icMa + V_BE_ON * ibMa,
      type,
    }, polarity);
  }

  // Forward Active in the piecewise educational circuit model.
  const icMa = icActiveMa;
  const ieMa = icMa + ibMa;
  const vRc = (icMa / 1000) * rc;
  const vce = Math.max(V_CE_SAT, supply - vRc);
  return withSignedCircuitVoltages({
    region: 'active' as OperatingRegion,
    vbe: V_BE_ON,
    ibUa,
    icMa,
    ieMa,
    vce,
    icSatMa,
    vRc,
    powerMw: vce * icMa + V_BE_ON * ibMa,
    type,
  }, polarity);
}

function withSignedCircuitVoltages<T extends {
  type: TransistorType;
  vbe: number;
  vce: number;
}>(result: T, polarity: number) {
  const vbeSigned = polarity * result.vbe;
  const vceSigned = polarity * result.vce;
  return {
    ...result,
    vbeSigned,
    vceSigned,
    vbcSigned: vbeSigned - vceSigned,
  };
}
