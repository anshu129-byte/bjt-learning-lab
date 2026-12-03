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

export const MODEL_ASSUMPTIONS = [
  'Silicon BJT assumed at constant ambient temperature T = 300 K (VT ≈ 25.85 mV).',
  'Forward-active base-emitter turn-on threshold modeled around VBE(on) ≈ 0.70 V with smooth sub-threshold knee.',
  'Saturation boundary modeled near VCE(sat) ≈ 0.20 V (when VBC becomes forward-biased > 0.50 V).',
  'Early effect approximated linearly via (1 + |VCE| / VA) with VA = 80 V.',
  'Reverse-active mode uses lower reverse gain βR ≈ 2–5 due to asymmetric Emitter/Collector doping.',
];

export const REAL_WORLD_LIMITATIONS = [
  'Does not model thermal runaway or temperature-dependent VBE drift (−2 mV/°C).',
  'Does not include parasitic junction capacitances (Cπ, Cμ) or high-frequency fT roll-off.',
  'Breakdown effects (BVCBO, BVCEO, emitter-base Zener breakdown) are not triggered.',
  'Base spreading resistance rbb and high-level injection β-rolloff are omitted for educational clarity.',
];

/**
 * Evaluates a simplified, internally consistent educational BJT model.
 * All terminal quantities obey KCL: I_E = I_B + I_C (magnitude).
 */
