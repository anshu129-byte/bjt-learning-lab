import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { simulateBjt } from '../simulation/bjtModel';
import { OperatingRegion, TransistorType } from '../types/bjt';
import {
  MeterReadout,
  PageHeader,
  PanelHeader,
  RegionBadge,
} from '../components/ui/InstrumentPanel';

interface RegionProfile {
  id: OperatingRegion;
  title: string;
  ebShort: string;
  cbShort: string;
  eb: string;
  cb: string;
  summary: string;
  currentBehavior: string;
  voltageBehavior: string;
  explanation: string;
  applications: string[];
  preset: { vbe: number; vce: number; reverse: boolean };
}

const REGION_PROFILES: RegionProfile[] = [
  {
    id: 'cutoff',
    title: 'Cut-off',
    ebShort: 'EB Reverse',
    cbShort: 'CB Reverse',
    eb: 'Reverse / Below 0.55 V threshold',
    cb: 'Reverse-biased',
    summary: 'Both junctions block majority carrier injection. The transistor acts like an open switch.',
    currentBehavior: 'IB = 0 µA, IC ≈ ICEO (negligible leakage ~1 µA), IE ≈ 0 mA.',
    voltageBehavior: '|VBE| < 0.55 V; output |VCE| rises to the full supply rail VCC.',
    explanation:
      'Because neither junction is forward-biased beyond the silicon barrier, thermal energy cannot inject majority carriers into the base. The collector-to-emitter path behaves as an open circuit.',
    applications: [
      'Digital logic OFF state (Logic HIGH at collector output)',
      'Power-saving standby and sleep switching',
      'De-energized relay and solenoid driver states',
    ],
    preset: { vbe: 0.2, vce: 5.0, reverse: false },
  },
  {
    id: 'active',
    title: 'Forward Active',
    ebShort: 'EB Forward',
    cbShort: 'CB Reverse',
    eb: 'Forward-biased (|VBE| ≈ 0.70 V)',
    cb: 'Reverse-biased (|VCE| > 0.35 V)',
    summary: 'Linear amplification mode where collector current tracks base current as IC = β·IB.',
    currentBehavior: 'IC = β · IB and IE = (β + 1) · IB with proportional linear gain.',
    voltageBehavior: '|VBE| stays clamped near 0.65–0.78 V; |VCE| varies cleanly across 0.4 V to VCC.',
    explanation:
      'The Emitter injects carriers across the ultra-thin Base, and the reverse-biased Collector-Base electric field sweeps roughly 99% of them into the Collector before recombination.',
    applications: [
      'Small-signal analog voltage and audio amplifiers',
      'Precision current mirrors and differential pairs',
      'Linear series-pass voltage regulators',
    ],
    preset: { vbe: 0.72, vce: 6.0, reverse: false },
  },
  {
    id: 'saturation',
    title: 'Saturation',
    ebShort: 'EB Forward',
    cbShort: 'CB Forward',
    eb: 'Forward-biased (|VBE| ≈ 0.75–0.85 V)',
    cb: 'Forward-biased (|VCE| ≤ 0.25 V)',
    summary: 'Closed-switch state where external circuit resistance caps current and VCE drops to ~0.2 V.',
    currentBehavior: 'IC < β · IB; current is capped by external VCC and RC rather than base gain.',
    voltageBehavior: '|VCE| collapses to saturation voltage VCE(sat) ≈ 0.1–0.25 V.',
    explanation:
      'Once collector voltage is pulled below base voltage, the Collector-Base junction also turns forward-biased and opposes further collector current growth.',
    applications: [
      'Digital logic ON state (Logic LOW at collector output)',
      'Low-side LED, motor, and buzzer switching drivers',
      'PWM power switching stages',
    ],
    preset: { vbe: 0.78, vce: 0.15, reverse: false },
  },
  {
    id: 'reverse-active',
    title: 'Reverse Active',
    ebShort: 'EB Reverse',
    cbShort: 'CB Forward',
    eb: 'Reverse-biased',
    cb: 'Forward-biased',
    summary: 'Inverted operation where Collector and Emitter swap roles with low reverse gain (βR ≈ 2–5).',
    currentBehavior: 'Carrier flow reverses (Collector → Emitter) with low reverse gain βR ≈ 2–5.',
    voltageBehavior: 'Collector-Base is forward-biased while Emitter-Base blocks reverse polarity.',
    explanation:
      'Because the lightly doped Collector injects poorly into the Base and the small Emitter collects inefficiently, base recombination dominates and current gain drops sharply.',
    applications: [
      'Multi-emitter input stages of classic TTL logic gates',
      'Bidirectional analog sample and chopper switches',
      'Diagnostic fault case when Emitter and Collector leads are swapped',
    ],
    preset: { vbe: 0.72, vce: 4.0, reverse: true },
  },
];

