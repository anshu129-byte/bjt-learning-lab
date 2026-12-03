import React from 'react';
import { OperatingRegion, TransistorType } from '../../types/bjt';

interface InteractiveCircuitSvgProps {
  type: TransistorType;
  vIn: number;
  vcc: number;
  rbKohm: number;
  rcOhm: number;
  ibUa: number;
  icMa: number;
  vce: number;
  vbe: number;
  region: OperatingRegion;
  isLedCircuit?: boolean;
  probeTarget: 'VCE' | 'VBE' | 'IC' | 'IB' | 'VRC';
}

export const InteractiveCircuitSvg: React.FC<InteractiveCircuitSvgProps> = ({
  type,
  vIn,
  vcc,
  rbKohm,
  rcOhm,
  ibUa,
  icMa,
  vce,
  vbe,
  region,
  isLedCircuit = false,
  probeTarget,
}) => {
  const isConducting = region !== 'cutoff' && icMa > 0.05;
  const ledBrightness = Math.min(1, icMa / 15);
  const isNpn = type === 'NPN';

  return (
    <div className="bg-[var(--bg-bench)] text-slate-100 border border-[var(--border-bench)] rounded-md overflow-hidden">
      <div className="px-4 py-2 border-b border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
        <span>
          SCHEMATIC BENCH // {type} {isLedCircuit ? 'LED DRIVER' : 'COMMON EMITTER'}
        </span>
        <span className={isConducting ? 'text-emerald-400' : 'text-slate-400'}>
          {isConducting ? 'CURRENT ACTIVE' : 'IDLE / CUT-OFF'}
        </span>
      </div>

      <div className="p-3 sm:p-4 lab-grid-dark">
        <svg viewBox="0 0 680 340" className="w-full h-auto select-none">
          <defs>
            <marker id="wire-arrow" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto">
              <path d="M0,0 L0,6 L6,3 z" fill="#ff5a1f" />
            </marker>
          </defs>

          {/* VCC Supply Rail at Top (x=395) */}
          <line x1="395" y1="34" x2="395" y2="56" stroke="#e2e8f0" strokeWidth="2.5" />
          <circle cx="395" cy="28" r="5" fill="#ff5a1f" />
          <text x="410" y="32" fill="#ff5a1f" fontSize="12" fontFamily="IBM Plex Mono" fontWeight="bold">
            +VCC = {vcc.toFixed(1)} V
          </text>

          {/* Optional LED in Collector Branch */}
          {isLedCircuit ? (
            <g transform="translate(395, 56)">
              <line x1="0" y1="0" x2="0" y2="10" stroke="#cbd5e1" strokeWidth="2" />
              {ledBrightness > 0.02 && (
                <circle
                  cx="0"
                  cy="21"
                  r={16 + ledBrightness * 12}
                  fill="#ff5a1f"
                  fillOpacity={ledBrightness * 0.35}
                />
              )}
              <polygon
                points="-10,10 10,10 0,30"
                fill={ledBrightness > 0.05 ? '#ff5a1f' : '#334155'}
                stroke="#e2e8f0"
                strokeWidth="1.5"
              />
              <line x1="-10" y1="30" x2="10" y2="30" stroke="#e2e8f0" strokeWidth="2" />
              {ledBrightness > 0.05 && (
                <g stroke="#fbbf24" strokeWidth="1.5">
                  <line x1="14" y1="14" x2="24" y2="6" />
                  <line x1="16" y1="22" x2="26" y2="14" />
                </g>
              )}
              <text x="32" y="24" fill="#fdba74" fontSize="10.5" fontFamily="IBM Plex Mono">
                LED ({icMa.toFixed(1)} mA)
              </text>
              <line x1="0" y1="30" x2="0" y2="46" stroke="#cbd5e1" strokeWidth="2" />
            </g>
          ) : (
            <line x1="395" y1="56" x2="395" y2="102" stroke="#cbd5e1" strokeWidth="2" />
          )}

          {/* Collector Resistor RC (y=102..150) */}
          <g transform="translate(395, 102)">
            <rect
              x="-10"
              y="0"
              width="20"
              height="48"
              rx="2"
              fill="#1e293b"
              stroke={probeTarget === 'VRC' ? '#ff5a1f' : '#94a3b8'}
              strokeWidth="2"
            />
            <text x="20" y="20" fill="#e2e8f0" fontSize="11" fontFamily="IBM Plex Mono">
              RC = {rcOhm} Ω
            </text>
            <text x="20" y="37" fill="#10b981" fontSize="10.5" fontFamily="IBM Plex Mono">
              IC = {icMa.toFixed(2)} mA
            </text>
          </g>

          {/* Wire RC -> Collector (y=150..188) */}
          <line x1="395" y1="150" x2="395" y2="188" stroke="#cbd5e1" strokeWidth="2" />

          {/* Input Voltage Source Vin (Centered cleanly at x=100, top wire at y=210!) */}
          <g transform="translate(100, 210)">
            {/* Wire up to Base bus y=210 */}
            <line x1="0" y1="0" x2="0" y2="18" stroke="#cbd5e1" strokeWidth="2" />
            <circle cx="0" cy="40" r="22" fill="#181c23" stroke="#63a4d1" strokeWidth="2" />
            <text x="0" y="34" textAnchor="middle" fill="#63a4d1" fontSize="12" fontFamily="IBM Plex Mono">
              +
            </text>
            <text x="0" y="54" textAnchor="middle" fill="#94a3b8" fontSize="12" fontFamily="IBM Plex Mono">
              −
            </text>
            <text x="-32" y="38" textAnchor="end" fill="#63a4d1" fontSize="11" fontFamily="IBM Plex Mono" fontWeight="bold">
              Vin
            </text>
            <text x="-32" y="53" textAnchor="end" fill="#cbd5e1" fontSize="10.5" fontFamily="IBM Plex Mono">
              {vIn.toFixed(1)} V
            </text>
            {/* Wire down to Ground Rail y=288 */}
            <line x1="0" y1="62" x2="0" y2="78" stroke="#cbd5e1" strokeWidth="2" />
          </g>

          {/* Horizontal Base Bus along y=210 */}
          <line x1="100" y1="210" x2="178" y2="210" stroke="#cbd5e1" strokeWidth="2" />

          {/* Base Resistor RB (x=178..252, y=200..220) */}
          <g transform="translate(178, 200)">
            <rect x="0" y="0" width="74" height="20" rx="2" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
            <text x="37" y="-8" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontFamily="IBM Plex Mono">
              RB = {rbKohm} kΩ
            </text>
            <text x="37" y="36" textAnchor="middle" fill="#63a4d1" fontSize="10.5" fontFamily="IBM Plex Mono">
              IB = {ibUa.toFixed(1)} µA
            </text>
          </g>

          {/* Straight Wire RB -> Transistor Base Bar (x=252..358, y=210) */}
          <line x1="252" y1="210" x2="358" y2="210" stroke="#cbd5e1" strokeWidth="2" />

          {/* Transistor Symbol Centered at (370, 210) */}
          <g transform="translate(370, 210)">
            <circle
              cx="0"
              cy="0"
              r="34"
              fill="#14171c"
              stroke={isConducting ? '#10b981' : '#64748b'}
              strokeWidth="2"
            />
            {/* Base Bar */}
            <line x1="-12" y1="-18" x2="-12" y2="18" stroke="#e2e8f0" strokeWidth="4" />
            {/* Collector Arm */}
            <line x1="-12" y1="-8" x2="25" y2="-22" stroke="#e2e8f0" strokeWidth="2.5" />
            {/* Emitter Arm */}
            <line x1="-12" y1="8" x2="25" y2="22" stroke="#e2e8f0" strokeWidth="2.5" />

            {/* Arrow on Emitter */}
            {isNpn ? (
              <polygon points="10,19 23,21 15,11" fill="#ff5a1f" />
            ) : (
              <polygon points="-2,14 10,13 3,23" fill="#63a4d1" />
            )}

            {/* Cleanly placed Terminal Labels */}
            <text x="-44" y="-8" textAnchor="end" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono" fontWeight="bold">
              B
            </text>
            <text x="34" y="-12" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono" fontWeight="bold">
              C
            </text>
            <text x="34" y="26" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono" fontWeight="bold">
              E
            </text>
          </g>

          {/* Emitter -> Ground Rail (x=395, y=232..288) */}
          <line x1="395" y1="232" x2="395" y2="288" stroke="#cbd5e1" strokeWidth="2" />

          {/* Ground Rail */}
          <line x1="100" y1="288" x2="395" y2="288" stroke="#64748b" strokeWidth="2" />
          <g transform="translate(248, 288)">
            <line x1="0" y1="0" x2="0" y2="12" stroke="#94a3b8" strokeWidth="2" />
            <line x1="-14" y1="12" x2="14" y2="12" stroke="#94a3b8" strokeWidth="2" />
            <line x1="-9" y1="18" x2="9" y2="18" stroke="#94a3b8" strokeWidth="2" />
            <line x1="-4" y1="24" x2="4" y2="24" stroke="#94a3b8" strokeWidth="2" />
            <text x="20" y="18" fill="#94a3b8" fontSize="10" fontFamily="IBM Plex Mono">
              GND (0.0 V)
            </text>
          </g>

          {/* Output Node Probe & Multimeter Card — Tapped cleanly at y=166 above Transistor Circle */}
          <line x1="395" y1="166" x2="490" y2="166" stroke="#ff5a1f" strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx="395" cy="166" r="4" fill="#ff5a1f" />
          <g transform="translate(490, 136)">
            <rect x="0" y="0" width="168" height="64" rx="4" fill="#181c23" stroke="#ff5a1f" strokeWidth="1.5" />
            <text x="12" y="20" fill="#94a3b8" fontSize="10" fontFamily="IBM Plex Mono">
              DMM PROBE [{probeTarget}]
            </text>
            <text x="12" y="47" fill="#ff5a1f" fontSize="19" fontFamily="IBM Plex Mono" fontWeight="bold">
              {probeTarget === 'VCE' && `${vce.toFixed(2)} V`}
              {probeTarget === 'VBE' && `${vbe.toFixed(2)} V`}
              {probeTarget === 'IC' && `${icMa.toFixed(2)} mA`}
              {probeTarget === 'IB' && `${ibUa.toFixed(1)} µA`}
              {probeTarget === 'VRC' && `${(vcc - vce).toFixed(2)} V`}
            </text>
          </g>

          {/* Active Current Flow Indicators */}
          {isConducting && (
            <>
              <line
                x1="274"
                y1="201"
                x2="322"
                y2="201"
                stroke="#63a4d1"
                strokeWidth="1.5"
                markerEnd="url(#wire-arrow)"
              />
              <line
                x1="378"
                y1="112"
                x2="378"
                y2="142"
                stroke="#10b981"
                strokeWidth="1.5"
                markerEnd="url(#wire-arrow)"
              />
            </>
          )}
        </svg>
      </div>
    </div>
  );
};
