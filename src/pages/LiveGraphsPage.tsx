import React, { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  generateInputCharacteristics,
  generateOutputCharacteristics,
  solveGraphOperatingPoint,
  solveCommonEmitterCircuit,
} from '../simulation/bjtModel';
import { TransistorType } from '../types/bjt';
import {
  MeterReadout,
  PageHeader,
  PanelHeader,
  RegionBadge,
} from '../components/ui/InstrumentPanel';

const IB_CURVES = [20, 40, 60, 80, 100];

export const LiveGraphsPage: React.FC = () => {
  const [type, setType] = useState<TransistorType>('NPN');
  const [betaF, setBetaF] = useState(100);
  const [vcc, setVcc] = useState(12);
  const [rcOhm, setRcOhm] = useState(1000);
  const [rbKohm, setRbKohm] = useState(100);
  const [vIn, setVIn] = useState(6.7);

  const circuitDrive = useMemo(
    () => solveCommonEmitterCircuit({ type, vIn, vcc, rbKohm, rcOhm, beta: betaF }),
    [type, vIn, vcc, rbKohm, rcOhm, betaF]
  );

  const inputData = useMemo(
    () => generateInputCharacteristics(type, betaF),
    [type, betaF]
  );

  const outputCurveCurrents = useMemo(
    () => [...IB_CURVES, circuitDrive.ibUa].filter((ib, index, all) =>
      all.findIndex((candidate) => Math.abs(candidate - ib) < 1e-9) === index
    ),
    [circuitDrive.ibUa]
  );

  const outputData = useMemo(
    () => generateOutputCharacteristics(type, betaF, outputCurveCurrents, vcc, rcOhm),
    [type, betaF, outputCurveCurrents, vcc, rcOhm]
  );

  const qPoint = useMemo(
    () =>
      solveGraphOperatingPoint({
        type,
        betaF,
        ibUa: circuitDrive.ibUa,
        vcc,
        rcOhm,
        characteristic: outputData,
      }),
    [type, betaF, circuitDrive.ibUa, vcc, rcOhm, outputData]
  );

  const qCurveAlreadyShown = IB_CURVES.some(
    (ib) => Math.abs(ib - circuitDrive.ibUa) < 1e-9
  );

  const curveColors = ['#64748b', '#4e8ab5', '#5a92ff', '#10b981', '#8b5cf6'];

  return (
    <div className="space-y-8">
      <PageHeader
        code="PLOT-01 · Characteristic Analyzer"
        title="Live Graph Laboratory"
        subtitle="Inspect Common-Emitter input and output characteristic families, Q-point movement, and the dynamic DC load line."
        status={qPoint ? <RegionBadge region={qPoint.region} /> : <span className="lab-label">No load-line intersection</span>}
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

      {/* Circuit & Q-Point Control Strip */}
      <section className="lab-card p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        <div className="space-y-2">
          <div className="flex justify-between items-center text-sm font-medium">
            <span>Input Bias Vin</span>
            <span className="lab-reading text-[#42d7f5]">{vIn.toFixed(1)} V</span>
          </div>
          <input
            type="range"
            min={0}
            max={12}
            step={0.1}
            value={vIn}
            onChange={(e) => setVIn(Number(e.target.value))}
            className="lab-slider w-full"
          />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center text-sm font-medium">
            <span>Supply VCC</span>
            <span className="lab-reading text-[#5a92ff] dark:text-[#42d7f5]">
              {vcc.toFixed(1)} V
            </span>
          </div>
          <input
            type="range"
            min={4}
            max={15}
            step={0.5}
            value={vcc}
            onChange={(e) => setVcc(Number(e.target.value))}
            className="lab-slider w-full"
          />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center text-sm font-medium">
            <span>Base Resistor RB</span>
            <span className="lab-reading">{rbKohm} kΩ</span>
          </div>
          <input
            type="range"
            min={10}
            max={300}
            step={5}
            value={rbKohm}
            onChange={(e) => setRbKohm(Number(e.target.value))}
            className="lab-slider w-full"
          />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center text-sm font-medium">
            <span>Collector RC</span>
            <span className="lab-reading">{rcOhm} Ω</span>
          </div>
          <input
            type="range"
            min={200}
            max={3000}
            step={50}
            value={rcOhm}
            onChange={(e) => setRcOhm(Number(e.target.value))}
            className="lab-slider w-full"
          />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center text-sm font-medium">
            <span>Current Gain β</span>
            <span className="lab-reading">{betaF}</span>
          </div>
          <input
            type="range"
            min={50}
            max={250}
            step={5}
            value={betaF}
            onChange={(e) => setBetaF(Number(e.target.value))}
            className="lab-slider w-full"
          />
        </div>
      </section>

      {/* Live Q-point Readouts */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <MeterReadout label="Q-Point IB" value={qPoint?.ibUa.toFixed(1) ?? '—'} unit="µA" accent="blue" />
        <MeterReadout label="Q-Point ICQ" value={qPoint?.icMa.toFixed(2) ?? '—'} unit="mA" accent="emerald" />
        <MeterReadout label="Q-Point VCEQ" value={qPoint?.vce.toFixed(2) ?? '—'} unit="V" accent="orange" />
        <MeterReadout label="Sat Limit IC(sat)" value={Math.max(0, ((vcc - 0.2) / rcOhm) * 1000).toFixed(2)} unit="mA" />
        <MeterReadout label="Cut-off VCE(max)" value={vcc.toFixed(1)} unit="V" />
      </div>

      {/* Two Main Characteristic Graphs */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Output Characteristics + DC Load Line */}
        <section className="lab-card min-w-0">
          <PanelHeader
            code="PLOT-01"
            title={`Output Characteristics (IC vs |VCE|) & DC Load Line (${type})`}
            subtitle="Family of IB curves with live load line intersection (Q-point)"
          />
          <div className="p-4 sm:p-5 h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={outputData} margin={{ top: 8, right: 20, bottom: 26, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                <XAxis
                  dataKey="v"
                  type="number"
                  domain={[0, Math.max(12, vcc)]}
                  tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                  label={{
                    value: type === 'NPN' ? 'VCE (V)' : '|VCE| (V)',
                    position: 'insideBottom',
                    offset: -14,
                    fill: 'var(--text-secondary)',
                    fontSize: 11,
                  }}
                />
                <YAxis
                  width={48}
                  tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                  label={{
                    value: 'IC (mA)',
                    angle: -90,
                    position: 'insideLeft',
                    fill: 'var(--text-secondary)',
                    fontSize: 11,
                  }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111419',
                    border: '1px solid #2a313d',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: '#f1f5f9',
                    fontFamily: 'IBM Plex Mono',
                  }}
                />
                <Legend verticalAlign="top" height={38} wrapperStyle={{ fontSize: '11px' }} />

                {IB_CURVES.map((ib, idx) => (
                  <Line
                    key={ib}
                    type="linear"
                    dataKey={`ib_${ib}`}
                    name={`IB = ${ib} µA`}
                    stroke={curveColors[idx % curveColors.length]}
                    strokeWidth={1.8}
                    dot={false}
                    isAnimationActive={false}
                  />
                ))}

                {!qCurveAlreadyShown && (
                  <Line
                    type="linear"
                    dataKey={`ib_${circuitDrive.ibUa}`}
                    name={`Q-point drive IB = ${circuitDrive.ibUa.toFixed(1)} µA`}
                    stroke="#10b981"
                    strokeWidth={2}
                    strokeDasharray="4 2"
                    dot={false}
                    isAnimationActive={false}
                  />
                )}

                <Line
                  type="linear"
                  dataKey="loadLine"
                  name={`DC Load Line (RC=${rcOhm}Ω)`}
                  stroke="#42d7f5"
                  strokeWidth={2.4}
                  strokeDasharray="6 3"
                  dot={false}
                  isAnimationActive={false}
                />

                <ReferenceLine x={0.35} stroke="#f59e0b" strokeDasharray="3 3" />

                {qPoint && (
                  <ReferenceDot
                    x={qPoint.vce}
                    y={qPoint.icMa}
                    r={6}
                    fill="#10b981"
                    stroke="#ffffff"
                    strokeWidth={2}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="px-5 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-mono text-[var(--text-secondary)] flex flex-wrap justify-between gap-2">
            <span>
              {qPoint
                ? `Green marker = Live Q-Point (${qPoint.vce.toFixed(2)} V, ${qPoint.icMa.toFixed(2)} mA)`
                : 'No intersection found within the generated characteristic range.'}
            </span>
            <span>Dashed orange = DC Load Line (Slope = −1/{rcOhm} Ω)</span>
          </div>
        </section>

        {/* Input Characteristics */}
        <section className="lab-card min-w-0">
          <PanelHeader
            code="PLOT-02"
            title={`Input Characteristics (IB vs |VBE|) (${type})`}
            subtitle="Exponential base-emitter diode behavior across VCE levels"
          />
          <div className="p-4 sm:p-5 h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={inputData} margin={{ top: 8, right: 20, bottom: 26, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" />
                <XAxis
                  dataKey="v"
                  type="number"
                  domain={[0, 0.95]}
                  tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                  label={{
                    value: type === 'NPN' ? 'VBE (V)' : '|VBE| (V)',
                    position: 'insideBottom',
                    offset: -14,
                    fill: 'var(--text-secondary)',
                    fontSize: 11,
                  }}
                />
                <YAxis
                  width={52}
                  tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                  label={{
                    value: 'IB (µA)',
                    angle: -90,
                    position: 'insideLeft',
                    fill: 'var(--text-secondary)',
                    fontSize: 11,
                  }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#111419',
                    border: '1px solid #2a313d',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: '#f1f5f9',
                    fontFamily: 'IBM Plex Mono',
                  }}
                />
                <Legend verticalAlign="top" height={38} wrapperStyle={{ fontSize: '11px' }} />

                <Line
                  type="monotone"
                  dataKey="vce_0"
                  name="VCE = 0 V"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="vce_1"
                  name="VCE = 1 V"
                  stroke="#5a92ff"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="vce_5"
                  name="VCE = 5 V"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="vce_10"
                  name="VCE = 10 V"
                  stroke="#42d7f5"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
                <ReferenceLine x={0.7} stroke="#94a3b8" strokeDasharray="3 3" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="px-5 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] text-xs font-mono text-[var(--text-secondary)] flex flex-wrap justify-between gap-2">
            <span>Cut-in knee ≈ 0.65–0.70 V (Silicon Base-Emitter)</span>
            <span>Higher VCE shifts curve slightly right via Early effect</span>
          </div>
        </section>
      </div>
    </div>
  );
};
