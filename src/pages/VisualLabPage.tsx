import React, { useMemo, useState } from 'react';
import {
  MODEL_ASSUMPTIONS,
  REAL_WORLD_LIMITATIONS,
  simulateBjt,
} from '../simulation/bjtModel';
import { BjtParameters, OperatingRegion, TransistorType } from '../types/bjt';
import { BjtCarrierCanvas, CarrierAnimationSpeed } from '../components/lab/BjtCarrierCanvas';
import {
  MeterReadout,
  PageHeader,
  PanelHeader,
  RegionBadge,
} from '../components/ui/InstrumentPanel';
import { Info, Pause, Play, RotateCcw } from 'lucide-react';

const DEFAULT_PARAMS: BjtParameters = {
  type: 'NPN',
  vbeDrive: 0.72,
  vceSupply: 5.0,
  ibTargetUa: 60,
  driveMode: 'voltage',
  betaF: 100,
  betaR: 3,
  forceReverseActive: false,
};

export const VisualLabPage: React.FC = () => {
  const [params, setParams] = useState<BjtParameters>(DEFAULT_PARAMS);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showElectrons, setShowElectrons] = useState(true);
  const [showHoles, setShowHoles] = useState(true);
  const [showConventional, setShowConventional] = useState(true);
  const [showProcessLabels, setShowProcessLabels] = useState(true);
  const [animationSpeed, setAnimationSpeed] = useState<CarrierAnimationSpeed>('normal');
  const [animationKey, setAnimationKey] = useState(0);

  const sim = useMemo(() => simulateBjt(params), [params]);

  const applyRegionPreset = (region: OperatingRegion) => {
    if (region === 'cutoff') {
      setParams((p) => ({
        ...p,
        driveMode: 'voltage',
        vbeDrive: 0.2,
        vceSupply: 5.0,
        forceReverseActive: false,
      }));
    } else if (region === 'active') {
      setParams((p) => ({
        ...p,
        driveMode: 'voltage',
        vbeDrive: 0.72,
        vceSupply: 6.0,
        forceReverseActive: false,
      }));
    } else if (region === 'saturation') {
      setParams((p) => ({
        ...p,
        driveMode: 'voltage',
        vbeDrive: 0.78,
        vceSupply: 0.15,
        forceReverseActive: false,
      }));
    } else {
      setParams((p) => ({
        ...p,
        driveMode: 'voltage',
        vbeDrive: 0.72,
        vceSupply: 4.0,
        forceReverseActive: true,
      }));
    }
  };

  const resetExperiment = () => {
    setParams(DEFAULT_PARAMS);
    setAnimationKey((key) => key + 1);
    setIsPlaying(true);
    setShowElectrons(true);
    setShowHoles(true);
    setShowConventional(true);
    setShowProcessLabels(true);
    setAnimationSpeed('normal');
  };

  return (
    <div className="space-y-8">
      <PageHeader
        code="LAB-01 · Interactive Semiconductor Bench"
        title="Visual BJT Laboratory"
        subtitle="Inspect NPN and PNP charge carrier diffusion, depletion layer modulation, and live KCL terminal currents."
        status={<RegionBadge region={sim.region} />}
        right={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-md border border-[var(--border-subtle)] overflow-hidden text-xs font-mono" role="group" aria-label="Animation speed">
              {(['slow', 'normal', 'fast'] as CarrierAnimationSpeed[]).map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => setAnimationSpeed(speed)}
                  aria-pressed={animationSpeed === speed}
                  className={`px-2.5 py-2 font-semibold capitalize cursor-pointer transition-colors ${
                    animationSpeed === speed
                      ? 'bg-[#263B53] text-[#F4F6F8]'
                      : 'bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {speed}
                </button>
              ))}
            </div>
            <div className="flex rounded-md border border-[var(--border-subtle)] overflow-hidden text-xs font-mono">
              {(['NPN', 'PNP'] as TransistorType[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setParams((p) => ({ ...p, type: t }))}
                  className={`px-3.5 py-2 font-semibold cursor-pointer transition-colors ${
                    params.type === t
                      ? 'bg-[#42d7f5] text-[#07111f]'
                      : 'bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <button
              onClick={() => setIsPlaying(true)}
              disabled={isPlaying}
              aria-pressed={isPlaying}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] hover:border-[var(--border-strong)] text-xs font-medium cursor-pointer disabled:opacity-55 disabled:cursor-default"
            >
              <Play className="w-3.5 h-3.5 text-emerald-500" /> Play
            </button>
            <button
              onClick={() => setIsPlaying(false)}
              disabled={!isPlaying}
              aria-pressed={!isPlaying}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] hover:border-[var(--border-strong)] text-xs font-medium cursor-pointer disabled:opacity-55 disabled:cursor-default"
            >
              <Pause className="w-3.5 h-3.5 text-[#42d7f5]" /> Pause
            </button>

            <button
              onClick={resetExperiment}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] hover:border-[var(--border-strong)] text-xs font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        }
      />

      {/* Main Lab Workspace Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Visualization + Live Digital Meters (8 cols) */}
        <div className="xl:col-span-8 space-y-6 min-w-0">
          <BjtCarrierCanvas
            key={animationKey}
            sim={sim}
            isPlaying={isPlaying}
            showElectrons={showElectrons}
            showHoles={showHoles}
            showConventionalCurrent={showConventional}
            showProcessLabels={showProcessLabels}
            speed={animationSpeed}
          />

          {/* Live Readout Bank */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <MeterReadout
              label="Base Current IB"
              value={(sim.ibMa * 1000).toFixed(1)}
              unit="µA"
              accent="blue"
            />
            <MeterReadout
              label="Collector IC"
              value={sim.icMa.toFixed(2)}
              unit="mA"
              accent="emerald"
            />
            <MeterReadout
              label="Emitter IE"
              value={sim.ieMa.toFixed(2)}
              unit="mA"
              accent="orange"
            />
            <MeterReadout
              label="|VBE| Junction"
              value={sim.vbeMag.toFixed(2)}
              unit="V"
              subtext={sim.type === 'PNP' ? 'Signed −' : 'Signed +'}
            />
            <MeterReadout
              label="|VCE| Output"
              value={sim.vceMag.toFixed(2)}
              unit="V"
            />
            <MeterReadout
              label="Power PD"
              value={sim.powerMw.toFixed(1)}
              unit="mW"
            />
          </div>

          {/* Diagnostic Physical Explanation */}
          <div className="lab-card p-5 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="lab-card-title">Real-Time Physical Interpretation</h2>
              <span className="lab-formula text-xs text-[var(--text-secondary)]">
                KCL: IE ({sim.ieMa.toFixed(3)} mA) = IB ({sim.ibMa.toFixed(3)} mA) + IC ({sim.icMa.toFixed(3)} mA)
              </span>
            </div>
            <p className="lab-body text-[var(--text-secondary)]">{sim.explanation}</p>
          </div>
        </div>

        {/* Right: Parameter Controls & Region Presets (4 cols) */}
        <div className="xl:col-span-4 space-y-6 min-w-0">
          <div className="lab-card">
            <PanelHeader
              code="CTRL"
              title="Bias & Drive Controls"
              subtitle="Adjust terminal voltages or base current directly"
            />
            <div className="p-5 space-y-5">
              {/* Drive Mode Switch */}
              <div className="space-y-2">
                <div className="lab-label">Input Excitation Mode</div>
                <div className="grid grid-cols-2 rounded-md border border-[var(--border-subtle)] overflow-hidden text-xs font-medium">
                  <button
                    onClick={() =>
                      setParams((p) => ({ ...p, driveMode: 'voltage', forceReverseActive: false }))
                    }
                    className={`py-2 px-2 cursor-pointer transition-colors ${
                      params.driveMode === 'voltage'
                        ? 'bg-[#5a92ff] text-white'
                        : 'bg-[var(--bg-surface-alt)] text-[var(--text-secondary)]'
                    }`}
                  >
                    |VBE| Voltage Drive
                  </button>
                  <button
                    onClick={() =>
                      setParams((p) => ({ ...p, driveMode: 'current', forceReverseActive: false }))
                    }
                    className={`py-2 px-2 cursor-pointer transition-colors ${
                      params.driveMode === 'current'
                        ? 'bg-[#5a92ff] text-white'
                        : 'bg-[var(--bg-surface-alt)] text-[var(--text-secondary)]'
                    }`}
                  >
                    IB Current Drive
                  </button>
                </div>
              </div>

              {/* Base Voltage or Base Current Slider */}
              {params.driveMode === 'voltage' ? (
                <div className="space-y-2">
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-sm font-medium text-[var(--text-primary)]">
                      Base-Emitter |VBE| ({params.type === 'PNP' ? 'VEB' : 'VBE'})
                    </span>
                    <span className="lab-reading text-[#42d7f5]">
                      {params.vbeDrive.toFixed(2)} V
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.92}
                    step={0.01}
                    value={params.vbeDrive}
                    onChange={(e) =>
                      setParams((p) => ({
                        ...p,
                        vbeDrive: Number(e.target.value),
                        forceReverseActive: false,
                      }))
                    }
                    className="lab-slider w-full"
                  />
                  <div className="flex justify-between text-xs font-mono text-[var(--text-muted)]">
                    <span>0.0 V (Off)</span>
                    <span>0.70 V (Si Knee)</span>
                    <span>0.92 V</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-sm font-medium text-[var(--text-primary)]">
                      Base Current IB
                    </span>
                    <span className="lab-reading text-[#42d7f5]">
                      {params.ibTargetUa.toFixed(0)} µA
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={250}
                    step={5}
                    value={params.ibTargetUa}
                    onChange={(e) =>
                      setParams((p) => ({
                        ...p,
                        ibTargetUa: Number(e.target.value),
                        forceReverseActive: false,
                      }))
                    }
                    className="lab-slider w-full"
                  />
                </div>
              )}

              {/* Collector Voltage Slider */}
              <div className="space-y-2">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-sm font-medium text-[var(--text-primary)]">
                    Collector-Emitter |VCE| ({params.type === 'PNP' ? 'VEC' : 'VCE'})
                  </span>
                  <span className="lab-reading text-[#5a92ff] dark:text-[#42d7f5]">
                    {params.vceSupply.toFixed(2)} V
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={12}
                  step={0.05}
                  value={params.vceSupply}
                  onChange={(e) =>
                    setParams((p) => ({ ...p, vceSupply: Number(e.target.value) }))
                  }
                  className="lab-slider w-full"
                />
                <div className="flex justify-between text-xs font-mono text-[var(--text-muted)]">
                  <span>0.0 V (Sat)</span>
                  <span>0.3 V</span>
                  <span>12.0 V</span>
                </div>
              </div>

              {/* Beta Slider */}
              <div className="space-y-2">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-sm font-medium text-[var(--text-primary)]">
                    Forward Gain βF (hFE)
                  </span>
                  <span className="lab-reading text-[var(--text-primary)]">{params.betaF}</span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={250}
                  step={5}
                  value={params.betaF}
                  onChange={(e) => setParams((p) => ({ ...p, betaF: Number(e.target.value) }))}
                  className="lab-slider w-full"
                />
              </div>

              {/* Operating Region Quick Presets */}
              <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
                <div className="lab-label">Switch Operating Region</div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'cutoff', label: 'Cut-off' },
                      { id: 'active', label: 'Forward Active' },
                      { id: 'saturation', label: 'Saturation' },
                      { id: 'reverse-active', label: 'Reverse Active' },
                    ] as { id: OperatingRegion; label: string }[]
                  ).map((r) => (
                    <button
                      key={r.id}
                      onClick={() => applyRegionPreset(r.id)}
                      className={`px-3 py-2 rounded-md border text-xs font-medium cursor-pointer transition-colors ${
                        sim.region === r.id
                          ? 'border-[#42d7f5] bg-[#42d7f5]/12 text-[#42d7f5] font-semibold'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Layer Visibility Toggles */}
              <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
                <div className="lab-label">Visualization Layers</div>
                <label className="flex items-center justify-between text-sm text-[var(--text-primary)] cursor-pointer">
                  <span>Electron Flow (−q)</span>
                  <input
                    type="checkbox"
                    checked={showElectrons}
                    onChange={(e) => setShowElectrons(e.target.checked)}
                    className="accent-[#42d7f5] w-4 h-4"
                  />
                </label>
                <label className="flex items-center justify-between text-sm text-[var(--text-primary)] cursor-pointer">
                  <span>Hole Flow (+q)</span>
                  <input
                    type="checkbox"
                    checked={showHoles}
                    onChange={(e) => setShowHoles(e.target.checked)}
                    className="accent-[#42d7f5] w-4 h-4"
                  />
                </label>
                <label className="flex items-center justify-between text-sm text-[var(--text-primary)] cursor-pointer">
                  <span>Conventional Current Arrows</span>
                  <input
                    type="checkbox"
                    checked={showConventional}
                    onChange={(e) => setShowConventional(e.target.checked)}
                    className="accent-[#42d7f5] w-4 h-4"
                  />
                </label>
                <label className="flex items-center justify-between text-sm text-[var(--text-primary)] cursor-pointer">
                  <span>Injection / Recombination / Collection Labels</span>
                  <input
                    type="checkbox"
                    checked={showProcessLabels}
                    onChange={(e) => setShowProcessLabels(e.target.checked)}
                    className="accent-[#42d7f5] w-4 h-4"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Model Assumptions vs Real-World Note */}
          <div className="lab-card p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#5a92ff] dark:text-[#42d7f5]">
              <Info className="w-4 h-4 shrink-0" />
              Educational Model Scope
            </div>
            <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
              {MODEL_ASSUMPTIONS.slice(0, 3).map((item, i) => (
                <li key={i}>• {item}</li>
              ))}
            </ul>
            <div className="pt-3 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)] leading-relaxed">
              <strong className="text-[var(--text-secondary)]">Real-world difference:</strong>{' '}
              {REAL_WORLD_LIMITATIONS[0]} {REAL_WORLD_LIMITATIONS[1]}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
