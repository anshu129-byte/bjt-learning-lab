import React, { useMemo, useState } from 'react';
import { solveCommonEmitterCircuit } from '../simulation/bjtModel';
import { TransistorType } from '../types/bjt';
import { InteractiveCircuitSvg } from '../components/circuit/InteractiveCircuitSvg';
import {
  MeterReadout,
  PageHeader,
  PanelHeader,
  RegionBadge,
} from '../components/ui/InstrumentPanel';
import { AlertTriangle, Cpu } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface CircuitPreset {
  id: string;
  title: string;
  subtitle: string;
  vIn: number;
  vcc: number;
  rbKohm: number;
  rcOhm: number;
  beta: number;
  isLed?: boolean;
  isAmp?: boolean;
}

const CIRCUIT_PRESETS: CircuitPreset[] = [
  {
    id: 'switch',
    title: '1. NPN Transistor as a Switch',
    subtitle: 'Toggle Vin between 0 V (Cut-off) and 5 V (Saturation)',
    vIn: 5.0,
    vcc: 5.0,
    rbKohm: 10,
    rcOhm: 330,
    beta: 100,
  },
  {
    id: 'amplifier',
    title: '2. NPN Transistor as an Amplifier',
    subtitle: 'Biased in Active mode (~VCC/2) with small-signal AC inversion preview',
    vIn: 5.7,
    vcc: 12.0,
    rbKohm: 100,
    rcOhm: 1000,
    beta: 120,
    isAmp: true,
  },
  {
    id: 'ce',
    title: '3. Common Emitter Circuit',
    subtitle: 'Explore base-resistor vs collector-load interaction across regions',
    vIn: 4.5,
    vcc: 10.0,
    rbKohm: 47,
    rcOhm: 470,
    beta: 100,
  },
  {
    id: 'led',
    title: '4. LED Switching Circuit',
    subtitle: 'Low-side 3.3 V GPIO logic driving a 2.0 V / 14 mA indicator LED',
    vIn: 3.3,
    vcc: 5.0,
    rbKohm: 4.7,
    rcOhm: 200,
    beta: 100,
    isLed: true,
  },
];

