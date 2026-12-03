import { describe, expect, it } from 'vitest';
import {
  classifyOperatingRegion,
  generateOutputCharacteristics,
  solveCommonEmitterCircuit,
  solveGraphOperatingPoint,
  simulateBjt,
} from './bjtModel';
import { JunctionBias, OperatingRegion, TransistorType } from '../types/bjt';

const junctionStates: JunctionBias[] = ['Forward', 'Reverse', 'Zero / Sub-threshold'];

const baseParams = (overrides: Partial<Parameters<typeof simulateBjt>[0]> = {}) => ({
  type: 'NPN' as TransistorType,
  vbeDrive: 0.72,
  vceSupply: 5,
  ibTargetUa: 50,
  driveMode: 'voltage' as const,
  betaF: 100,
  betaR: 3,
  ...overrides,
});

const expectClose = (actual: number, expected: number, tolerance = 1e-9) => {
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance);
};

describe('operating-region classification', () => {
  const expected: Record<JunctionBias, Record<JunctionBias, OperatingRegion>> = {
    Forward: {
      Forward: 'saturation',
      Reverse: 'active',
      'Zero / Sub-threshold': 'transition',
    },
    Reverse: {
      Forward: 'reverse-active',
      Reverse: 'cutoff',
      'Zero / Sub-threshold': 'cutoff',
    },
    'Zero / Sub-threshold': {
      Forward: 'transition',
      Reverse: 'cutoff',
      'Zero / Sub-threshold': 'cutoff',
    },
  };

  it.each(junctionStates.flatMap((eb) => junctionStates.map((cb) => [eb, cb] as const)))(
    'classifies EB=%s and CB=%s exactly once',
    (eb, cb) => {
      expect(classifyOperatingRegion(eb, cb)).toBe(expected[eb][cb]);
    }
  );

  it('uses shared forward-state boundaries in simulateBjt', () => {
    const belowEb = simulateBjt(baseParams({ vbeDrive: 0.519, vceSupply: 5 }));
    expect(belowEb.ebBias).toBe('Zero / Sub-threshold');
    expect(belowEb.cbBias).toBe('Reverse');
    expect(belowEb.region).toBe('cutoff');

    const atEb = simulateBjt(baseParams({ vbeDrive: 0.52, vceSupply: 5 }));
    expect(atEb.ebBias).toBe('Forward');
    expect(atEb.region).toBe('active');

    const atCb = simulateBjt(baseParams({ vbeDrive: 0.8, vceSupply: 0.35 }));
    expect(atCb.cbBias).toBe('Forward');
    expect(atCb.region).toBe('saturation');

    const belowCb = simulateBjt(baseParams({ vbeDrive: 0.8, vceSupply: 0.3501 }));
    expect(belowCb.cbBias).toBe('Zero / Sub-threshold');
    expect(belowCb.region).toBe('transition');
  });
});

describe('terminal current magnitudes', () => {
  it.each([
    ['cutoff', baseParams({ vbeDrive: 0.2 })],
    ['active', baseParams({ vbeDrive: 0.72, vceSupply: 5 })],
    ['saturation', baseParams({ vbeDrive: 0.78, vceSupply: 0.1 })],
    ['transition with forward EB', baseParams({ vbeDrive: 0.8, vceSupply: 0.3501 })],
    ['transition with forward CB', baseParams({ vbeDrive: 0.5, vceSupply: 0 })],
    ['reverse-active', baseParams({ forceReverseActive: true, betaR: 3.4 })],
  ])('obeys the appropriate magnitude KCL in %s', (_name, params) => {
    const result = simulateBjt(params);
    expect(result.ibMa).toBeGreaterThanOrEqual(0);
    expect(result.icMa).toBeGreaterThanOrEqual(0);
    expect(result.ieMa).toBeGreaterThanOrEqual(0);
    if (result.region === 'reverse-active') {
      expectClose(result.icMa, result.ibMa + result.ieMa);
      expectClose(result.ieMa / result.ibMa, params.betaR);
    } else {
      expectClose(result.ieMa, result.ibMa + result.icMa);
    }
  });

  it('retains the standard betaR = IE / IB convention', () => {
    const betaR = 3.4;
    const result = simulateBjt(baseParams({ forceReverseActive: true, betaR }));
    expect(result.region).toBe('reverse-active');
    expectClose(result.ieMa / result.ibMa, betaR);
    expectClose(result.icMa, (betaR + 1) * result.ibMa);
    expectClose(result.alphaEffective, betaR / (betaR + 1));
  });
});

describe('NPN and PNP voltage conventions', () => {
  it('uses signed terminal voltages with VBC = VBE - VCE', () => {
    const npn = simulateBjt(baseParams({ type: 'NPN', vbeDrive: 0.72, vceSupply: 5 }));
    const pnp = simulateBjt(baseParams({ type: 'PNP', vbeDrive: 0.72, vceSupply: 5 }));

    expect(npn.region).toBe('active');
    expect(pnp.region).toBe('active');
    expectClose(npn.vbeSigned, 0.72);
    expectClose(npn.vceSigned, 5);
    expectClose(pnp.vbeSigned, -0.72);
    expectClose(pnp.vceSigned, -5);
    expectClose(npn.vbcSigned, npn.vbeSigned - npn.vceSigned);
    expectClose(pnp.vbcSigned, pnp.vbeSigned - pnp.vceSigned);
    expectClose(npn.icMa, pnp.icMa);
    expectClose(npn.ibMa, pnp.ibMa);
  });

  it.each(['NPN', 'PNP'] as const)('keeps forced reverse-active voltages consistent for %s', (type) => {
    const result = simulateBjt(baseParams({ type, forceReverseActive: true, vceSupply: 4 }));
    const polarity = type === 'NPN' ? 1 : -1;
    expect(result.ebBias).toBe('Reverse');
    expect(result.cbBias).toBe('Forward');
    expectClose(result.vbcSigned, result.vbeSigned - result.vceSigned);
    expect(polarity * result.vbeSigned).toBeLessThan(0);
    expect(polarity * result.vbcSigned).toBeGreaterThan(0);
  });
});

