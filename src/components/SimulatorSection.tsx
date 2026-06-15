/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SavingsTarget } from '../types';
import { Calculator, LineChart, TrendingUp, Sparkles } from 'lucide-react';

interface SimulatorSectionProps {
  onTargetChange: (target: SavingsTarget) => void;
  currency: string;
}

export default function SimulatorSection({ onTargetChange, currency }: SimulatorSectionProps) {
  const [income, setIncome] = useState(3500);
  const [savingRate, setSavingRate] = useState(30);
  const [currentSavings, setCurrentSavings] = useState(5000);
  const [growthRate, setGrowthRate] = useState(6);
  const [years, setYears] = useState(5);

  const [hoveredPoint, setHoveredPoint] = useState<{ year: number; value: number } | null>(null);

  // Calculate coordinates and balances
  const monthlyContribution = income * (savingRate / 100);
  const monthlyRate = (growthRate / 100) / 12;

  const getProjectionPoints = () => {
    const points: { year: number; value: number }[] = [{ year: 0, value: currentSavings }];
    let balance = currentSavings;

    for (let y = 1; y <= years; y++) {
      // Compound monthly for accuracy
      for (let m = 0; m < 12; m++) {
        balance = balance * (1 + monthlyRate) + monthlyContribution;
      }
      points.push({ year: y, value: Math.round(balance) });
    }
    return points;
  };

  const points = getProjectionPoints();
  const finalValue = points[points.length - 1].value;
  const totalContributed = currentSavings + (monthlyContribution * 12 * years);
  const compoundInterestEarned = Math.max(0, finalValue - totalContributed);

  // Dynamic state trigger back to parent
  const handleSliderChange = (
    newIncome: number,
    newRate: number,
    newSavings: number,
    newGrowth: number,
    newYears: number
  ) => {
    onTargetChange({
      monthlyIncome: newIncome,
      savingRate: newRate,
      currentSavings: newSavings,
      horizonYears: newYears,
      growthRate: newGrowth
    });
  };

  // Plotting calculations for our custom responsive SVG
  const svgWidth = 500;
  const svgHeight = 200;
  const paddingLeft = 65;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;

  const minVal = 0;
  const maxVal = Math.max(...points.map((p) => p.value)) * 1.05; // 5% extra on top

  const getSvgCoordinates = (year: number, value: number) => {
    const x = paddingLeft + (year / years) * chartWidth;
    let ratio = (value - minVal) / (maxVal - minVal);
    if (isNaN(ratio)) ratio = 0;
    const y = svgHeight - paddingBottom - ratio * chartHeight;
    return { x, y };
  };

  const svgCoordinates = points.map((p) => ({
    ...getSvgCoordinates(p.year, p.value),
    year: p.year,
    value: p.value
  }));

  // Create SVG path string (curved line)
  let pathD = '';
  if (svgCoordinates.length > 0) {
    pathD = `M ${svgCoordinates[0].x} ${svgCoordinates[0].y}`;
    for (let i = 1; i < svgCoordinates.length; i++) {
      const prev = svgCoordinates[i - 1];
      const curr = svgCoordinates[i];
      // Control points for a smooth cubic bezier curve
      const cp1x = prev.x + (curr.x - prev.x) / 2;
      const cp1y = prev.y;
      const cp2x = prev.x + (curr.x - prev.x) / 2;
      const cp2y = curr.y;
      pathD += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${curr.x} ${curr.y}`;
    }
  }

  // Create Area SVG path (shaded region under the curve)
  let areaD = '';
  if (svgCoordinates.length > 0) {
    const startY = svgHeight - paddingBottom;
    areaD = `${pathD} L ${svgCoordinates[svgCoordinates.length - 1].x} ${startY} L ${svgCoordinates[0].x} ${startY} Z`;
  }

  return (
    <div id="calculator-box" className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
        <div>
          <h3 className="font-display font-bold text-lg text-slate-800 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-indigo-600" />
            Cash Horizon & Saving Simulator
          </h3>
          <p className="text-xs text-slate-500">Visualize long term compounding returns based on habits</p>
        </div>
        <div id="monthly-saving-stat" className="text-right">
          <span className="text-[10px] font-bold text-slate-400 block tracking-wider uppercase">Saved Monthly</span>
          <span className="text-sm font-bold font-mono text-emerald-600">
            {currency}{monthlyContribution.toFixed(2)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sliders Control Panel */}
        <div className="lg:col-span-5 space-y-4">
          {/* Slider 1: Monthly Income */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-600">Monthly Post-Tax Income</span>
              <span className="font-mono text-slate-900 font-bold">{currency}{income.toLocaleString()}</span>
            </div>
            <input
              type="range"
              id="slider-income"
              min="1000"
              max="15000"
              step="100"
              value={income}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                setIncome(val);
                handleSliderChange(val, savingRate, currentSavings, growthRate, years);
              }}
              className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

          {/* Slider 2: Saving rate */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-600">Target Saving Percentage</span>
              <span className="font-mono text-indigo-600 font-bold">{savingRate}%</span>
            </div>
            <input
              type="range"
              id="slider-saving-rate"
              min="5"
              max="80"
              step="1"
              value={savingRate}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                setSavingRate(val);
                handleSliderChange(income, val, currentSavings, growthRate, years);
              }}
              className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

          {/* Slider 3: Current nest-egg */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-600">Starting Savings / Nest-Egg</span>
              <span className="font-mono text-slate-900 font-bold">{currency}{currentSavings.toLocaleString()}</span>
            </div>
            <input
              type="range"
              id="slider-savings"
              min="0"
              max="100000"
              step="500"
              value={currentSavings}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                setCurrentSavings(val);
                handleSliderChange(income, savingRate, val, growthRate, years);
              }}
              className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

          {/* Slider 4: Return Rate */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-600">Annual Return / Compound Rate</span>
              <span className="font-mono text-amber-600 font-bold">{growthRate}%</span>
            </div>
            <input
              type="range"
              id="slider-growth-rate"
              min="0"
              max="15"
              step="0.5"
              value={growthRate}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setGrowthRate(val);
                handleSliderChange(income, savingRate, currentSavings, val, years);
              }}
              className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

          {/* Slider 5: Horizon of projection */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-600">Time Horizon</span>
              <span className="font-mono text-slate-950 font-bold">{years} Years</span>
            </div>
            <input
              type="range"
              id="slider-years"
              min="1"
              max="10"
              step="1"
              value={years}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                setYears(val);
                handleSliderChange(income, savingRate, currentSavings, growthRate, val);
              }}
              className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>
        </div>

        {/* Dynamic Graphic Visualizer */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
          <div className="bg-slate-50 p-4 border border-slate-100 rounded-2xl flex-1 relative flex flex-col justify-between">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] font-extrabold text-slate-400 tracking-wider uppercase flex items-center gap-1">
                <LineChart className="w-3.5 h-3.5 text-indigo-600" />
                Savings Growth Path
              </span>
              <span id="interest-earned-badge" className="text-[10px] bg-amber-50 text-amber-700 font-semibold px-2 py-0.5 rounded-sm border border-amber-100 text-right">
                Interest: +{currency}{compoundInterestEarned.toLocaleString()}
              </span>
            </div>

            {/* Custom SVG Drawing */}
            <div className="relative flex-1 w-full flex items-center justify-center">
              <svg
                id="growth-svg"
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="w-full h-full max-h-[160px] overflow-visible"
              >
                {/* Horizontal grid lines */}
                {[0, 0.5, 1].map((ratio, idx) => {
                  const yVal = paddingTop + ratio * chartHeight;
                  const valueRepresented = maxVal - ratio * (maxVal - minVal);
                  return (
                    <g key={idx}>
                      <line
                        x1={paddingLeft}
                        y1={yVal}
                        x2={svgWidth - paddingRight}
                        y2={yVal}
                        stroke="#e2e8f0"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={paddingLeft - 8}
                        y={yVal + 3}
                        textAnchor="end"
                        className="fill-slate-400 font-mono text-[9px] font-semibold"
                      >
                        {currency}
                        {Math.round(valueRepresented) >= 1000
                          ? (valueRepresented / 1000).toFixed(0) + 'k'
                          : Math.round(valueRepresented)}
                      </text>
                    </g>
                  );
                })}

                {/* Shaded Area underneath */}
                <path d={areaD} fill="url(#indigo-gradient)" opacity="0.12" />

                {/* The main smooth line */}
                <path
                  d={pathD}
                  fill="none"
                  stroke="#4f46e5"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                {/* Vertical guides and interactive anchor dots */}
                {svgCoordinates.map((coord, idx) => (
                  <g key={idx}>
                    {/* Tick tags on bottom x-axis */}
                    <text
                      x={coord.x}
                      y={svgHeight - 12}
                      textAnchor="middle"
                      className="fill-slate-500 font-mono text-[9px] font-bold"
                    >
                      Y{coord.year}
                    </text>

                    {/* Node Circle */}
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r={hoveredPoint?.year === coord.year ? 7 : 4.5}
                      className={`${
                        hoveredPoint?.year === coord.year
                          ? 'fill-amber-500 stroke-white'
                          : 'fill-indigo-600 stroke-white'
                      } stroke-2 cursor-pointer transition-all duration-150`}
                      onMouseEnter={() => setHoveredPoint({ year: coord.year, value: coord.value })}
                      onMouseLeave={() => setHoveredPoint(null)}
                    />
                  </g>
                ))}

                {/* Gradient Definitions */}
                <defs>
                  <linearGradient id="indigo-gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4f46e5" />
                    <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Float popover if node point is hovered */}
              {hoveredPoint && (
                <div
                  id="chart-tooltip"
                  className="absolute bg-slate-900 text-white rounded-lg px-2.5 py-1.5 text-xs shadow-lg border border-slate-800 -translate-y-12 pointer-events-none font-mono text-center flex flex-col"
                  style={{
                    left: `${(hoveredPoint.year / years) * 72 + 15}%`
                  }}
                >
                  <span className="text-[9px] text-slate-400 font-sans font-bold">Year {hoveredPoint.year} Projection</span>
                  <span className="font-bold text-amber-400">
                    {currency}
                    {hoveredPoint.value.toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            {/* Simulated Outcomes Metrics */}
            <div className="grid grid-cols-2 gap-4 mt-2 border-t border-slate-100 pt-3">
              <div>
                <span className="text-[9px] font-extrabold text-slate-400 block uppercase tracking-wider">Total Saved Capital</span>
                <span className="text-lg font-extrabold font-mono text-slate-800">
                  {currency}
                  {finalValue.toLocaleString()}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[9px] font-extrabold text-slate-400 block uppercase tracking-wider flex items-center justify-end gap-1">
                  <TrendingUp className="w-3 h-3 text-emerald-500" />
                  Compounding Gain
                </span>
                <span className="text-lg font-extrabold font-mono text-emerald-600">
                  +{((compoundInterestEarned / totalContributed) * 100 || 0).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>

          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3.5 flex items-start gap-2.5">
            <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <p className="text-[11px] sm:text-xs text-indigo-800 leading-relaxed font-sans">
              <strong>The Compound Hack:</strong> Saving <span className="font-semibold font-mono">{currency}{monthlyContribution.toFixed(0)}/mo</span> at <span className="font-semibold">{growthRate}%</span> annual return turns <span className="font-semibold font-mono">{currency}{currentSavings.toLocaleString()}</span> into <span className="font-semibold font-mono">{currency}{finalValue.toLocaleString()}</span> inside <span className="font-semibold">{years} years</span>. Tweak the slider budgets directly to compound more baseline cash flows!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
