import React, { useEffect, useRef, useState } from 'react';
import { BjtSimulationResult } from '../../types/bjt';

interface BjtCarrierCanvasProps {
  sim: BjtSimulationResult;
  isPlaying: boolean;
  showElectrons: boolean;
  showHoles: boolean;
  showConventionalCurrent: boolean;
}

export const BjtCarrierCanvas: React.FC<BjtCarrierCanvasProps> = ({
  sim,
  isPlaying,
  showElectrons,
  showHoles,
  showConventionalCurrent,
}) => {
  const [phase, setPhase] = useState(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    const speed =
      sim.region === 'cutoff'
        ? 0.08
        : 0.25 + Math.min(0.85, Math.max(sim.electronIntensity, sim.holeIntensity) * 0.9);

    const tick = (now: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = now;
      const dt = Math.min(0.05, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;
      setPhase((p) => (p + dt * speed) % 1);
      rafRef.current = requestAnimationFrame(tick);
    };

    lastTimeRef.current = 0;
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, sim.region, sim.electronIntensity, sim.holeIntensity]);

  const isNpn = sim.type === 'NPN';
  const isReverse = sim.region === 'reverse-active';
  const isCutoff = sim.region === 'cutoff';

  // Depletion zone visual widths (px)
  const ebWidth = Math.round(10 + sim.ebDepletionRatio * 28);
  const cbWidth = Math.round(10 + sim.cbDepletionRatio * 36);

  // Generous geometry inside viewBox 0 0 820 410
  // Emitter: 120..280 (w=160), Base: 280..420 (w=140), Collector: 420..700 (w=280)
  const emitterX = 120;
  const emitterW = 160;
  const baseX = 280;
  const baseW = 140;
  const collectorX = 420;
  const collectorW = 280;
  const bodyY = 86;
  const bodyH = 192;

  const mainCount = isCutoff
    ? 0
    : Math.max(4, Math.round(4 + Math.max(sim.electronIntensity, sim.holeIntensity) * 10));
  const baseCarrierCount = isCutoff ? 0 : Math.max(2, Math.round(2 + sim.recombinationRatio * 8));

  const mainCarrierIsElectron = isNpn;
  const showMainCarriers = mainCarrierIsElectron ? showElectrons : showHoles;
  const showMinorityLeadCarriers = mainCarrierIsElectron ? showHoles : showElectrons;

  const shortBias = (b: string) =>
    b === 'Zero / Sub-threshold' ? 'SUB-TH' : b.toUpperCase();

  return (
    <div className="bg-[var(--bg-bench)] text-slate-100 border border-[var(--border-bench)] rounded-md overflow-hidden">
      {/* Top Instrument Status Strip */}
      <div className="px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[#ff5a1f] font-semibold">
            {sim.type} SILICON CROSS-SECTION
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-300">
            EB:{' '}
            <strong
              className={
                sim.ebBias === 'Forward'
                  ? 'text-emerald-400'
                  : sim.ebBias === 'Reverse'
                  ? 'text-rose-400'
                  : 'text-amber-300'
              }
            >
              {sim.ebBias.toUpperCase()}
            </strong>
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-300">
            CB:{' '}
            <strong
              className={
                sim.cbBias === 'Forward'
                  ? 'text-amber-400'
                  : sim.cbBias === 'Reverse'
                  ? 'text-[#63a4d1]'
                  : 'text-slate-300'
              }
            >
              {sim.cbBias.toUpperCase()}
            </strong>
          </span>
        </div>
        <div className="flex items-center gap-4 text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" /> Electrons (−)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff5a1f] inline-block" /> Holes (+)
          </span>
        </div>
      </div>

      {/* Main SVG Semiconductor Apparatus */}
      <div className="p-3 sm:p-4 lab-grid-dark">
        <svg viewBox="0 0 820 410" className="w-full h-auto select-none">
          <defs>
            <marker
              id="arrow-conv-orange"
              markerWidth="7"
              markerHeight="7"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L0,6 L6,3 z" fill="#ff5a1f" />
            </marker>
            <marker
              id="arrow-conv-green"
              markerWidth="7"
              markerHeight="7"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L0,6 L6,3 z" fill="#10b981" />
            </marker>
            <pattern
              id="depletion-hatch"
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line x1="0" y1="0" x2="0" y2="8" stroke="#f59e0b" strokeOpacity="0.28" strokeWidth="2" />
            </pattern>
          </defs>

          {/* Top Junction Bias Badges — Widely Separated (140px+ gap) */}
          <g transform={`translate(${baseX}, 22)`}>
            <rect
              x="-66"
              y="0"
              width="132"
              height="38"
              rx="4"
              fill="#181c23"
              stroke={sim.ebBias === 'Forward' ? '#10b981' : '#f59e0b'}
            />
            <text
              x="0"
              y="15"
              textAnchor="middle"
              fill={sim.ebBias === 'Forward' ? '#6ee7b7' : '#fca5a5'}
              fontSize="10.5"
              fontFamily="IBM Plex Mono"
              fontWeight="bold"
            >
              EB: {shortBias(sim.ebBias)}
            </text>
            <text x="0" y="30" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="IBM Plex Mono">
              VBE = {sim.vbeSigned >= 0 ? '+' : ''}
              {sim.vbeSigned.toFixed(2)} V
            </text>
            <line x1="0" y1="38" x2="0" y2="64" stroke="#475569" strokeDasharray="3 2" />
          </g>

          <g transform={`translate(${collectorX}, 22)`}>
            <rect
              x="-66"
              y="0"
              width="132"
              height="38"
              rx="4"
              fill="#181c23"
              stroke={sim.cbBias === 'Forward' ? '#f59e0b' : '#63a4d1'}
            />
            <text
              x="0"
              y="15"
              textAnchor="middle"
              fill={sim.cbBias === 'Forward' ? '#fbbf24' : '#63a4d1'}
              fontSize="10.5"
              fontFamily="IBM Plex Mono"
              fontWeight="bold"
            >
              CB: {shortBias(sim.cbBias)}
            </text>
            <text x="0" y="30" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="IBM Plex Mono">
              VBC = {sim.vbcSigned >= 0 ? '+' : ''}
              {sim.vbcSigned.toFixed(2)} V
            </text>
            <line x1="0" y1="38" x2="0" y2="64" stroke="#475569" strokeDasharray="3 2" />
          </g>

          {/* Emitter Terminal & Label (Safely Outside Left Block) */}
          <path d="M 48 182 H 120" stroke="#94a3b8" strokeWidth="3" />
          <circle cx="48" cy="182" r="6" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2" />
          <text x="48" y="164" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontFamily="IBM Plex Mono" fontWeight="bold">
            E
          </text>
          <text x="12" y="218" fill="#ff5a1f" fontSize="10.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            IE={sim.ieMa.toFixed(2)}mA
          </text>

          {/* Collector Terminal & Label (Safely Outside Right Block) */}
          <path d="M 700 182 H 772" stroke="#94a3b8" strokeWidth="3" />
          <circle cx="772" cy="182" r="6" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2" />
          <text x="772" y="164" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontFamily="IBM Plex Mono" fontWeight="bold">
            C
          </text>
          <text x="808" y="218" textAnchor="end" fill="#10b981" fontSize="10.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            IC={sim.icMa.toFixed(2)}mA
          </text>

          {/* Base Terminal (Bottom) */}
          <path d="M 350 278 V 350" stroke="#94a3b8" strokeWidth="3" />
          <circle cx="350" cy="350" r="6" fill="#0f172a" stroke="#e2e8f0" strokeWidth="2" />
          <text x="366" y="355" fill="#e2e8f0" fontSize="13" fontFamily="IBM Plex Mono" fontWeight="bold">
            B
          </text>
          <text x="366" y="330" fill="#63a4d1" fontSize="10.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            IB={(sim.ibMa * 1000).toFixed(0)} µA
          </text>

          {/* Semiconductor Blocks */}
          <rect
            x={emitterX}
            y={bodyY}
            width={emitterW}
            height={bodyH}
            fill={isNpn ? '#172e4d' : '#421922'}
            stroke="#64748b"
            strokeWidth="1.5"
          />
          <rect
            x={baseX}
            y={bodyY}
            width={baseW}
            height={bodyH}
            fill={isNpn ? '#421922' : '#172e4d'}
            stroke="#64748b"
            strokeWidth="1.5"
          />
          <rect
            x={collectorX}
            y={bodyY}
            width={collectorW}
            height={bodyH}
            fill={isNpn ? '#132640' : '#36141b'}
            stroke="#64748b"
            strokeWidth="1.5"
          />

          {/* Metallic Ohmic Contacts */}
          <rect x={emitterX} y={bodyY + 46} width="8" height="100" fill="#cbd5e1" />
          <rect x={collectorX + collectorW - 8} y={bodyY + 46} width="8" height="100" fill="#cbd5e1" />
          <rect x={baseX + 40} y={bodyY + bodyH - 8} width="60" height="8" fill="#cbd5e1" />

          {/* Dynamic Depletion Regions */}
          <rect
            x={baseX - ebWidth / 2}
            y={bodyY + 1}
            width={ebWidth}
            height={bodyH - 2}
            fill="url(#depletion-hatch)"
            stroke={sim.ebBias === 'Forward' ? '#10b981' : '#f59e0b'}
            strokeDasharray="4 3"
            strokeWidth="1.5"
          />
          <rect
            x={collectorX - cbWidth / 2}
            y={bodyY + 1}
            width={cbWidth}
            height={bodyH - 2}
            fill="url(#depletion-hatch)"
            stroke={sim.cbBias === 'Forward' ? '#f59e0b' : '#63a4d1'}
            strokeDasharray="4 3"
            strokeWidth="1.5"
          />

          {/* Header Divider inside Silicon */}
          <line
            x1={emitterX}
            y1={bodyY + 46}
            x2={collectorX + collectorW}
            y2={bodyY + 46}
            stroke="#475569"
            strokeWidth="0.75"
            strokeDasharray="3 3"
          />

          {/* Region Labels Centered Inside Each Block */}
          <text
            x={emitterX + emitterW / 2}
            y={bodyY + 22}
            textAnchor="middle"
            fill={isNpn ? '#93c5fd' : '#fca5a5'}
            fontSize="12.5"
            fontFamily="IBM Plex Mono"
            fontWeight="bold"
          >
            {isNpn ? 'N++ EMITTER' : 'P++ EMITTER'}
          </text>
          <text
            x={emitterX + emitterW / 2}
            y={bodyY + 37}
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9.5"
            fontFamily="IBM Plex Mono"
          >
            Heavy doping
          </text>

          <text
            x={baseX + baseW / 2}
            y={bodyY + 22}
            textAnchor="middle"
            fill={isNpn ? '#fca5a5' : '#93c5fd'}
            fontSize="12"
            fontFamily="IBM Plex Mono"
            fontWeight="bold"
          >
            {isNpn ? 'P− BASE' : 'N− BASE'}
          </text>
          <text
            x={baseX + baseW / 2}
            y={bodyY + 37}
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9.5"
            fontFamily="IBM Plex Mono"
          >
            Thin &amp; light
          </text>

          <text
            x={collectorX + collectorW / 2}
            y={bodyY + 22}
            textAnchor="middle"
            fill={isNpn ? '#93c5fd' : '#fca5a5'}
            fontSize="12.5"
            fontFamily="IBM Plex Mono"
            fontWeight="bold"
          >
            {isNpn ? 'N COLLECTOR' : 'P COLLECTOR'}
          </text>
          <text
            x={collectorX + collectorW / 2}
            y={bodyY + 37}
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9.5"
            fontFamily="IBM Plex Mono"
          >
            Wide thermal area
          </text>

          {/* Animated Majority Carriers strictly inside transport band y=156..244 */}
          {showMainCarriers &&
            Array.from({ length: mainCount }).map((_, idx) => {
              const t = (phase + idx / mainCount) % 1;
              const laneY = 158 + (idx % 4) * 26;
              const xPos = isReverse ? 672 - t * 524 : 144 + t * 532;
              const yJitter = Math.sin(t * Math.PI * 2 + idx) * 3.5;

              return (
                <g key={`main-${idx}`} transform={`translate(${xPos}, ${laneY + yJitter})`}>
                  <circle
                    r="6.5"
                    fill={mainCarrierIsElectron ? '#38bdf8' : '#ff5a1f'}
                    fillOpacity={isReverse && t > 0.65 ? 0.45 : 0.95}
                  />
                  <text
                    x="0"
                    y="3.5"
                    textAnchor="middle"
                    fill={mainCarrierIsElectron ? '#082f49' : '#ffffff'}
                    fontSize="10"
                    fontWeight="bold"
                  >
                    {mainCarrierIsElectron ? '−' : '+'}
                  </text>
                </g>
              );
            })}

          {/* Animated Base Recombination Carriers */}
          {showMinorityLeadCarriers &&
            Array.from({ length: baseCarrierCount }).map((_, idx) => {
              const t = (phase * 0.8 + idx / baseCarrierCount) % 1;
              const xPos = 325 + (idx % 3) * 24;
              const yPos = 266 - t * 88;
              const isBaseHole = isNpn;
              return (
                <g key={`base-${idx}`} transform={`translate(${xPos}, ${yPos})`}>
                  <circle r="5.5" fill={isBaseHole ? '#ff5a1f' : '#38bdf8'} opacity={1 - t * 0.65} />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    fill={isBaseHole ? '#ffffff' : '#082f49'}
                    fontSize="9"
                    fontWeight="bold"
                  >
                    {isBaseHole ? '+' : '−'}
                  </text>
                </g>
              );
            })}

          {/* Saturation highlight without blocking carriers */}
          {sim.region === 'saturation' && (
            <g transform="translate(20, 306)">
              <rect x="0" y="0" width="235" height="66" rx="4" fill="#181c23" stroke="#f59e0b" />
              <text x="12" y="22" fill="#fbbf24" fontSize="10.5" fontFamily="IBM Plex Mono" fontWeight="bold">
                SATURATION KNEE ACTIVE
              </text>
              <text x="12" y="40" fill="#fde68a" fontSize="9.5" fontFamily="IBM Plex Mono">
                CB junction forward-biased;
              </text>
              <text x="12" y="54" fill="#94a3b8" fontSize="9.5" fontFamily="IBM Plex Mono">
                IC limited by external circuit
              </text>
            </g>
          )}

          {/* Cut-off barrier overlay */}
          {isCutoff && (
            <g>
              <rect
                x={baseX + 4}
                y={bodyY + 72}
                width={baseW - 8}
                height="86"
                rx="4"
                fill="#0f172a"
                fillOpacity="0.88"
                stroke="#ef4444"
                strokeWidth="1.5"
              />
              <text
                x={baseX + baseW / 2}
                y={bodyY + 110}
                textAnchor="middle"
                fill="#fca5a5"
                fontSize="11"
                fontFamily="IBM Plex Mono"
                fontWeight="bold"
              >
                INJECTION BLOCKED
              </text>
              <text
                x={baseX + baseW / 2}
                y={bodyY + 128}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="9.5"
                fontFamily="IBM Plex Mono"
              >
                |VBE| &lt; 0.55 V
              </text>
            </g>
          )}

          {/* Conventional Current Direction Arrows Along External Leads (Zero Overlap) */}
          {showConventionalCurrent && !isCutoff && (
            <g>
              {/* Emitter arrow */}
              <line
                x1={isNpn ? 105 : 62}
                y1={142}
                x2={isNpn ? 62 : 105}
                y2={142}
                stroke="#ff5a1f"
                strokeWidth="2.2"
                markerEnd="url(#arrow-conv-orange)"
              />
              <text x="84" y="132" textAnchor="middle" fill="#ff5a1f" fontSize="9.5" fontFamily="IBM Plex Mono">
                IE conv
              </text>

              {/* Collector arrow */}
              <line
                x1={isNpn ? 758 : 715}
                y1={142}
                x2={isNpn ? 715 : 758}
                y2={142}
                stroke="#10b981"
                strokeWidth="2.2"
                markerEnd="url(#arrow-conv-green)"
              />
              <text x="736" y="132" textAnchor="middle" fill="#10b981" fontSize="9.5" fontFamily="IBM Plex Mono">
                IC conv
              </text>

              {/* Base arrow */}
              <line
                x1={328}
                y1={isNpn ? 344 : 298}
                x2={328}
                y2={isNpn ? 298 : 344}
                stroke="#63a4d1"
                strokeWidth="2"
                markerEnd="url(#arrow-conv-orange)"
              />
              <text x="318" y="324" textAnchor="end" fill="#63a4d1" fontSize="9.5" fontFamily="IBM Plex Mono">
                IB conv
              </text>
            </g>
          )}

          {/* Bottom-Right Live Polarity & Schematic Card */}
          <g transform="translate(525, 304)">
            <rect x="0" y="0" width="275" height="78" rx="4" fill="#181c23" stroke="#2c3340" />
            <text x="14" y="20" fill="#94a3b8" fontSize="10" fontFamily="IBM Plex Mono">
              SCHEMATIC &amp; TELEMETRY
            </text>
            <circle cx="44" cy="49" r="19" fill="#0f172a" stroke="#64748b" />
            <line x1="22" y1="49" x2="36" y2="49" stroke="#e2e8f0" strokeWidth="1.5" />
            <line x1="36" y1="37" x2="36" y2="61" stroke="#e2e8f0" strokeWidth="2.5" />
            <line x1="36" y1="44" x2="54" y2="33" stroke="#e2e8f0" strokeWidth="1.5" />
            <line x1="36" y1="54" x2="54" y2="65" stroke="#e2e8f0" strokeWidth="1.5" />
            {isNpn ? (
              <polygon points="46,60 54,65 51,56" fill="#ff5a1f" />
            ) : (
              <polygon points="40,42 48,37 44,46" fill="#63a4d1" />
            )}
            <text x="78" y="42" fill="#e2e8f0" fontSize="11" fontFamily="IBM Plex Mono">
              VCE = {sim.vceSigned >= 0 ? '+' : ''}
              {sim.vceSigned.toFixed(2)} V
            </text>
            <text x="78" y="60" fill="#94a3b8" fontSize="10.5" fontFamily="IBM Plex Mono">
              βeff = {sim.betaEffective.toFixed(1)} | α = {sim.alphaEffective.toFixed(3)}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
};