export function simulateBjt(params: BjtParameters): BjtSimulationResult {
  const { type, betaF, betaR = 3, driveMode, forceReverseActive } = params;

  // Determine effective |V_BE| and |I_B| depending on drive mode
  let vbeMag = params.vbeDrive;
  let ibBaseMa = 0;

  if (driveMode === 'current') {
    ibBaseMa = Math.max(0, params.ibTargetUa) / 1000;
    // Derive realistic |V_BE| from diode equation if I_B > 0
    if (ibBaseMa <= 1e-6) {
      vbeMag = 0;
    } else {
      // V_BE = 0.7 + n*VT*ln(I_B / 0.05mA) clamped sensibly between 0.52 and 0.92V
      const derived = 0.7 + 0.042 * Math.log(ibBaseMa / 0.05);
      vbeMag = Math.min(0.95, Math.max(0.5, derived));
    }
  } else {
    // Voltage drive: smooth exponential diode turn-on around 0.65-0.75 V
    if (vbeMag < 0.45) {
      ibBaseMa = 0;
    } else {
      // Smooth exponential knee calibrated so V_BE = 0.70V -> I_B ≈ 0.05 mA (50 uA)
      // and V_BE = 0.80V -> I_B ≈ 0.25 mA
      const expTerm = Math.exp((vbeMag - 0.7) / 0.062);
      ibBaseMa = Math.min(1.5, 0.05 * expTerm);
      if (vbeMag < 0.55) {
        // Gentle taper to zero near threshold
        ibBaseMa *= Math.max(0, (vbeMag - 0.45) / 0.1);
      }
    }
  }

  const vceMag = Math.max(0, params.vceSupply);
  // Signed voltages depend on NPN vs PNP
  // NPN: V_BE = V_B - V_E (+), V_CE = V_C - V_E (+)
  // PNP: V_BE = -|V_BE|, V_CE = -|V_CE|
  const polarity = type === 'NPN' ? 1 : -1;

  // Check Reverse-Active scenario:
  // Either explicitly toggled OR V_CE inverted / collector forward-biased while emitter reverse-biased
  if (forceReverseActive) {
    const vbeRevMag = 0.1; // Reverse-biased EB junction
    const vbcFwdMag = Math.max(0.68, vbeMag);
    const vceSigned = -polarity * Math.max(0.5, vceMag);
    const vbeSigned = -polarity * vbeRevMag;
    const vbcSigned = polarity * vbcFwdMag;

    const ibMa = Math.max(0.05, ibBaseMa || 0.08);
    const ieMa = ibMa * betaR; // In reverse active, emitter collects carriers weakly
    const icMa = ibMa + ieMa; // Collector acts as emitter

    return {
      type,
      region: 'reverse-active',
      regionLabel: 'Reverse Active',
      vbeSigned,
      vceSigned,
      vbcSigned,
      vbeMag: vbeRevMag,
      vceMag: Math.abs(vceSigned),
      vbcMag: vbcFwdMag,
      ibMa,
      icMa,
      ieMa,
      betaEffective: betaR,
      alphaEffective: betaR / (1 + betaR),
      powerMw: Math.abs(vceSigned) * icMa + vbeRevMag * ibMa,
      ebBias: 'Reverse',
      cbBias: 'Forward',
      ebDepletionRatio: 0.9,
      cbDepletionRatio: 0.2,
      electronIntensity: 0.35,
      holeIntensity: 0.3,
      recombinationRatio: 0.45,
      explanation:
        'Collector-Base junction is forward-biased while Emitter-Base is reverse-biased. Carrier flow reverses with low reverse gain (βR ≈ 3).',
    };
  }

  // Standard forward-polarity calculation:
  // V_BC = V_BE - V_CE (for NPN); |V_BC|_fwd = |V_BE| - |V_CE|
  const vbcForwardDrive = vbeMag - vceMag;
  const vbeSigned = polarity * vbeMag;
  const vceSigned = polarity * vceMag;
  const vbcSigned = polarity * vbcForwardDrive;

  // Determine junction states
  let ebBias: JunctionBias = 'Zero / Sub-threshold';
  if (vbeMag >= 0.62) {
    ebBias = 'Forward';
  } else if (vbeMag <= 0.15) {
    ebBias = 'Reverse';
  }

  let cbBias: JunctionBias = 'Zero / Sub-threshold';
  if (vbcForwardDrive >= 0.45) {
    cbBias = 'Forward';
  } else if (vbcForwardDrive < 0.0) {
    cbBias = 'Reverse';
  }

  // Compute Region & Currents
  let region: OperatingRegion = 'cutoff';
  let regionLabel = 'Cut-off';
  let icMa = 0;
  let ibMa = ibBaseMa;
  let ieMa = 0;
  let betaEffective = 0;
  let explanation = '';

  if (vbeMag < 0.52 || ibBaseMa < 0.002) {
    // CUT-OFF REGION
    region = 'cutoff';
    regionLabel = 'Cut-off';
    ibMa = 0;
    icMa = 0.001; // Negligible reverse leakage I_CEO (1 uA)
    ieMa = 0.001;
    betaEffective = 0;
    explanation =
      'Base-Emitter drive is below the ~0.6 V silicon turn-on barrier. Both junctions block majority carrier injection, so the transistor behaves like an open switch.';
  } else if (vceMag < 0.35 && vbcForwardDrive >= 0.35) {
    // SATURATION REGION
    region = 'saturation';
    regionLabel = 'Saturation';
    // In saturation, collector current is constrained by the collapsing V_CE knee
    const kneeFactor = 1 - Math.exp(-vceMag / 0.09);
    const idealActiveIc = ibMa * betaF * (1 + vceMag / V_EARLY);
    icMa = idealActiveIc * kneeFactor;
    ieMa = icMa + ibMa;
    betaEffective = ibMa > 0 ? icMa / ibMa : 0;
    explanation =
      'Both Base-Emitter and Collector-Base junctions are forward-biased (VCE < 0.3 V). Collector current hits its saturation knee and is limited by the external circuit rather than β·IB.';
  } else {
    // FORWARD ACTIVE REGION
    region = 'active';
    regionLabel = 'Forward Active';
    const earlyMultiplier = 1 + vceMag / V_EARLY;
    // Slight knee transition between 0.35 and 0.6V
    const kneeFactor = 1 - Math.exp(-vceMag / 0.09);
    icMa = ibMa * betaF * earlyMultiplier * kneeFactor;
    ieMa = icMa + ibMa;
    betaEffective = ibMa > 0 ? icMa / ibMa : betaF;
    explanation =
      'Base-Emitter is forward-biased (~0.7 V) and Collector-Base is reverse-biased. Electrons (NPN) or holes (PNP) injected into the thin base are swept into the collector with gain IC ≈ β·IB.';
  }

  const alphaEffective = ieMa > 0.001 ? icMa / ieMa : betaF / (betaF + 1);
  const powerMw = vceMag * icMa + vbeMag * ibMa;

  // Visual depletion widths (normalized 0.15 to 1.0)
  const ebDepletionRatio =
    ebBias === 'Forward' ? 0.18 : ebBias === 'Reverse' ? 0.78 : 0.48;
  const cbDepletionRatio =
    cbBias === 'Forward'
      ? 0.22
      : cbBias === 'Reverse'
      ? Math.min(1.0, 0.55 + Math.abs(vbcForwardDrive) * 0.04)
      : 0.45;

  // Carrier animation intensity (0..1)
  const totalIntensity = region === 'cutoff' ? 0 : Math.min(1, Math.log10(1 + icMa * 2) / 1.5);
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
    vbeMag,
    vceMag,
    vbcMag: Math.abs(vbcForwardDrive),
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
  const rbOhm = Math.max(100, rbKohm * 1000);
  const rc = Math.max(10, rcOhm);

  if (vIn < 0.6) {
    // Smooth sub-threshold / cut-off
    const leakageMa = 0.001;
    const vce = Math.max(0, vcc - leakageMa * 0.001 * rc);
    return {
      region: 'cutoff' as OperatingRegion,
      vbe: vIn,
      ibUa: 0,
      icMa: 0,
      ieMa: 0,
      vce,
      icSatMa: ((vcc - V_CE_SAT) / rc) * 1000,
      vRc: 0,
      powerMw: 0,
      type,
    };
  }

  const ibAmps = Math.max(0, (vIn - V_BE_ON) / rbOhm);
  const ibUa = ibAmps * 1e6;
  const icActiveMa = ibAmps * beta * 1000;
  const icSatMa = Math.max(0, ((vcc - V_CE_SAT) / rc) * 1000);

  if (icActiveMa >= icSatMa) {
    // Saturated
    const icMa = icSatMa;
    const ibMa = ibAmps * 1000;
    const ieMa = icMa + ibMa;
    const vce = Math.min(vcc, V_CE_SAT);
    return {
      region: 'saturation' as OperatingRegion,
      vbe: V_BE_ON,
      ibUa,
      icMa,
      ieMa,
      vce,
      icSatMa,
      vRc: (icMa / 1000) * rc,
      powerMw: vce * icMa + V_BE_ON * ibMa,
      type,
    };
  }

  // Forward Active
  const icMa = icActiveMa;
  const ibMa = ibAmps * 1000;
  const ieMa = icMa + ibMa;
  const vRc = (icMa / 1000) * rc;
  const vce = Math.max(V_CE_SAT, vcc - vRc);

  return {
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
  };
}