export const CircuitBenchPage: React.FC = () => {
  const [presetId, setPresetId] = useState<string>('switch');
  const [type, setType] = useState<TransistorType>('NPN');
  const [vIn, setVIn] = useState(5.0);
  const [vcc, setVcc] = useState(5.0);
  const [rbKohm, setRbKohm] = useState(10);
  const [rcOhm, setRcOhm] = useState(330);
  const [beta, setBeta] = useState(100);
  const [probeTarget, setProbeTarget] = useState<'VCE' | 'VBE' | 'IC' | 'IB' | 'VRC'>('VCE');

  const activePreset = CIRCUIT_PRESETS.find((p) => p.id === presetId) ?? CIRCUIT_PRESETS[0];

  const loadPreset = (preset: CircuitPreset) => {
    setPresetId(preset.id);
    setVIn(preset.vIn);
    setVcc(preset.vcc);
    setRbKohm(preset.rbKohm);
    setRcOhm(preset.rcOhm);
    setBeta(preset.beta);
  };

  const effectiveVcc = activePreset.isLed ? Math.max(0.5, vcc - 2.0) : vcc;

  const result = useMemo(
    () =>
      solveCommonEmitterCircuit({
        type,
        vIn,
        vcc: effectiveVcc,
        rbKohm,
        rcOhm,
        beta,
      }),
    [type, vIn, effectiveVcc, rbKohm, rcOhm, beta]
  );

  const acWaveData = useMemo(() => {
    const pts = [];
    const vinAmp = 0.4;
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const acIn = vinAmp * Math.sin(t * Math.PI * 2);
      const instantaneous = solveCommonEmitterCircuit({
        type,
        vIn: Math.max(0, vIn + acIn),
        vcc: effectiveVcc,
        rbKohm,
        rcOhm,
        beta,
      });
      pts.push({
        t: Number((t * 10).toFixed(2)),
        vinAc: Number((vIn + acIn).toFixed(2)),
        vout: Number(instantaneous.vce.toFixed(2)),
      });
    }
    return pts;
  }, [type, vIn, effectiveVcc, rbKohm, rcOhm, beta]);

  const behaviorSummary = useMemo(() => {
    if (result.region === 'cutoff') {
      return `Input voltage Vin (${vIn.toFixed(1)} V) is below the ~0.6 V base-emitter turn-on threshold. No base current flows, the collector-emitter path is open, and output VCE sits at full supply (${result.vce.toFixed(2)} V).`;
    }
    if (result.region === 'saturation') {
      return `Base current (${result.ibUa.toFixed(1)} µA) multiplied by β (${beta}) exceeds the maximum current allowed by RC (${result.icSatMa.toFixed(2)} mA). The BJT saturates at VCE ≈ 0.20 V, acting like a closed switch.`;
    }
    return `Transistor is biased in Forward Active mode. Base current (${result.ibUa.toFixed(1)} µA) linearly produces IC = β·IB = ${result.icMa.toFixed(2)} mA, dropping ${result.vRc.toFixed(2)} V across RC and leaving VCE = ${result.vce.toFixed(2)} V.`;
  }, [result, vIn, beta]);

  return (
    <div className="space-y-8">
      <PageHeader
        code="CIRC-01 · Circuit Experiment Workspace"
        title="Interactive BJT Circuit Bench"
        subtitle="Explore switching, amplification, and LED driver circuits with live resistor/voltage tuning and digital multimeter probing."
        status={<RegionBadge region={result.region} />}
        right={
          <div className="flex rounded-md border border-[var(--border-subtle)] overflow-hidden text-xs font-mono">
            {(['NPN', 'PNP'] as TransistorType[]).map((t) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`px-4 py-2 font-semibold cursor-pointer transition-colors ${
                  type === t
                    ? 'bg-[#42d7f5] text-[#07111f]'
                    : 'bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        }
      />

      {/* Experiment Selector Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {CIRCUIT_PRESETS.map((preset) => (
          <button
            key={preset.id}
            onClick={() => loadPreset(preset)}
            className={`text-left p-4 rounded-lg border transition-colors cursor-pointer h-full flex flex-col justify-between gap-2 ${
              preset.id === presetId
                ? 'bg-[var(--bg-surface)] border-[#42d7f5] ring-1 ring-[#42d7f5]/40'
                : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
            }`}
          >
            <div className="text-sm font-semibold text-[var(--text-primary)]">{preset.title}</div>
            <div className="lab-desc">{preset.subtitle}</div>
          </button>
        ))}
      </div>

      {/* Main Bench */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-6 min-w-0">
          <InteractiveCircuitSvg
            type={type}
            vIn={vIn}
            vcc={vcc}
            rbKohm={rbKohm}
            rcOhm={rcOhm}
            ibUa={result.ibUa}
            icMa={result.icMa}
            vce={result.vce}
            vbe={result.vbe}
            region={result.region}
            isLedCircuit={activePreset.isLed}
            probeTarget={probeTarget}
          />

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <MeterReadout label="Base IB" value={result.ibUa.toFixed(1)} unit="µA" accent="blue" />
            <MeterReadout label="Collector IC" value={result.icMa.toFixed(2)} unit="mA" accent="emerald" />
            <MeterReadout label="Output VCE" value={result.vce.toFixed(2)} unit="V" accent="orange" />
            <MeterReadout label="VBE Drop" value={result.vbe.toFixed(2)} unit="V" />
            <MeterReadout label="Power PD" value={result.powerMw.toFixed(1)} unit="mW" />
          </div>

          <div className="lab-card p-5 sm:p-6 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Cpu className="w-4 h-4 text-[#42d7f5] shrink-0" />
              Circuit Response Explanation
            </div>
            <p className="lab-body text-[var(--text-secondary)]">{behaviorSummary}</p>
          </div>

          {activePreset.isAmp && (
            <div className="lab-card min-w-0">
              <PanelHeader
                code="SCOPE-AC"
                title="Small-Signal AC Input vs Inverted Output Waveform (±0.4 V)"
                subtitle="Observe 180° phase inversion and clipping if Q-point approaches Cut-off or Saturation"
              />
              <div className="p-4 sm:p-5 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={acWaveData} margin={{ top: 8, right: 16, bottom: 16, left: 6 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                    <XAxis dataKey="t" tick={{ fontSize: 11 }} unit="ms" />
                    <YAxis width={42} tick={{ fontSize: 11 }} unit="V" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#111419',
                        border: '1px solid #2a313d',
                        borderRadius: '6px',
                        fontSize: '12px',
                        color: '#f1f5f9',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="vinAc"
                      name="Vin (Base Drive)"
                      stroke="#42d7f5"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="vout"
                      name="VCE Output (Inverted)"
                      stroke="#42d7f5"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>

        {/* Right Controls & DMM Dial */}
        <div className="xl:col-span-4 space-y-6 min-w-0">
          <div className="lab-card">
            <PanelHeader code="BENCH-CTRL" title="Component Values & DMM Probe" />
            <div className="p-5 space-y-5">
              {(activePreset.id === 'switch' || activePreset.id === 'led') && (
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => setVIn(0)}
                    className={`py-2 px-3 rounded-md border text-xs font-mono cursor-pointer ${
                      vIn < 0.6
                        ? 'bg-rose-500/15 border-rose-500/40 text-rose-500 font-semibold'
                        : 'bg-[var(--bg-surface-alt)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    Input Low (0 V)
                  </button>
                  <button
                    onClick={() => setVIn(activePreset.id === 'led' ? 3.3 : 5.0)}
                    className={`py-2 px-3 rounded-md border text-xs font-mono cursor-pointer ${
                      vIn >= 0.6
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-500 font-semibold'
                        : 'bg-[var(--bg-surface-alt)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    Input High ({activePreset.id === 'led' ? '3.3 V' : '5.0 V'})
                  </button>
                </div>
              )}

              {[
                { label: 'Input Voltage Vin', val: `${vIn.toFixed(1)} V`, value: vIn, min: 0, max: 10, step: 0.1, set: setVIn, orange: true },
                { label: 'Supply VCC', val: `${vcc.toFixed(1)} V`, value: vcc, min: 3, max: 15, step: 0.5, set: setVcc },
                { label: 'Base Resistor RB', val: `${rbKohm} kΩ`, value: rbKohm, min: 1, max: 220, step: 1, set: setRbKohm },
                { label: 'Collector Resistor RC', val: `${rcOhm} Ω`, value: rcOhm, min: 100, max: 3000, step: 20, set: setRcOhm },
                { label: 'Transistor Gain β', val: `${beta}`, value: beta, min: 40, max: 250, step: 5, set: setBeta },
              ].map((s) => (
                <div key={s.label} className="space-y-2">
                  <div className="flex justify-between items-center text-sm font-medium">
                    <span>{s.label}</span>
                    <span className={`lab-reading ${s.orange ? 'text-[#42d7f5]' : ''}`}>{s.val}</span>
                  </div>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={s.value}
                    onChange={(e) => s.set(Number(e.target.value))}
                    className="lab-slider w-full"
                  />
                </div>
              ))}

              <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
                <div className="lab-label">Multimeter Probe Channel</div>
                <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                  {(['VCE', 'VBE', 'IC', 'IB', 'VRC'] as const).map((ch) => (
                    <button
                      key={ch}
                      onClick={() => setProbeTarget(ch)}
                      className={`py-2 rounded-md border cursor-pointer ${
                        probeTarget === ch
                          ? 'border-[#42d7f5] bg-[#42d7f5]/12 text-[#42d7f5] font-semibold'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lab-card p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-amber-500">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Simulation Model Boundary
            </div>
            <p className="lab-desc leading-relaxed">
              This circuit bench uses an illustrative piecewise-linear DC BJT solver (VBE(on) =
              0.70 V, VCE(sat) = 0.20 V) built to teach KVL and operating region transitions. It
              does not perform full transient SPICE nodal matrix simulation, thermal derating, or
              reactive capacitance modeling.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
