import React, { useState } from 'react';
import { solveCommonEmitterCircuit } from '../../simulation/bjtModel';
import { Calculator } from 'lucide-react';
import { RegionBadge } from '../ui/InstrumentPanel';

export const NumericalSolver: React.FC = () => {
  const [tab, setTab] = useState<'bias' | 'gain'>('bias');

  const [vcc, setVcc] = useState(12);
  const [vIn, setVIn] = useState(4.7);
  const [rbKohm, setRbKohm] = useState(100);
  const [rcOhm, setRcOhm] = useState(1000);
  const [beta, setBeta] = useState(100);

  const [alphaInput, setAlphaInput] = useState(0.99);
  const [ieMa, setIeMa] = useState(5.0);

  const solved = solveCommonEmitterCircuit({
    type: 'NPN',
    vIn,
    vcc,
    rbKohm,
    rcOhm,
    beta,
  });

  const ibIdealUa = vIn >= 0.7 ? ((vIn - 0.7) / (rbKohm * 1000)) * 1e6 : 0;
  const icActiveCheckMa = (ibIdealUa / 1000) * beta;
  const vceCheck = vcc - (icActiveCheckMa / 1000) * rcOhm;
  const icMaxLoadLineMa = (vcc / Math.max(1, rcOhm)) * 1000;

  const clampedAlpha = Math.min(0.999, Math.max(0.5, alphaInput));
  const betaFromAlpha = clampedAlpha / (1 - clampedAlpha);
  const icFromAlpha = clampedAlpha * ieMa;
  const ibFromAlpha = ieMa - icFromAlpha;

  return (
    <div className="lab-card">
      <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3 bg-[var(--bg-surface-alt)]">
        <div className="flex items-center gap-2.5">
          <Calculator className="w-4 h-4 text-[#ff5a1f] shrink-0" />
          <h3 className="lab-card-title">Interactive ECE BJT Numerical Solver</h3>
        </div>
        <div className="flex rounded-md border border-[var(--border-subtle)] overflow-hidden text-xs font-medium">
          <button
            onClick={() => setTab('bias')}
            className={`px-3 py-1.5 cursor-pointer ${
              tab === 'bias'
                ? 'bg-[#ff5a1f] text-white'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            CE Bias &amp; Load Line
          </button>
          <button
            onClick={() => setTab('gain')}
            className={`px-3 py-1.5 cursor-pointer ${
              tab === 'gain'
                ? 'bg-[#ff5a1f] text-white'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            α ↔ β Converter
          </button>
        </div>
      </div>

      {tab === 'bias' ? (
        <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 grid grid-cols-2 gap-3 min-w-0">
            {[
              { label: 'VCC (V)', val: vcc, set: setVcc, step: 0.5, min: 1, max: 24 },
              { label: 'Vin / VBB (V)', val: vIn, set: setVIn, step: 0.1, min: 0, max: 15 },
              { label: 'RB (kΩ)', val: rbKohm, set: setRbKohm, step: 1, min: 1, max: 500 },
              { label: 'RC (Ω)', val: rcOhm, set: setRcOhm, step: 50, min: 50, max: 10000 },
              { label: 'β (hFE)', val: beta, set: setBeta, step: 5, min: 20, max: 400 },
            ].map((f) => (
              <label key={f.label} className="block min-w-0">
                <span className="lab-label block">{f.label}</span>
                <input
                  type="number"
                  value={f.val}
                  step={f.step}
                  min={f.min}
                  max={f.max}
                  onChange={(e) => f.set(Number(e.target.value))}
                  className="mt-1 w-full px-3 py-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] font-mono text-sm text-[var(--text-primary)]"
                />
              </label>
            ))}
          </div>

          <div className="lg:col-span-7 bg-[var(--bg-bench)] text-slate-100 rounded-md p-5 lab-formula space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
              <span className="text-xs text-slate-400">Step-by-Step Derivation</span>
              <RegionBadge region={solved.region} />
            </div>

            <div className="text-xs sm:text-sm">
              <span className="text-slate-400">1. Input Loop: </span>
              {vIn < 0.6 ? (
                <span className="text-rose-400">
                  Vin ({vIn.toFixed(2)} V) &lt; 0.6 V threshold → Cut-off (IB = 0 µA, IC = 0 mA, VCE ={' '}
                  {vcc.toFixed(2)} V)
                </span>
              ) : (
                <span>
                  IB = ({vIn.toFixed(2)} − 0.70) / {rbKohm} kΩ ={' '}
                  <strong className="text-[#63a4d1]">{ibIdealUa.toFixed(2)} µA</strong>
                </span>
              )}
            </div>

            {vIn >= 0.6 && (
              <>
                <div className="text-xs sm:text-sm">
                  <span className="text-slate-400">2. Assume Active: </span>
                  IC(test) = β·IB = {beta} × {(ibIdealUa / 1000).toFixed(4)} mA ={' '}
                  <strong className="text-slate-200">{icActiveCheckMa.toFixed(2)} mA</strong>
                </div>
                <div className="text-xs sm:text-sm">
                  <span className="text-slate-400">3. Output KVL Check: </span>
                  VCE(test) = {vcc} − ({icActiveCheckMa.toFixed(2)} mA × {rcOhm} Ω) ={' '}
                  <strong className={vceCheck < 0.2 ? 'text-amber-400' : 'text-emerald-400'}>
                    {vceCheck.toFixed(2)} V
                  </strong>
                  {vceCheck < 0.2
                    ? ' (< 0.2 V → Active fails; clamped to Saturation)'
                    : ' (≥ 0.2 V → Active confirmed)'}
                </div>
              </>
            )}

            <div className="pt-3 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <div className="text-xs text-slate-400">Actual IC</div>
                <div className="text-base text-[#ff5a1f] font-semibold">
                  {solved.icMa.toFixed(2)} mA
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Actual VCE</div>
                <div className="text-base text-emerald-400 font-semibold">
                  {solved.vce.toFixed(2)} V
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Load Line IC(max)</div>
                <div className="text-base text-slate-200">{icMaxLoadLineMa.toFixed(2)} mA</div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Power PD</div>
                <div className="text-base text-slate-200">{solved.powerMw.toFixed(1)} mW</div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <label className="block space-y-2">
              <span className="text-sm font-medium text-[var(--text-primary)]">
                Common-Base Gain α (0.800 – 0.998):{' '}
                <span className="font-mono text-[#ff5a1f]">{clampedAlpha.toFixed(3)}</span>
              </span>
              <input
                type="range"
                min={0.8}
                max={0.998}
                step={0.001}
                value={clampedAlpha}
                onChange={(e) => setAlphaInput(Number(e.target.value))}
                className="lab-slider w-full"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="lab-label block">Emitter Current IE (mA)</span>
              <input
                type="number"
                min={0.1}
                max={100}
                step={0.5}
                value={ieMa}
                onChange={(e) => setIeMa(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] font-mono text-sm"
              />
            </label>
          </div>

          <div className="bg-[var(--bg-bench)] text-slate-100 rounded-md p-5 lab-formula text-xs sm:text-sm space-y-2.5">
            <div>
              β = α / (1 − α) = {clampedAlpha.toFixed(3)} / {(1 - clampedAlpha).toFixed(3)} ={' '}
              <strong className="text-[#ff5a1f] text-base">{betaFromAlpha.toFixed(1)}</strong>
            </div>
            <div>
              IC = α · IE = <strong className="text-emerald-400">{icFromAlpha.toFixed(3)} mA</strong>
            </div>
            <div>
              IB = IE − IC = <strong className="text-[#63a4d1]">{(ibFromAlpha * 1000).toFixed(1)} µA</strong>
            </div>
            <div className="text-slate-400 pt-1">
              Check: β · IB = {(betaFromAlpha * ibFromAlpha).toFixed(3)} mA ≈ IC
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