describe('common-emitter circuit solver', () => {
  it('keeps cutoff, active, and saturation currents on the load line', () => {
    const cutoff = solveCommonEmitterCircuit({
      type: 'NPN', vIn: 0.7, vcc: 10, rbKohm: 100, rcOhm: 1000, beta: 100,
    });
    const active = solveCommonEmitterCircuit({
      type: 'NPN', vIn: 1.7, vcc: 10, rbKohm: 100, rcOhm: 1000, beta: 100,
    });
    const saturation = solveCommonEmitterCircuit({
      type: 'NPN', vIn: 5.7, vcc: 10, rbKohm: 50, rcOhm: 1000, beta: 150,
    });

    expect(cutoff.region).toBe('cutoff');
    expect(active.region).toBe('active');
    expect(saturation.region).toBe('saturation');
    expectClose(active.vce + active.icMa * 1000 / 1000, 10);
    expectClose(saturation.vce + saturation.icMa * 1000 / 1000, 10);
    expectClose(cutoff.vce + cutoff.vRc, 10);

    for (const result of [cutoff, active, saturation]) {
      expect(result.ibUa).toBeGreaterThanOrEqual(0);
      expectClose(result.ieMa, result.ibUa / 1000 + result.icMa);
      expect(result.icMa).toBeLessThanOrEqual(result.icSatMa + 1e-9);
    }
  });

  it('handles supplies below VCE(sat) without negative load current', () => {
    const result = solveCommonEmitterCircuit({
      type: 'NPN', vIn: 5.7, vcc: 0.1, rbKohm: 50, rcOhm: 1000, beta: 150,
    });
    expect(result.region).toBe('saturation');
    expect(result.icSatMa).toBe(0);
    expect(result.icMa).toBe(0);
    expect(result.vce).toBe(0.1);
    expectClose(result.vce + result.vRc, 0.1);
  });

  it('returns polarity-adjusted voltages while keeping existing magnitude fields', () => {
    const npn = solveCommonEmitterCircuit({
      type: 'NPN', vIn: 1.7, vcc: 10, rbKohm: 100, rcOhm: 1000, beta: 100,
    });
    const pnp = solveCommonEmitterCircuit({
      type: 'PNP', vIn: 1.7, vcc: 10, rbKohm: 100, rcOhm: 1000, beta: 100,
    });
    expect(npn.vbe).toBeGreaterThanOrEqual(0);
    expect(npn.vce).toBeGreaterThanOrEqual(0);
    expectClose(npn.vbeSigned, npn.vbe);
    expectClose(npn.vceSigned, npn.vce);
    expectClose(pnp.vbeSigned, -pnp.vbe);
    expectClose(pnp.vceSigned, -pnp.vce);
    expectClose(pnp.vbcSigned, pnp.vbeSigned - pnp.vceSigned);
  });

  it('uses the same base-current and active-estimate arithmetic as the numerical solver', () => {
    const result = solveCommonEmitterCircuit({
      type: 'NPN', vIn: 4.7, vcc: 12, rbKohm: 100, rcOhm: 1000, beta: 100,
    });
    const displayedActiveIcMa = (result.ibUa / 1000) * 100;
    const displayedActiveVce = 12 - displayedActiveIcMa * 1000 / 1000;
    expectClose(result.ibUa, 40);
    expectClose(displayedActiveIcMa, result.icMa);
    expectClose(displayedActiveVce, result.vce);
  });
});

describe('graph Q-point', () => {
  it.each(['NPN', 'PNP'] as const)('lies on the generated curve and load line for %s', (type) => {
    const ibUa = 60;
    const vcc = 12;
    const rcOhm = 1000;
    const characteristic = generateOutputCharacteristics(type, 100, [ibUa], vcc, rcOhm);
    const point = solveGraphOperatingPoint({
      type, betaF: 100, ibUa, vcc, rcOhm, characteristic,
    });

    expect(point).not.toBeNull();
    if (!point) return;
    const model = simulateBjt(baseParams({
      type,
      vbeDrive: 0.72,
      vceSupply: point.vce,
      ibTargetUa: ibUa,
      driveMode: 'current',
    }));
    expectClose(point.icMa, model.icMa);
    expectClose(point.icMa, ((vcc - point.vce) / rcOhm) * 1000, 1e-6);
  });

  it('returns null rather than inventing a Q-point when no sampled intersection exists', () => {
    const noIntersection = solveGraphOperatingPoint({
      type: 'NPN',
      betaF: 100,
      ibUa: 50,
      vcc: 12,
      rcOhm: 1000,
      characteristic: [
        { v: 0, ib_50: 0 },
        { v: 0.01, ib_50: 0 },
      ],
    });
    expect(noIntersection).toBeNull();
  });
});
