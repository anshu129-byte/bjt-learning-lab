import React from 'react';
import { LearningLesson } from '../../types/bjt';

export const LessonDiagram: React.FC<{ kind: LearningLesson['diagramType'] }> = ({ kind }) => {
  return (
    <div className="bg-[var(--bg-bench)] text-slate-100 border border-[var(--border-bench)] rounded-md overflow-hidden">
      <div className="px-3.5 py-2 border-b border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
        <span>TECHNICAL DIAGRAM // {kind.toUpperCase()}</span>
        <span>SCALE: CONCEPTUAL</span>
      </div>
      <div className="p-4 lab-grid-dark flex items-center justify-center min-h-[260px]">
        {renderDiagramSvg(kind)}
      </div>
    </div>
  );
};

function renderDiagramSvg(kind: LearningLesson['diagramType']) {
  switch (kind) {
    case 'intro-switch-amp':
      return (
        <svg viewBox="0 0 600 230" className="w-full max-w-2xl h-auto">
          {/* Left: Switch Mode */}
          <rect x="16" y="16" width="272" height="198" rx="4" fill="#181c23" stroke="#2c3340" />
          <text x="32" y="38" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono" fontWeight="bold">
            MODE A: ELECTRONIC SWITCH
          </text>
          <path d="M68 82 H120" stroke="#5a92ff" strokeWidth="2.5" />
          <path d="M180 82 H234" stroke="#42d7f5" strokeWidth="2.5" />
          <line x1="120" y1="82" x2="174" y2="56" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="120" cy="82" r="4" fill="#e2e8f0" />
          <circle cx="180" cy="82" r="4" fill="#e2e8f0" />
          <text x="152" y="124" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontFamily="IBM Plex Sans">
            Cut-off (OPEN) ↔ Saturation (CLOSED)
          </text>
          <text x="152" y="146" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="IBM Plex Mono">
            IB = 0 → OFF  |  IB &gt; IC(sat)/β → ON
          </text>
          <rect x="36" y="166" width="106" height="24" rx="3" fill="#ef4444" fillOpacity="0.14" stroke="#ef4444" />
          <text x="89" y="182" textAnchor="middle" fill="#fca5a5" fontSize="10" fontFamily="IBM Plex Mono">
            OFF: VCE ≈ VCC
          </text>
          <rect x="160" y="166" width="108" height="24" rx="3" fill="#10b981" fillOpacity="0.14" stroke="#10b981" />
          <text x="214" y="182" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontFamily="IBM Plex Mono">
            ON: VCE ≈ 0.2 V
          </text>

          {/* Right: Amplifier Mode */}
          <rect x="312" y="16" width="272" height="198" rx="4" fill="#181c23" stroke="#2c3340" />
          <text x="328" y="38" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono" fontWeight="bold">
            MODE B: LINEAR AMPLIFIER
          </text>
          <path d="M332 98 Q345 80 358 98 T384 98" fill="none" stroke="#42d7f5" strokeWidth="2" />
          <text x="358" y="132" textAnchor="middle" fill="#42d7f5" fontSize="10" fontFamily="IBM Plex Mono">
            ΔIB (µA)
          </text>
          <polygon points="416,70 416,126 468,98" fill="#14171c" stroke="#42d7f5" strokeWidth="2" />
          <text x="434" y="102" textAnchor="middle" fill="#42d7f5" fontSize="11" fontFamily="IBM Plex Mono" fontWeight="bold">
            β×
          </text>
          <path d="M492 98 Q505 48 518 98 T544 98" fill="none" stroke="#10b981" strokeWidth="2.5" />
          <text x="518" y="146" textAnchor="middle" fill="#10b981" fontSize="10" fontFamily="IBM Plex Mono">
            ΔIC = β·ΔIB (mA)
          </text>
          <rect x="336" y="166" width="224" height="24" rx="3" fill="#5a92ff" fillOpacity="0.16" stroke="#5a92ff" />
          <text x="448" y="182" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="IBM Plex Mono">
            Biased in Forward Active Region
          </text>
        </svg>
      );

    case 'bipolar-carriers':
      return (
        <svg viewBox="0 0 600 230" className="w-full max-w-2xl h-auto">
          {/* Semiconductor blocks */}
          <rect x="30" y="24" width="160" height="132" fill="#172e4d" stroke="#64748b" strokeWidth="1.5" />
          <rect x="190" y="24" width="130" height="132" fill="#421922" stroke="#64748b" strokeWidth="1.5" />
          <rect x="320" y="24" width="250" height="132" fill="#132640" stroke="#64748b" strokeWidth="1.5" />

          {/* Header labels safely in top band */}
          <text x="110" y="48" textAnchor="middle" fill="#93c5fd" fontSize="12" fontFamily="IBM Plex Mono" fontWeight="bold">
            N++ EMITTER
          </text>
          <text x="255" y="48" textAnchor="middle" fill="#fca5a5" fontSize="12" fontFamily="IBM Plex Mono" fontWeight="bold">
            P− BASE
          </text>
          <text x="445" y="48" textAnchor="middle" fill="#93c5fd" fontSize="12" fontFamily="IBM Plex Mono" fontWeight="bold">
            N COLLECTOR
          </text>
          <line x1="30" y1="60" x2="570" y2="60" stroke="#475569" strokeWidth="0.75" strokeDasharray="3 3" />

          {/* Electron stream (row y=84) + clear arrow underneath at y=104 */}
          {[75, 135, 220, 285, 370, 445, 515].map((cx, i) => (
            <g key={`e-${i}`} transform={`translate(${cx}, 84)`}>
              <circle r="7" fill="#38bdf8" />
              <text x="0" y="3.5" textAnchor="middle" fill="#082f49" fontSize="10" fontWeight="bold">
                −
              </text>
            </g>
          ))}
          <line x1="75" y1="104" x2="515" y2="104" stroke="#38bdf8" strokeWidth="1.6" strokeDasharray="5 3" />
          <polygon points="515,100 524,104 515,108" fill="#38bdf8" />

          {/* Hole stream (row y=126) + clear arrow underneath at y=144 */}
          {[235, 275].map((cx, i) => (
            <g key={`h-${i}`} transform={`translate(${cx}, 126)`}>
              <circle r="7" fill="#42d7f5" />
              <text x="0" y="3.5" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="bold">
                +
              </text>
            </g>
          ))}
          <line x1="275" y1="143" x2="150" y2="143" stroke="#42d7f5" strokeWidth="1.6" strokeDasharray="5 3" />
          <polygon points="150,139 141,143 150,147" fill="#42d7f5" />

          {/* Clean bottom legend */}
          <rect x="30" y="170" width="540" height="46" rx="4" fill="#181c23" stroke="#2c3340" />
          <circle cx="48" cy="186" r="5" fill="#38bdf8" />
          <text x="60" y="190" fill="#93c5fd" fontSize="10.5" fontFamily="IBM Plex Mono">
            Electrons (−q): Injected from N++ Emitter → diffuse across P− Base → swept to Collector
          </text>
          <circle cx="48" cy="204" r="5" fill="#42d7f5" />
          <text x="60" y="208" fill="#fdba74" fontSize="10.5" fontFamily="IBM Plex Mono">
            Holes (+q): Supplied by Base lead for recombination &amp; small back-injection
          </text>
        </svg>
      );

    case 'npn-vs-pnp-structure':
    case 'terminal-doping':
      return (
        <svg viewBox="0 0 600 230" className="w-full max-w-2xl h-auto">
          {/* NPN block */}
          <text x="24" y="24" fill="#e2e8f0" fontSize="11" fontFamily="IBM Plex Mono" fontWeight="bold">
            NPN PHYSICAL PROPORTIONS &amp; DOPING
          </text>
          <rect x="24" y="34" width="146" height="72" fill="#172e4d" stroke="#60a5fa" strokeWidth="1.5" />
          <rect x="170" y="34" width="76" height="72" fill="#421922" stroke="#f87171" strokeWidth="1.5" />
          <rect x="246" y="34" width="330" height="72" fill="#132640" stroke="#60a5fa" strokeWidth="1.5" />

          <text x="97" y="64" textAnchor="middle" fill="#bfdbfe" fontSize="11.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            N++ EMITTER
          </text>
          <text x="97" y="82" textAnchor="middle" fill="#93c5fd" fontSize="10" fontFamily="IBM Plex Mono">
            Heaviest doping
          </text>

          <text x="208" y="64" textAnchor="middle" fill="#fecaca" fontSize="11.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            P− BASE
          </text>
          <text x="208" y="82" textAnchor="middle" fill="#fca5a5" fontSize="9.5" fontFamily="IBM Plex Mono">
            Ultra-thin
          </text>

          <text x="411" y="64" textAnchor="middle" fill="#bfdbfe" fontSize="11.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            N COLLECTOR (LARGEST AREA)
          </text>
          <text x="411" y="82" textAnchor="middle" fill="#93c5fd" fontSize="10" fontFamily="IBM Plex Mono">
            Moderate doping · High thermal dissipation
          </text>

          {/* PNP block */}
          <text x="24" y="134" fill="#e2e8f0" fontSize="11" fontFamily="IBM Plex Mono" fontWeight="bold">
            PNP COMPLEMENTARY STRUCTURE
          </text>
          <rect x="24" y="144" width="146" height="66" fill="#421922" stroke="#f87171" strokeWidth="1.5" />
          <rect x="170" y="144" width="76" height="66" fill="#172e4d" stroke="#60a5fa" strokeWidth="1.5" />
          <rect x="246" y="144" width="330" height="66" fill="#36141b" stroke="#f87171" strokeWidth="1.5" />

          <text x="97" y="173" textAnchor="middle" fill="#fecaca" fontSize="11.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            P++ EMITTER
          </text>
          <text x="97" y="190" textAnchor="middle" fill="#fca5a5" fontSize="10" fontFamily="IBM Plex Mono">
            Hole injector
          </text>

          <text x="208" y="173" textAnchor="middle" fill="#bfdbfe" fontSize="11.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            N− BASE
          </text>
          <text x="208" y="190" textAnchor="middle" fill="#93c5fd" fontSize="9.5" fontFamily="IBM Plex Mono">
            Lightly doped
          </text>

          <text x="411" y="173" textAnchor="middle" fill="#fecaca" fontSize="11.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            P COLLECTOR (LARGEST AREA)
          </text>
          <text x="411" y="190" textAnchor="middle" fill="#fca5a5" fontSize="10" fontFamily="IBM Plex Mono">
            Hole collector · Largest heat-sinking region
          </text>
        </svg>
      );

    case 'symbols':
      return (
        <svg viewBox="0 0 600 225" className="w-full max-w-2xl h-auto">
          {/* NPN Card */}
          <rect x="24" y="16" width="260" height="194" rx="4" fill="#181c23" stroke="#2c3340" />
          <text x="154" y="38" textAnchor="middle" fill="#42d7f5" fontSize="11.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            NPN ("Not Pointing iN")
          </text>
          <g transform="translate(64, 34)">
            <circle cx="88" cy="86" r="46" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
            <line x1="24" y1="86" x2="70" y2="86" stroke="#e2e8f0" strokeWidth="2.5" />
            <line x1="70" y1="56" x2="70" y2="116" stroke="#e2e8f0" strokeWidth="4" />
            <line x1="70" y1="70" x2="116" y2="44" stroke="#e2e8f0" strokeWidth="2.5" />
            <line x1="116" y1="44" x2="116" y2="24" stroke="#e2e8f0" strokeWidth="2.5" />
            <line x1="70" y1="102" x2="116" y2="128" stroke="#e2e8f0" strokeWidth="2.5" />
            <line x1="116" y1="128" x2="116" y2="148" stroke="#e2e8f0" strokeWidth="2.5" />
            <polygon points="100,119 114,127 107,113" fill="#42d7f5" />
            <text x="10" y="82" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono">
              B
            </text>
            <text x="128" y="38" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono">
              C
            </text>
            <text x="128" y="142" fill="#42d7f5" fontSize="11" fontFamily="IBM Plex Mono">
              E (IE out)
            </text>
          </g>

          {/* PNP Card */}
          <rect x="316" y="16" width="260" height="194" rx="4" fill="#181c23" stroke="#2c3340" />
          <text x="446" y="38" textAnchor="middle" fill="#42d7f5" fontSize="11.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            PNP ("Pointing iN")
          </text>
          <g transform="translate(356, 34)">
            <circle cx="88" cy="86" r="46" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
            <line x1="24" y1="86" x2="70" y2="86" stroke="#e2e8f0" strokeWidth="2.5" />
            <line x1="70" y1="56" x2="70" y2="116" stroke="#e2e8f0" strokeWidth="4" />
            <line x1="70" y1="70" x2="116" y2="44" stroke="#e2e8f0" strokeWidth="2.5" />
            <line x1="116" y1="44" x2="116" y2="24" stroke="#e2e8f0" strokeWidth="2.5" />
            <line x1="70" y1="102" x2="116" y2="128" stroke="#e2e8f0" strokeWidth="2.5" />
            <line x1="116" y1="128" x2="116" y2="148" stroke="#e2e8f0" strokeWidth="2.5" />
            <polygon points="79,65 93,57 87,71" fill="#42d7f5" />
            <text x="10" y="82" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono">
              B
            </text>
            <text x="128" y="38" fill="#42d7f5" fontSize="11" fontFamily="IBM Plex Mono">
              E (IE in)
            </text>
            <text x="128" y="142" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono">
              C
            </text>
          </g>
        </svg>
      );

    case 'npn-operation':
    case 'pnp-operation':
    case 'junction-biasing':
    case 'current-kcl': {
      const isPnp = kind === 'pnp-operation';
      return (
        <svg viewBox="0 0 600 230" className="w-full max-w-2xl h-auto">
          {/* Top Non-Overlapping Junction Bias Pills */}
          <rect x="105" y="14" width="140" height="22" rx="3" fill="#10b981" fillOpacity="0.14" stroke="#10b981" />
          <text x="175" y="29" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontFamily="IBM Plex Mono" fontWeight="bold">
            EB: FORWARD (THIN)
          </text>

          <rect x="295" y="14" width="150" height="22" rx="3" fill="#ef4444" fillOpacity="0.14" stroke="#ef4444" />
          <text x="370" y="29" textAnchor="middle" fill="#fca5a5" fontSize="10" fontFamily="IBM Plex Mono" fontWeight="bold">
            CB: REVERSE (WIDE)
          </text>

          {/* Semiconductor Blocks: Emitter 40..200, Base 200..320, Collector 320..560 */}
          <rect x="40" y="50" width="160" height="106" fill={isPnp ? '#421922' : '#172e4d'} stroke="#64748b" strokeWidth="1.5" />
          <rect x="200" y="50" width="120" height="106" fill={isPnp ? '#172e4d' : '#421922'} stroke="#64748b" strokeWidth="1.5" />
          <rect x="320" y="50" width="240" height="106" fill={isPnp ? '#36141b' : '#132640'} stroke="#64748b" strokeWidth="1.5" />

          {/* Depletion Zones */}
          <rect x="194" y="50" width="12" height="106" fill="#10b981" fillOpacity="0.22" stroke="#10b981" strokeDasharray="3 2" />
          <rect x="304" y="50" width="32" height="106" fill="#ef4444" fillOpacity="0.22" stroke="#ef4444" strokeDasharray="3 2" />

          {/* Region Headers centered */}
          <text x="120" y="76" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontFamily="IBM Plex Mono" fontWeight="bold">
            {isPnp ? 'P++ EMITTER' : 'N++ EMITTER'}
          </text>
          <text x="260" y="76" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontFamily="IBM Plex Mono" fontWeight="bold">
            {isPnp ? 'N− BASE' : 'P− BASE'}
          </text>
          <text x="440" y="76" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontFamily="IBM Plex Mono" fontWeight="bold">
            {isPnp ? 'P COLLECTOR' : 'N COLLECTOR'}
          </text>

          {/* Current flow arrow safely below headers */}
          <line x1="85" y1="120" x2="515" y2="120" stroke="#10b981" strokeWidth="2.5" />
          <polygon points={isPnp ? '515,115 525,120 515,125' : '85,115 75,120 85,125'} fill="#10b981" />
          <text x="300" y="142" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontFamily="IBM Plex Mono">
            {isPnp ? 'CONVENTIONAL CURRENT (E → C)' : 'CONVENTIONAL CURRENT (C → E)'}
          </text>

          {/* Bottom Summary Bar */}
          <rect x="40" y="170" width="520" height="44" rx="4" fill="#181c23" stroke="#2c3340" />
          <text x="300" y="188" textAnchor="middle" fill="#e2e8f0" fontSize="11.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            IE = IB + IC   |   IC ≈ 99% IE   |   IB ≈ 1% IE
          </text>
          <text x="300" y="205" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="IBM Plex Mono">
            {isPnp
              ? 'Majority holes injected from P-Emitter sweep into Collector'
              : 'Majority electrons injected from N-Emitter sweep into Collector'}
          </text>
        </svg>
      );
    }

    case 'config-cb':
    case 'config-ce':
    case 'config-cc':
    case 'config-comparison':
      return (
        <svg viewBox="0 0 600 230" className="w-full max-w-2xl h-auto">
          {[
            {
              x: 16,
              title: 'COMMON BASE (CB)',
              inPin: 'Emitter (In)',
              outPin: 'Collector (Out)',
              line1: 'Ai < 1  |  Av HIGH',
              line2: 'Zin LOW | 0° Phase',
              active: kind === 'config-cb',
            },
            {
              x: 210,
              title: 'COMMON EMITTER (CE)',
              inPin: 'Base (In)',
              outPin: 'Collector (Out)',
              line1: 'Ai = β  |  Av HIGH',
              line2: 'Max Ap  | 180° Inv',
              active: kind === 'config-ce' || kind === 'config-comparison',
            },
            {
              x: 404,
              title: 'COMMON COLLECTOR',
              inPin: 'Base (In)',
              outPin: 'Emitter (Out)',
              line1: 'Ai = β+1 | Av ≈ 1',
              line2: 'Zin HIGH | 0° Buffer',
              active: kind === 'config-cc',
            },
          ].map((c) => (
            <g key={c.title} transform={`translate(${c.x}, 14)`}>
              <rect
                x="0"
                y="0"
                width="180"
                height="200"
                rx="4"
                fill="#181c23"
                stroke={c.active ? '#42d7f5' : '#2c3340'}
                strokeWidth={c.active ? '2' : '1'}
              />
              <text
                x="90"
                y="22"
                textAnchor="middle"
                fill={c.active ? '#42d7f5' : '#cbd5e1'}
                fontSize="10.5"
                fontFamily="IBM Plex Mono"
                fontWeight="bold"
              >
                {c.title}
              </text>
              <circle cx="90" cy="74" r="24" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
              <line x1="76" y1="60" x2="76" y2="88" stroke="#e2e8f0" strokeWidth="2.5" />
              <line x1="76" y1="68" x2="102" y2="54" stroke="#e2e8f0" strokeWidth="1.5" />
              <line x1="76" y1="80" x2="102" y2="94" stroke="#e2e8f0" strokeWidth="1.5" />
              <text x="14" y="122" fill="#93c5fd" fontSize="10" fontFamily="IBM Plex Mono">
                IN : {c.inPin}
              </text>
              <text x="14" y="139" fill="#6ee7b7" fontSize="10" fontFamily="IBM Plex Mono">
                OUT: {c.outPin}
              </text>
              <line x1="12" y1="150" x2="168" y2="150" stroke="#2c3340" strokeWidth="1" />
              <text x="90" y="168" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontFamily="IBM Plex Mono">
                {c.line1}
              </text>
              <text x="90" y="184" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="IBM Plex Mono">
                {c.line2}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'region-cutoff':
    case 'region-active':
    case 'region-saturation':
    case 'region-reverse':
    case 'region-map':
      return (
        <svg viewBox="0 0 600 226" className="w-full max-w-2xl h-auto">
          <text x="24" y="24" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono" fontWeight="bold">
            BJT OPERATING REGION BIAS MATRIX (2×2 JUNCTION SPACE)
          </text>
          {[
            {
              x: 24,
              y: 38,
              title: 'CUT-OFF',
              eb: 'EB: Reverse',
              cb: 'CB: Reverse',
              role: 'Open Switch (IC ≈ 0)',
              color: '#ef4444',
              active: kind === 'region-cutoff',
            },
            {
              x: 308,
              y: 38,
              title: 'REVERSE ACTIVE',
              eb: 'EB: Reverse',
              cb: 'CB: Forward',
              role: 'Inverted Mode (βR ≈ 2–5)',
              color: '#6366f1',
              active: kind === 'region-reverse',
            },
            {
              x: 24,
              y: 130,
              title: 'FORWARD ACTIVE',
              eb: 'EB: Forward',
              cb: 'CB: Reverse',
              role: 'Linear Amp (IC = β·IB)',
              color: '#10b981',
              active: kind === 'region-active' || kind === 'region-map',
            },
            {
              x: 308,
              y: 130,
              title: 'SATURATION',
              eb: 'EB: Forward',
              cb: 'CB: Forward',
              role: 'Closed Switch (VCE ≈ 0.2 V)',
              color: '#f59e0b',
              active: kind === 'region-saturation',
            },
          ].map((box) => (
            <g key={box.title} transform={`translate(${box.x}, ${box.y})`}>
              <rect
                x="0"
                y="0"
                width="268"
                height="80"
                rx="4"
                fill="#181c23"
                stroke={box.active ? box.color : '#2c3340'}
                strokeWidth={box.active ? '2.5' : '1'}
              />
              <circle cx="18" cy="22" r="4.5" fill={box.color} />
              <text x="32" y="26" fill="#f1f5f9" fontSize="12" fontFamily="IBM Plex Mono" fontWeight="bold">
                {box.title}
              </text>
              <text x="18" y="48" fill="#94a3b8" fontSize="10.5" fontFamily="IBM Plex Mono">
                {box.eb}  |  {box.cb}
              </text>
              <text x="18" y="67" fill={box.color} fontSize="10.5" fontFamily="IBM Plex Mono">
                {box.role}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'char-input':
      return (
        <svg viewBox="0 0 600 225" className="w-full max-w-2xl h-auto">
          <line x1="90" y1="184" x2="520" y2="184" stroke="#64748b" strokeWidth="1.5" />
          <line x1="90" y1="24" x2="90" y2="184" stroke="#64748b" strokeWidth="1.5" />
          <text x="524" y="188" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono">
            VBE (V)
          </text>
          <text x="82" y="34" textAnchor="end" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono">
            IB (µA)
          </text>
          {/* Knee line */}
          <line x1="330" y1="30" x2="330" y2="184" stroke="#f59e0b" strokeDasharray="4 3" strokeWidth="1.2" />
          <text x="330" y="202" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="IBM Plex Mono">
            0.70 V (Cut-in Knee)
          </text>
          {/* Exponential Diode Curves */}
          <path d="M90 183 L285 182 Q335 178 360 120 T390 36" fill="none" stroke="#42d7f5" strokeWidth="2.2" />
          <path d="M90 183 L300 182 Q350 178 378 126 T412 42" fill="none" stroke="#42d7f5" strokeWidth="2" />
          <rect x="115" y="42" width="185" height="52" rx="4" fill="#181c23" stroke="#2c3340" />
          <text x="128" y="62" fill="#42d7f5" fontSize="10.5" fontFamily="IBM Plex Mono">
            — VCE = 0 V (Steeper)
          </text>
          <text x="128" y="81" fill="#42d7f5" fontSize="10.5" fontFamily="IBM Plex Mono">
            — VCE = 5 V (Early shift)
          </text>
        </svg>
      );

    case 'char-output':
    case 'gain-alpha-beta':
    case 'dc-load-line':
    case 'numerical-solver':
    default:
      return (
        <svg viewBox="0 0 600 225" className="w-full max-w-2xl h-auto">
          {/* Axes */}
          <line x1="95" y1="184" x2="520" y2="184" stroke="#64748b" strokeWidth="1.5" />
          <line x1="95" y1="24" x2="95" y2="184" stroke="#64748b" strokeWidth="1.5" />
          <text x="526" y="188" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono">
            VCE (V)
          </text>
          <text x="86" y="26" textAnchor="end" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono">
            IC (mA)
          </text>

          {/* Saturation shading */}
          <rect x="95" y="28" width="34" height="156" fill="#f59e0b" fillOpacity="0.12" />
          <text x="112" y="20" textAnchor="middle" fill="#fbbf24" fontSize="9.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            SAT
          </text>

          {/* Characteristic curves */}
          {[152, 124, 96, 68].map((yVal, idx) => (
            <path
              key={idx}
              d={`M95 184 Q108 ${yVal + 4} 130 ${yVal} L495 ${yVal - 8}`}
              fill="none"
              stroke="#42d7f5"
              strokeWidth="1.8"
            />
          ))}

          {/* DC Load Line */}
          <line x1="95" y1="42" x2="455" y2="184" stroke="#42d7f5" strokeWidth="2.4" />
          <text x="86" y="46" textAnchor="end" fill="#42d7f5" fontSize="10" fontFamily="IBM Plex Mono" fontWeight="bold">
            VCC/RC
          </text>
          <text x="455" y="202" textAnchor="middle" fill="#42d7f5" fontSize="10" fontFamily="IBM Plex Mono" fontWeight="bold">
            VCC
          </text>

          {/* Q-Point with Clean Leader Callout Pill */}
          <circle cx="268" cy="110" r="5.5" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" />
          <line x1="273" y1="105" x2="318" y2="62" stroke="#10b981" strokeWidth="1.2" strokeDasharray="3 2" />
          <rect x="318" y="38" width="166" height="28" rx="4" fill="#14171c" stroke="#10b981" strokeWidth="1.2" />
          <text x="401" y="56" textAnchor="middle" fill="#6ee7b7" fontSize="10.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            Q-POINT (VCEQ, ICQ)
          </text>
        </svg>
      );
  }
}
