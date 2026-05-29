"use client";

import { useState, useEffect } from "react";
import { getAnalyticsData, getStrengthHistory } from "@/app/actions";
import { BarChart3, Trophy, Calculator, TrendingUp } from "lucide-react";

// 1RM Formulas
function calcEpley(weight: number, reps: number) { return reps === 1 ? weight : Math.round(weight * (1 + reps / 30) * 10) / 10; }
function calcBrzycki(weight: number, reps: number) { return reps === 1 ? weight : Math.round(weight / (1.0278 - 0.0278 * reps) * 10) / 10; }
function calcLander(weight: number, reps: number) { return reps === 1 ? weight : Math.round(100 * weight / (101.3 - 2.67123 * reps) * 10) / 10; }

const FORMULAS: Record<string, (w: number, r: number) => number> = {
  Epley: calcEpley, Brzycki: calcBrzycki, Lander: calcLander,
};

const PCT_STEPS = [100, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50];

export default function AnalyticsPage() {
  const [prMap, setPrMap] = useState<Record<string, { weightKg: number; reps: number; date: string }>>({});
  const [history, setHistory] = useState<{ name: string; completedAt: Date | null; totalVolume: number; totalSets: number; durationMinutes: number }[]>([]);
  const [exercises, setExercises] = useState<{ id: number; name: string; category: string }[]>([]);
  const [selectedEx, setSelectedEx] = useState<string>("Barbell Bench Press");
  const [strengthData, setStrengthData] = useState<{ date: string; e1rm: number }[]>([]);
  const [formula, setFormula] = useState<keyof typeof FORMULAS>("Epley");
  const [calcWeight, setCalcWeight] = useState(100);
  const [calcReps, setCalcReps] = useState(5);
  const [loading, setLoading] = useState(true);

  // Single consolidated fetch on mount (fixes: was 3 separate round-trips)
  useEffect(() => {
    getAnalyticsData().then(({ prMap, history, allExercises }) => {
      setPrMap(prMap);
      setHistory(history);
      setExercises(allExercises);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!selectedEx) return;
    getStrengthHistory(selectedEx).then(setStrengthData);
  }, [selectedEx]);

  const e1rm = FORMULAS[formula](calcWeight, calcReps);
  const pctTable = PCT_STEPS.map(pct => ({ pct, weight: Math.round(e1rm * pct / 100 * 4) / 4 }));

  const chartMax = strengthData.length > 0 ? Math.max(...strengthData.map(d => d.e1rm)) + 5 : 100;
  const chartMin = strengthData.length > 0 ? Math.max(0, Math.min(...strengthData.map(d => d.e1rm)) - 5) : 0;
  const chartRange = chartMax - chartMin || 1;

  const weekVols: number[] = [];
  for (let i = 7; i >= 0; i--) {
    const from = new Date(); from.setDate(from.getDate() - i * 7);
    const to = new Date(); to.setDate(to.getDate() - (i - 1) * 7);
    const vol = history.filter(s => s.completedAt && new Date(s.completedAt) >= from && new Date(s.completedAt) < to).reduce((sum, s) => sum + s.totalVolume, 0);
    weekVols.push(Math.round(vol));
  }
  const maxVol = Math.max(...weekVols, 1);

  if (loading) return <div className="p-8 font-black text-xl uppercase text-center">Loading Analytics...</div>;

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 bg-grid min-h-screen">
      <div className="neo-card p-5 md:p-7">
        <div className="flex items-center gap-3">
          <div className="bg-[#C4B5FD] border-4 border-black p-3" style={{ boxShadow: "3px 3px 0px 0px #000" }}>
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Analytics</h1>
            <p className="text-xs font-bold uppercase tracking-widest text-black/50 mt-0.5">1RM · Personal Records · Strength Graphs</p>
          </div>
        </div>
      </div>

      {/* 1RM Calculator + Percentage Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="neo-card">
          <div className="flex items-center gap-2 p-4 border-b-4 border-black bg-[#FFD93D]">
            <Calculator className="w-5 h-5" />
            <h2 className="font-black text-base uppercase">1RM Calculator</h2>
          </div>
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="neo-label">Weight (kg)</label>
                <input type="number" step="0.5" min="0" value={calcWeight}
                  onChange={e => setCalcWeight(Number(e.target.value))} className="neo-input text-lg font-black" /></div>
              <div><label className="neo-label">Reps</label>
                <input type="number" min="1" max="30" value={calcReps}
                  onChange={e => setCalcReps(Number(e.target.value))} className="neo-input text-lg font-black" /></div>
            </div>
            <div>
              <label className="neo-label">Formula</label>
              <div className="flex gap-2">
                {Object.keys(FORMULAS).map(f => (
                  <button key={f} onClick={() => setFormula(f)}
                    className={`neo-btn flex-1 py-2 text-xs ${formula === f ? "neo-btn-primary" : "neo-btn-white"}`}>{f}</button>
                ))}
              </div>
            </div>
            <div className="border-4 border-black bg-[#FF6B6B] p-4 text-center" style={{ boxShadow: "4px 4px 0px 0px #000" }}>
              <div className="text-[10px] font-black uppercase tracking-widest text-black/60">Estimated 1RM ({formula})</div>
              <div className="text-5xl font-black mt-1">{e1rm} <span className="text-xl">kg</span></div>
            </div>
          </div>
        </div>

        {/* Percentage Table */}
        <div className="neo-card">
          <div className="flex items-center gap-2 p-4 border-b-4 border-black bg-[#C4B5FD]">
            <TrendingUp className="w-5 h-5" />
            <h2 className="font-black text-base uppercase">% of 1RM Table</h2>
          </div>
          <div className="p-4 space-y-1">
            {pctTable.map(({ pct, weight }) => (
              <div key={pct} className={`flex items-center justify-between border-4 border-black px-3 py-2 ${pct >= 90 ? "bg-[#FF6B6B]" : pct >= 75 ? "bg-[#FFD93D]" : "bg-[#FFFDF5]"}`}
                style={{ boxShadow: "2px 2px 0px 0px #000" }}>
                <span className="font-black text-sm">{pct}%</span>
                <span className="font-black text-lg">{weight} kg</span>
                <span className="text-[10px] font-bold text-black/50">{pct >= 90 ? "Max Strength" : pct >= 80 ? "Heavy" : pct >= 70 ? "Moderate" : "Volume"}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Strength Progress Graph */}
      <div className="neo-card">
        <div className="flex items-center justify-between p-4 border-b-4 border-black">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            <h2 className="font-black text-base uppercase">Strength Progress</h2>
          </div>
          <select value={selectedEx} onChange={e => setSelectedEx(e.target.value)} className="neo-select text-xs px-3 py-2 w-48 truncate">
            {exercises.map(ex => <option key={ex.id} value={ex.name}>{ex.name}</option>)}
          </select>
        </div>
        <div className="p-5">
          {strengthData.length < 2 ? (
            <div className="text-center py-10 border-4 border-dashed border-black/20">
              <p className="font-black text-sm uppercase text-black/40">No data yet — log sessions to see progress</p>
            </div>
          ) : (
            <div>
              <div className="text-[9px] font-black uppercase text-black/40 mb-2">Estimated 1RM over time</div>
              <div className="h-40 flex items-end gap-2 pt-4 pb-2 border-b-4 border-black relative">
                {strengthData.map((pt, i) => {
                  const hPct = Math.max(8, Math.min(100, ((pt.e1rm - chartMin) / chartRange) * 100));
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group relative">
                      <div className="absolute bottom-full mb-1 hidden group-hover:flex border-4 border-black bg-[#FFD93D] px-2 py-1 text-xs font-black z-10 whitespace-nowrap" style={{ boxShadow: "3px 3px 0px 0px #000" }}>
                        {pt.e1rm}kg — {pt.date}
                      </div>
                      <div className="w-full max-w-[24px] border-4 border-black bg-[#C4B5FD]" style={{ height: `${hPct}%`, boxShadow: "2px 2px 0px 0px #000" }} />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Personal Records */}
      {Object.keys(prMap).length > 0 && (
        <div className="neo-card">
          <div className="flex items-center gap-2 p-4 border-b-4 border-black bg-[#FF6B6B]">
            <Trophy className="w-5 h-5 fill-black" />
            <h2 className="font-black text-base uppercase">Personal Records</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-0 divide-y-4 divide-black sm:divide-y-0">
            {Object.entries(prMap).slice(0, 12).map(([name, pr], i) => (
              <div key={name} className={`p-4 flex items-center gap-3 ${i % 2 === 1 ? "sm:border-l-4 sm:border-black" : ""} ${i % 3 === 1 ? "lg:border-l-4 lg:border-black" : ""} ${i % 3 === 2 ? "lg:border-l-4 lg:border-black" : ""}`}>
                <div className="w-10 h-10 border-4 border-black bg-[#FFD93D] flex items-center justify-center flex-shrink-0" style={{ boxShadow: "2px 2px 0px 0px #000" }}>
                  <Trophy className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-black text-xs uppercase tracking-tight truncate">{name}</h4>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="font-black text-lg">{pr.weightKg}kg</span>
                    <span className="text-[10px] font-bold text-black/50">× {pr.reps} reps</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weekly Volume Chart */}
      <div className="neo-card">
        <div className="flex items-center gap-2 p-4 border-b-4 border-black">
          <BarChart3 className="w-5 h-5" />
          <h2 className="font-black text-base uppercase">Weekly Training Volume</h2>
        </div>
        <div className="p-5">
          <div className="h-32 flex items-end gap-2 pb-2 border-b-4 border-black">
            {weekVols.map((vol, i) => {
              const hPct = Math.max(4, Math.round((vol / maxVol) * 100));
              const isLatest = i === weekVols.length - 1;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group relative">
                  <div className="absolute bottom-full mb-1 hidden group-hover:flex border-4 border-black bg-[#FFD93D] px-2 py-1 text-[10px] font-black z-10 whitespace-nowrap" style={{ boxShadow: "2px 2px 0px 0px #000" }}>
                    {vol.toLocaleString()}kg
                  </div>
                  <div className={`w-full border-4 border-black ${isLatest ? "bg-[#FF6B6B]" : "bg-[#C4B5FD]"}`}
                    style={{ height: `${hPct}%`, boxShadow: "2px 2px 0px 0px #000" }} />
                  <span className="text-[8px] font-black text-black/40">W{i + 1}</span>
                </div>
              );
            })}
          </div>
          <p className="text-[10px] font-bold text-black/40 uppercase mt-2 text-right">Last 8 weeks · hover for volume</p>
        </div>
      </div>
    </div>
  );
}