const TRANSITION_PROFILE: RegionProfile = {
  id: 'transition',
  title: 'Bias Transition',
  ebShort: 'EB boundary',
  cbShort: 'CB boundary',
  eb: 'One junction is zero-biased or below its model forward threshold.',
  cb: 'The junction pair does not yet match a canonical operating region.',
  summary: 'A boundary condition between the four canonical BJT operating regions.',
  currentBehavior:
    'The simplified model does not claim a canonical current-gain relationship for mixed junction states.',
  voltageBehavior:
    'The live readouts show terminal-voltage magnitudes; signed terminal values follow the selected transistor polarity.',
  explanation:
    'Forward-state thresholds are educational approximations. A mixed-bias transition is displayed explicitly instead of assigning conflicting region and junction labels.',
  applications: [
    'Inspect behavior close to a junction-bias boundary',
    'Compare the live bias labels with the four canonical regions',
    'Use the circuit bench for load-limited switching calculations',
  ],
  preset: { vbe: 0.72, vce: 6.0, reverse: false },
};

export const OperatingRegionsPage: React.FC = () => {
  const [type, setType] = useState<TransistorType>('NPN');
  const [vbeDrive, setVbeDrive] = useState(0.72);
  const [vceSupply, setVceSupply] = useState(6.0);
  const [forceReverse, setForceReverse] = useState(false);

  const sim = useMemo(
    () =>
      simulateBjt({
        type,
        vbeDrive,
        vceSupply,
        ibTargetUa: 50,
        driveMode: 'voltage',
        betaF: 100,
        betaR: 3,
        forceReverseActive: forceReverse,
      }),
    [type, vbeDrive, vceSupply, forceReverse]
  );

  const activeProfile =
    REGION_PROFILES.find((r) => r.id === sim.region) ??
    (sim.region === 'transition'
      ? {
          ...TRANSITION_PROFILE,
          eb: `Emitter-Base: ${sim.ebBias}`,
          cb: `Collector-Base: ${sim.cbBias}`,
        }
      : REGION_PROFILES[1]);

  const selectRegion = (profile: RegionProfile) => {
    setVbeDrive(profile.preset.vbe);
    setVceSupply(profile.preset.vce);
    setForceReverse(profile.preset.reverse);
  };

  return (
    <div className="space-y-8">
      {/* A. Page Heading */}
      <PageHeader
        code="LAB-02 · Operating Regions"
        title="Operating Regions"
        subtitle="Explore junction bias conditions, depletion barrier modulation, and real-time transitions across all four BJT operating states."
        status={<RegionBadge region={sim.region} />}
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

      {/* B. Region Comparison Cards (4 Equal-Height Cards, Zero Truncation) */}
      <section aria-labelledby="region-comparison-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="region-comparison-heading" className="lab-section-title">
            Region Comparison
          </h2>
          <p className="lab-desc">Select any card to jump directly to its bias operating point</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {REGION_PROFILES.map((profile) => {
            const isCurrent = sim.region === profile.id;
            return (
              <button
                key={profile.id}
                onClick={() => selectRegion(profile)}
                className={`relative text-left p-5 rounded-lg border transition-colors cursor-pointer h-full flex flex-col justify-between gap-4 min-w-0 ${
                  isCurrent
                    ? 'bg-[var(--bg-surface)] border-[#42d7f5] ring-1 ring-[#42d7f5]/40'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                }`}
              >
                {isCurrent && (
                  <motion.div
                    layoutId="active-region-bar"
                    className="absolute inset-x-0 top-0 h-1 bg-[#42d7f5] rounded-t-lg"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                  />
                )}

                <div className="space-y-3 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="lab-card-title">{profile.title}</h3>
                    {isCurrent && (
                      <span className="text-[11px] font-mono text-[#42d7f5] font-medium shrink-0">
                        Active
                      </span>
                    )}
                  </div>

                  {/* Bias Condition Badges */}
                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2 py-0.5 rounded bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-secondary)]">
                      {profile.ebShort}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-secondary)]">
                      {profile.cbShort}
                    </span>
                  </div>

                  <p className="lab-desc">{profile.summary}</p>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] text-xs font-mono text-[var(--text-muted)]">
                  Click to load preset bias
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* C. Interactive Junction Visualization + D. Voltage & Bias Controls */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* C. Interactive Junction Visualization */}
        <div className="lg:col-span-7 xl:col-span-8 lab-card">
          <PanelHeader
            code="JUNCTION"
            title="Interactive Junction Depletion Visualization"
            subtitle="Observe how Emitter-Base and Collector-Base barrier widths respond to applied bias"
            right={<RegionBadge region={sim.region} />}
          />

          <div className="p-5 sm:p-6 space-y-4">
            <div className="bg-[var(--bg-bench)] rounded-lg p-5 border border-[var(--border-bench)] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-slate-300">
                <span>Silicon Junction Profile ({type})</span>
                <div className="flex flex-wrap gap-3">
                  <span>
                    EB: <strong className="text-emerald-400">{sim.ebBias}</strong>
                  </span>
                  <span>
                    CB: <strong className="text-[#42d7f5]">{sim.cbBias}</strong>
                  </span>
                </div>
              </div>

              <div className="min-h-[120px] rounded-md overflow-hidden flex border border-slate-700">
                <div className="flex-1 min-w-0 bg-[#172e4d] flex flex-col items-center justify-center px-1.5 sm:px-2 text-center">
                  <span className="text-xs sm:text-sm font-mono font-semibold text-sky-200">
                    Emitter
                  </span>
                  <span className="text-[11px] sm:text-xs font-mono text-slate-400 mt-0.5">
                    {type === 'NPN' ? 'N++' : 'P++'}
                  </span>
                </div>

                {/* Animated EB Depletion */}
                <motion.div
                  animate={{ width: `${Math.round(sim.ebDepletionRatio * 42)}px` }}
                  transition={{ type: 'spring', stiffness: 200, damping: 24 }}
                  title={`EB Depletion (${sim.ebBias})`}
                  className="bg-amber-500/30 border-x border-dashed border-amber-400 shrink-0"
                />

                <div className="w-20 sm:w-28 bg-[#421922] flex flex-col items-center justify-center px-1 sm:px-2 text-center shrink-0">
                  <span className="text-xs sm:text-sm font-mono font-semibold text-rose-200">
                    Base
                  </span>
                  <span className="text-[11px] sm:text-xs font-mono text-slate-400 mt-0.5">
                    {type === 'NPN' ? 'P−' : 'N−'}
                  </span>
                </div>

                {/* Animated CB Depletion */}
                <motion.div
                  animate={{ width: `${Math.round(sim.cbDepletionRatio * 56)}px` }}
                  transition={{ type: 'spring', stiffness: 200, damping: 24 }}
                  title={`CB Depletion (${sim.cbBias})`}
                  className="bg-sky-500/25 border-x border-dashed border-sky-400 shrink-0"
                />

                <div className="flex-[1.35] min-w-0 bg-[#132640] flex flex-col items-center justify-center px-1.5 sm:px-2 text-center">
                  <span className="text-xs sm:text-sm font-mono font-semibold text-sky-200">
                    Collector
                  </span>
                  <span className="text-[11px] sm:text-xs font-mono text-slate-400 mt-0.5">
                    {type === 'NPN' ? 'N' : 'P'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap justify-between gap-3 text-xs font-mono text-slate-300">
                <span className="inline-flex items-center gap-2">
                  <span className="w-3 h-3 rounded-xs bg-amber-500/40 border border-amber-400 inline-block" />
                  EB Depletion: {sim.ebBias}
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-3 h-3 rounded-xs bg-sky-500/35 border border-sky-400 inline-block" />
                  CB Depletion: {sim.cbBias}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* D. Voltage and Bias Controls */}
        <div className="lg:col-span-5 xl:col-span-4 lab-card">
          <PanelHeader
            code="BIAS"
            title="Voltage & Bias Controls"
            subtitle="Sweep terminal drive voltages continuously"
          />
          <div className="p-5 sm:p-6 space-y-6">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-[var(--text-primary)]">
                  Base-Emitter |VBE|
                </span>
                <span className="lab-reading text-[#42d7f5]">{vbeDrive.toFixed(2)} V</span>
              </div>
              <input
                type="range"
                min={0}
                max={0.9}
                step={0.01}
                value={vbeDrive}
                onChange={(e) => {
                  setForceReverse(false);
                  setVbeDrive(Number(e.target.value));
                }}
                className="lab-slider w-full"
                aria-label="Base-Emitter Voltage"
              />
              <div className="flex justify-between text-xs font-mono text-[var(--text-muted)]">
                <span>0.00 V</span>
                <span>0.70 V (Knee)</span>
                <span>0.90 V</span>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-[var(--text-primary)]">
                  Collector-Emitter |VCE|
                </span>
                <span className="lab-reading text-[#5a92ff] dark:text-[#42d7f5]">
                  {vceSupply.toFixed(2)} V
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={12}
                step={0.05}
                value={vceSupply}
                onChange={(e) => setVceSupply(Number(e.target.value))}
                className="lab-slider w-full"
                aria-label="Collector-Emitter Voltage"
              />
              <div className="flex justify-between text-xs font-mono text-[var(--text-muted)]">
                <span>0.00 V (Sat)</span>
                <span>6.00 V</span>
                <span>12.00 V</span>
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-[var(--text-primary)]">
                  Reverse-Active Test
                </div>
                <div className="lab-label">Invert collector/emitter bias polarity</div>
              </div>
              <button
                onClick={() => setForceReverse((v) => !v)}
                className={`px-3 py-1.5 rounded-md border text-xs font-mono cursor-pointer transition-colors ${
                  forceReverse
                    ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-400 font-semibold'
                    : 'bg-[var(--bg-surface-alt)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {forceReverse ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* E. Live Electrical Measurements */}
      <section aria-labelledby="live-measurements-heading" className="space-y-4">
        <h2 id="live-measurements-heading" className="lab-section-title">
          Live Electrical Measurements
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <MeterReadout label="Base Current (IB)" value={(sim.ibMa * 1000).toFixed(1)} unit="µA" accent="blue" />
          <MeterReadout label="Collector Current (IC)" value={sim.icMa.toFixed(2)} unit="mA" accent="emerald" />
          <MeterReadout label="Emitter Current (IE)" value={sim.ieMa.toFixed(2)} unit="mA" accent="orange" />
          <MeterReadout label="Base-Emitter |VBE|" value={sim.vbeMag.toFixed(2)} unit="V" />
          <MeterReadout label="Collector-Emitter |VCE|" value={sim.vceMag.toFixed(2)} unit="V" />
          <MeterReadout label="Effective Gain (βeff)" value={sim.betaEffective.toFixed(1)} unit="A/A" />
        </div>
      </section>

      {/* F. Diagnostic Explanation Panel */}
      <motion.section
        key={activeProfile.id}
        initial={{ opacity: 0.6, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="lab-card"
      >
        <PanelHeader
          code="DIAGNOSTIC"
          title={`${activeProfile.title} — Physical & Circuit Analysis`}
          subtitle="Detailed breakdown of junction bias, carrier behavior, and practical applications"
          right={<RegionBadge region={activeProfile.id} />}
        />

        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 7 cols: Bias, Current, Voltage, Explanation */}
          <div className="lg:col-span-7 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-md bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] space-y-1">
                <div className="lab-label">Emitter-Base Junction (EB)</div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  {activeProfile.eb}
                </div>
              </div>
              <div className="p-4 rounded-md bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] space-y-1">
                <div className="lab-label">Collector-Base Junction (CB)</div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  {activeProfile.cb}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <h3 className="lab-card-title">Current Flow Behavior</h3>
                <p className="lab-desc">{activeProfile.currentBehavior}</p>
              </div>
              <div className="space-y-1.5">
                <h3 className="lab-card-title">Voltage Behavior</h3>
                <p className="lab-desc">{activeProfile.voltageBehavior}</p>
              </div>
            </div>

            <div className="space-y-1.5 pt-4 border-t border-[var(--border-subtle)]">
              <h3 className="lab-card-title">Physical Explanation</h3>
              <p className="lab-body text-[var(--text-secondary)]">{activeProfile.explanation}</p>
            </div>
          </div>

          {/* Right 5 cols: Practical Applications */}
          <div className="lg:col-span-5 bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] rounded-md p-5 space-y-3">
            <h3 className="lab-card-title">Practical Engineering Applications</h3>
            <ul className="space-y-3">
              {activeProfile.applications.map((app, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-[var(--text-primary)] leading-relaxed">
                  <span className="text-[#42d7f5] font-mono mt-0.5 shrink-0">▸</span>
                  <span>{app}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.section>
    </div>
  );
};
