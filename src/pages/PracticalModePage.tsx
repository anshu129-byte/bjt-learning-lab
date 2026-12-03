import React, { useMemo, useState } from 'react';
import { PRACTICAL_EXPERIMENTS } from '../data/practicalExperiments';
import { solveCommonEmitterCircuit } from '../simulation/bjtModel';
import { ObservationRow } from '../types/bjt';
import { InteractiveCircuitSvg } from '../components/circuit/InteractiveCircuitSvg';
import {
  MeterReadout,
  PageHeader,
  PanelHeader,
  RegionBadge,
} from '../components/ui/InstrumentPanel';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface PracticalModePageProps {
  initialExpId?: string;
  completedExperiments: string[];
  onMarkComplete: (expId: string) => void;
}

export const PracticalModePage: React.FC<PracticalModePageProps> = ({
  initialExpId,
  completedExperiments,
  onMarkComplete,
}) => {
  const [expId, setExpId] = useState<string>(initialExpId ?? PRACTICAL_EXPERIMENTS[0].id);
  const exp = PRACTICAL_EXPERIMENTS.find((e) => e.id === expId) ?? PRACTICAL_EXPERIMENTS[0];

  const [vIn, setVIn] = useState(exp.defaultParams.vIn);
  const [vcc, setVcc] = useState(exp.defaultParams.vcc);
  const [rbKohm, setRbKohm] = useState(exp.defaultParams.rbKohm);
  const [rcOhm, setRcOhm] = useState(exp.defaultParams.rcOhm);
  const [beta, setBeta] = useState(exp.defaultParams.beta);
  const [observations, setObservations] = useState<ObservationRow[]>([]);
  const [openVivaIdx, setOpenVivaIdx] = useState<number | null>(0);

  const switchExperiment = (nextId: string) => {
    const next = PRACTICAL_EXPERIMENTS.find((e) => e.id === nextId) ?? PRACTICAL_EXPERIMENTS[0];
    setExpId(next.id);
    setVIn(next.defaultParams.vIn);
    setVcc(next.defaultParams.vcc);
    setRbKohm(next.defaultParams.rbKohm);
    setRcOhm(next.defaultParams.rcOhm);
    setBeta(next.defaultParams.beta);
    setObservations([]);
    setOpenVivaIdx(0);
  };

  const isLed = exp.id === 'exp-led-driver';
  const effectiveVcc = isLed ? Math.max(0.5, vcc - 2.0) : vcc;

  const sim = useMemo(
    () =>
      solveCommonEmitterCircuit({
        type: exp.transistorType,
        vIn,
        vcc: effectiveVcc,
        rbKohm,
        rcOhm,
        beta,
      }),
    [exp.transistorType, vIn, effectiveVcc, rbKohm, rcOhm, beta]
  );

  const logReading = () => {
    const row: ObservationRow = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      vbbOrVin: Number(vIn.toFixed(2)),
      vcc: Number(vcc.toFixed(2)),
      ibUa: Number(sim.ibUa.toFixed(1)),
      icMa: Number(sim.icMa.toFixed(2)),
      vceV: Number(sim.vce.toFixed(2)),
      region: sim.region,
    };
    setObservations((prev) => [...prev, row]);
    onMarkComplete(exp.id);
  };

  const autoSweepReadings = () => {
    const sweepInputs = [0, 0.8, 1.5, 3.0, 5.0, 7.5];
    const rows: ObservationRow[] = sweepInputs.map((vinVal, idx) => {
      const s = solveCommonEmitterCircuit({
        type: exp.transistorType,
        vIn: vinVal,
        vcc: effectiveVcc,
        rbKohm,
        rcOhm,
        beta,
      });
      return {
        id: `sweep-${idx}-${Date.now()}`,
        vbbOrVin: vinVal,
        vcc: Number(vcc.toFixed(2)),
        ibUa: Number(s.ibUa.toFixed(1)),
        icMa: Number(s.icMa.toFixed(2)),
        vceV: Number(s.vce.toFixed(2)),
        region: s.region,
      };
    });
    setObservations(rows);
    onMarkComplete(exp.id);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        code={`${exp.number} · B.Tech ECE Practical Manual`}
        title={exp.title}
        subtitle={exp.objective}
        status={
          completedExperiments.includes(exp.id) ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-500/12 border border-emerald-500/35 text-xs font-mono text-emerald-500">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Observations Logged
            </span>
          ) : undefined
        }
      />

      {/* Experiment Selector Strip */}
      <div className="flex flex-wrap gap-2.5">
        {PRACTICAL_EXPERIMENTS.map((item) => (
          <button
            key={item.id}
            onClick={() => switchExperiment(item.id)}
            className={`px-3.5 py-2 rounded-md border text-xs font-medium cursor-pointer transition-colors ${
              item.id === exp.id
                ? 'bg-[#42d7f5] border-[#42d7f5] text-[#07111f] font-semibold'
                : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {item.number} · {item.shortTitle}
          </button>
        ))}
      </div>

      {/* Lab Manual Structured Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Objective, Components, Theory, Procedure */}
        <div className="lg:col-span-5 space-y-6 min-w-0">
          <section className="lab-card p-5 sm:p-6 space-y-6">
            <div className="space-y-1.5">
              <h2 className="lab-card-title text-[#42d7f5]">1. Experiment Objective</h2>
              <p className="lab-body text-[var(--text-secondary)]">{exp.objective}</p>
            </div>

            <div className="space-y-2 pt-4 border-t border-[var(--border-subtle)]">
              <h2 className="lab-card-title">2. Required Components</h2>
              <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                {exp.components.map((c, i) => (
                  <li key={i}>• {c}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 pt-4 border-t border-[var(--border-subtle)]">
              <h2 className="lab-card-title">3. Theory &amp; Design Formulas</h2>
              <div className="space-y-2.5">
                {exp.theory.map((t, i) => (
                  <p key={i} className="lab-desc">
                    {t}
                  </p>
                ))}
              </div>
              <div className="bg-[var(--bg-surface-alt)] border-l-3 border-[#42d7f5] px-4 py-3 rounded-r-md space-y-1.5 lab-formula text-xs sm:text-sm text-[var(--text-primary)]">
                {exp.formulas.map((f, i) => (
                  <div key={i}>{f}</div>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t border-[var(--border-subtle)]">
              <h2 className="lab-card-title">4. Step-by-Step Procedure</h2>
              <ol className="space-y-2 text-sm text-[var(--text-secondary)]">
                {exp.procedure.map((step, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="font-mono text-[#42d7f5] font-semibold shrink-0">
                      {i + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Result & Viva */}
          <section className="lab-card p-5 sm:p-6 space-y-6">
            <div className="space-y-2">
              <h2 className="lab-card-title text-emerald-500">8. Result &amp; Conclusion</h2>
              <p className="lab-body text-[var(--text-secondary)]">{exp.resultSummary}</p>
              <p className="text-xs text-[var(--text-muted)] pt-1">
                Model limitations: {exp.limitations.join(' ')}
              </p>
            </div>

            <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
              <h2 className="lab-card-title">9. Viva Voce Questions</h2>
              <div className="space-y-2.5">
                {exp.vivaQuestions.map((vq, idx) => {
                  const open = openVivaIdx === idx;
                  return (
                    <div
                      key={idx}
                      className="border border-[var(--border-subtle)] rounded-md bg-[var(--bg-surface-alt)]"
                    >
                      <button
                        onClick={() => setOpenVivaIdx(open ? null : idx)}
                        className="w-full text-left px-4 py-3 flex items-center justify-between gap-3 text-sm font-medium text-[var(--text-primary)] cursor-pointer"
                      >
                        <span>
                          Q{idx + 1}. {vq.q}
                        </span>
                        {open ? (
                          <ChevronUp className="w-4 h-4 shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 shrink-0" />
                        )}
                      </button>
                      {open && (
                        <div className="px-4 pb-3.5 text-sm text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-2.5 leading-relaxed">
                          {vq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Circuit Diagram, Interactive Rig, Observation Table & Graph */}
        <div className="lg:col-span-7 space-y-6 min-w-0">
          <InteractiveCircuitSvg
            type={exp.transistorType}
            vIn={vIn}
            vcc={vcc}
            rbKohm={rbKohm}
            rcOhm={rcOhm}
            ibUa={sim.ibUa}
            icMa={sim.icMa}
            vce={sim.vce}
            vbe={sim.vbe}
            region={sim.region}
            isLedCircuit={isLed}
            probeTarget="VCE"
          />

          {/* Interactive Controls */}
          <div className="lab-card p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="lab-card-title">5. Interactive Experiment Bench</h2>
              <RegionBadge region={sim.region} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Vin', display: `${vIn.toFixed(1)} V`, val: vIn, min: 0, max: 10, step: 0.1, set: setVIn, orange: true },
                { label: 'VCC', display: `${vcc.toFixed(1)} V`, val: vcc, min: 3, max: 15, step: 0.5, set: setVcc },
                { label: 'RB', display: `${rbKohm} kΩ`, val: rbKohm, min: 1, max: 200, step: 1, set: setRbKohm },
                { label: 'RC', display: `${rcOhm} Ω`, val: rcOhm, min: 100, max: 2000, step: 20, set: setRcOhm },
              ].map((ctrl) => (
                <div key={ctrl.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span>{ctrl.label}</span>
                    <span className={`font-mono ${ctrl.orange ? 'text-[#42d7f5] font-semibold' : ''}`}>
                      {ctrl.display}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={ctrl.min}
                    max={ctrl.max}
                    step={ctrl.step}
                    value={ctrl.val}
                    onChange={(e) => ctrl.set(Number(e.target.value))}
                    className="lab-slider w-full"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <MeterReadout label="IB" value={sim.ibUa.toFixed(1)} unit="µA" accent="blue" />
              <MeterReadout label="IC" value={sim.icMa.toFixed(2)} unit="mA" accent="emerald" />
              <MeterReadout label="VCE" value={sim.vce.toFixed(2)} unit="V" accent="orange" />
              <MeterReadout label="VBE" value={sim.vbe.toFixed(2)} unit="V" />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                onClick={logReading}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#42d7f5] hover:bg-[#5a92ff] text-[#07111f] text-xs font-medium cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Log Reading to Table
              </button>
              <button
                onClick={autoSweepReadings}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#5a92ff]/40 bg-[#5a92ff]/10 text-[#5a92ff] dark:text-[#42d7f5] text-xs font-medium cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Auto-Sweep 6 Points
              </button>
              {observations.length > 0 && (
                <button
                  onClick={() => setObservations([])}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* 6. Observation Table */}
          <div className="lab-card min-w-0">
            <PanelHeader
              code="OBS-TABLE"
              title="6. Observation Table"
              subtitle="Log readings at multiple Vin levels to build your experimental curve"
            />
            {observations.length === 0 ? (
              <div className="p-6 text-center text-sm text-[var(--text-muted)]">
                No readings logged yet. Adjust Vin above and click "Log Reading to Table" or
                "Auto-Sweep 6 Points".
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-[var(--bg-surface-alt)] border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                    <tr>
                      <th className="px-4 py-2.5">#</th>
                      <th className="px-4 py-2.5">Vin (V)</th>
                      <th className="px-4 py-2.5">IB (µA)</th>
                      <th className="px-4 py-2.5">IC (mA)</th>
                      <th className="px-4 py-2.5">VCE (V)</th>
                      <th className="px-4 py-2.5">Region</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {observations.map((row, idx) => (
                      <tr key={row.id}>
                        <td className="px-4 py-2.5 text-[var(--text-muted)]">{idx + 1}</td>
                        <td className="px-4 py-2.5">{row.vbbOrVin}</td>
                        <td className="px-4 py-2.5 text-[#5a92ff] dark:text-[#42d7f5]">{row.ibUa}</td>
                        <td className="px-4 py-2.5 text-emerald-500">{row.icMa}</td>
                        <td className="px-4 py-2.5 text-[#42d7f5]">{row.vceV}</td>
                        <td className="px-4 py-2.5 uppercase">{row.region}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* 7. Plotted Graph from Observations */}
          <div className="lab-card min-w-0">
            <PanelHeader
              code="OBS-PLOT"
              title="7. Plotted Transfer Characteristic (VCE & IC vs Vin)"
            />
            <div className="p-4 sm:p-5 h-72">
              {observations.length < 2 ? (
                <div className="h-full flex items-center justify-center text-sm text-[var(--text-muted)]">
                  Log at least 2 observations to plot experimental graph.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={[...observations].sort((a, b) => a.vbbOrVin - b.vbbOrVin)}
                    margin={{ top: 8, right: 16, bottom: 24, left: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                    <XAxis
                      dataKey="vbbOrVin"
                      tick={{ fontSize: 11 }}
                      label={{ value: 'Vin (V)', position: 'insideBottom', offset: -12, fontSize: 11 }}
                    />
                    <YAxis yAxisId="left" width={42} tick={{ fontSize: 11 }} unit="V" />
                    <YAxis yAxisId="right" width={46} orientation="right" tick={{ fontSize: 11 }} unit="mA" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#111419',
                        border: '1px solid #2a313d',
                        borderRadius: '6px',
                        fontSize: '12px',
                        color: '#f1f5f9',
                      }}
                    />
                    <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: '11px' }} />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="vceV"
                      name="VCE (V)"
                      stroke="#42d7f5"
                      strokeWidth={2}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="icMa"
                      name="IC (mA)"
                      stroke="#10b981"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
