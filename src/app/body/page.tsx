import { getProfile, getWeightLogs } from "@/app/actions";
import LogWeightForm from "@/components/LogWeightForm";
import DeleteWeightButton from "@/components/DeleteWeightButton";
import { TrendingDown, TrendingUp, AlertCircle } from "lucide-react";

export default async function BodyPage() {
  const profile = await getProfile();
  const logs = await getWeightLogs();

  const heightM = profile.heightCm / 100;
  const bmi = profile.weightKg / (heightM * heightM);
  const roundedBmi = Math.round(bmi * 10) / 10;

  let bmiCategory = "Normal Weight";
  let bmiBg = "bg-[#FFD93D]";
  if (roundedBmi < 18.5)       { bmiCategory = "Underweight"; bmiBg = "bg-[#C4B5FD]"; }
  else if (roundedBmi >= 25 && roundedBmi < 30) { bmiCategory = "Overweight"; bmiBg = "bg-[#FF6B6B]"; }
  else if (roundedBmi >= 30)   { bmiCategory = "Obese";       bmiBg = "bg-[#FF6B6B]"; }

  // Ideal weight range (Devine formula)
  const idealLow = Math.round((50 + 2.3 * ((profile.heightCm - 152.4) / 2.54)) * 10) / 10;
  const idealHigh = Math.round((idealLow + 10) * 10) / 10;

  const chronoLogs = [...logs].sort((a, b) => a.date.localeCompare(b.date));
  const weights = chronoLogs.map((l) => l.weightKg);
  const minWeight = weights.length > 0 ? Math.min(...weights) - 2 : profile.weightKg - 5;
  const maxWeight = weights.length > 0 ? Math.max(...weights) + 2 : profile.weightKg + 5;
  const weightRange = maxWeight - minWeight || 1;

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 bg-grid min-h-screen">
      <div className="neo-card p-5 md:p-7">
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight">Body & Weight</h1>
        <p className="text-xs font-bold uppercase tracking-widest text-black/50 mt-1">Track weight · Monitor BMI · Reach your target</p>
      </div>

      <LogWeightForm currentWeight={profile.weightKg} />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Current Metrics */}
        <div className="neo-card p-5 space-y-4">
          <h2 className="text-[10px] font-black uppercase tracking-widest text-black/50">Current Metrics</h2>
          <div className="space-y-3">
            {[
              { label: "Current Weight", val: `${profile.weightKg} kg`, bg: "bg-[#FFD93D]" },
              { label: "Target Weight",  val: `${profile.targetWeightKg} kg`, bg: "bg-[#C4B5FD]" },
              { label: "Height",         val: `${profile.heightCm} cm`, bg: "bg-white" },
            ].map(({ label, val, bg }) => (
              <div key={label} className={`flex items-center justify-between border-4 border-black px-3 py-2 ${bg}`} style={{ boxShadow: "2px 2px 0px 0px #000" }}>
                <span className="text-xs font-bold uppercase tracking-wide text-black/60">{label}</span>
                <span className="font-black text-base">{val}</span>
              </div>
            ))}
          </div>
          {(() => {
            const diff = Math.round((profile.weightKg - profile.targetWeightKg) * 10) / 10;
            const atGoal = Math.abs(diff) <= 0.1;
            return (
              <div className={`border-4 border-black p-3 ${atGoal ? "bg-[#FFD93D]" : "bg-[#FFFDF5]"}`} style={{ boxShadow: "3px 3px 0px 0px #000" }}>
                {atGoal ? (
                  <p className="text-xs font-black uppercase text-center">🎯 Target reached!</p>
                ) : diff > 0 ? (
                  <div className="flex items-center gap-2"><TrendingDown className="w-4 h-4 flex-shrink-0" /><p className="text-xs font-black uppercase">{diff} kg to lose</p></div>
                ) : (
                  <div className="flex items-center gap-2"><TrendingUp className="w-4 h-4 flex-shrink-0" /><p className="text-xs font-black uppercase">{Math.abs(diff)} kg to gain</p></div>
                )}
              </div>
            );
          })()}
          {/* Ideal Weight Range */}
          <div className="border-4 border-black p-3 bg-[#FFFDF5]" style={{ boxShadow: "2px 2px 0px 0px #000" }}>
            <p className="text-[9px] font-black uppercase tracking-widest text-black/40 mb-1">Ideal Range (Devine)</p>
            <p className="font-black text-sm">{idealLow} – {idealHigh} kg</p>
          </div>
        </div>

        {/* BMI Card */}
        <div className="md:col-span-2 neo-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-black/50">Body Mass Index (BMI)</h2>
            <span className={`neo-badge ${bmiBg} text-xs py-1 rotate-2`}>{bmiCategory}</span>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-6xl md:text-7xl font-black tracking-tight">{roundedBmi}</span>
            <span className="text-sm font-bold text-black/50">kg/m²</span>
          </div>

          {/* BMI Scale */}
          <div className="space-y-1">
            <div className="flex overflow-hidden border-4 border-black" style={{ height: "1.5rem", boxShadow: "4px 4px 0px 0px #000" }}>
              <div className="bg-[#C4B5FD] flex-1 border-r-4 border-black" title="Underweight <18.5" />
              <div className="bg-[#FFD93D] flex-[1.5] border-r-4 border-black" title="Normal 18.5-24.9" />
              <div className="bg-[#FF6B6B] flex-1 border-r-4 border-black" title="Overweight 25-29.9" />
              <div className="bg-[#FF6B6B] flex-1" style={{ opacity: 0.7 }} title="Obese ≥30" />
            </div>
            <div className="flex justify-between text-[9px] font-black text-black/40 uppercase">
              <span>Underweight</span><span>Normal</span><span>Overweight</span><span>Obese</span>
            </div>
          </div>

          <div className="flex items-start gap-2 border-4 border-black p-3 bg-[#FFFDF5]">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <p className="text-xs font-bold text-black/60">BMI is a general screening tool — it doesn&apos;t account for muscle mass, age, or body composition.</p>
          </div>
        </div>
      </div>

      {/* Weight Chart */}
      <div className="neo-card p-5 space-y-4">
        <h2 className="text-[10px] font-black uppercase tracking-widest text-black/50">Weight Trajectory</h2>
        {chronoLogs.length < 2 ? (
          <p className="text-xs font-bold text-black/40 uppercase py-4 text-center">Log at least 2 entries to see your trend chart.</p>
        ) : (
          <div>
            <div className="h-44 flex items-end gap-1.5 md:gap-2 pt-6 pb-2 px-2 border-b-4 border-black relative">
              <div className="absolute top-4 left-0 right-0 border-b-2 border-dashed border-black/10 text-[9px] text-black/30 font-bold px-2">{maxWeight}kg</div>
              <div className="absolute bottom-2 left-0 right-0 border-b-2 border-dashed border-black/10 text-[9px] text-black/30 font-bold px-2">{minWeight}kg</div>
              {chronoLogs.slice(-14).map((log, i, arr) => {
                const hPct = Math.max(8, Math.min(100, ((log.weightKg - minWeight) / weightRange) * 100));
                const prev = arr[i - 1];
                const delta = prev ? Math.round((log.weightKg - prev.weightKg) * 10) / 10 : null;
                return (
                  <div key={log.id} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group relative">
                    <div className="absolute bottom-full mb-1 hidden group-hover:flex flex-col items-center border-4 border-black bg-[#FFD93D] px-2 py-1 z-20 whitespace-nowrap"
                      style={{ boxShadow: "4px 4px 0px 0px #000" }}>
                      <span className="font-black text-xs">{log.weightKg}kg</span>
                      {delta !== null && <span className={`font-black text-[9px] ${delta > 0 ? "text-[#FF6B6B]" : delta < 0 ? "text-green-700" : "text-black/50"}`}>
                        {delta > 0 ? `+${delta}` : delta}kg
                      </span>}
                    </div>
                    <div className="w-full max-w-[30px] border-4 border-black relative"
                      style={{ height: `${hPct}%`, background: "#FFD93D", boxShadow: "2px 2px 0px 0px #000" }}>
                      <div className="absolute -top-1 inset-x-0 h-2 bg-[#FF6B6B] border-b-2 border-black" />
                    </div>
                    <span className="text-[8px] text-black/40 font-black truncate w-full text-center">
                      {log.date.split("-").slice(1).join("/")}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between text-[10px] font-black text-black/40 uppercase mt-1">
              <span>← Oldest</span><span>Latest →</span>
            </div>
          </div>
        )}
      </div>

      {/* History Logs */}
      <div className="space-y-3">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-black/50">History ({logs.length})</h3>
        {logs.length === 0 ? (
          <div className="neo-card p-10 text-center">
            <div className="text-4xl mb-3">⚖️</div>
            <p className="font-black text-base uppercase">No logs yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {logs.map((log, idx) => {
              const nextLog = logs[idx + 1];
              const delta = nextLog ? Math.round((log.weightKg - nextLog.weightKg) * 10) / 10 : null;
              return (
                <div key={log.id} className="neo-card-sm p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="border-4 border-black bg-[#FFD93D] px-3 py-2 text-center flex-shrink-0" style={{ boxShadow: "2px 2px 0px 0px #000" }}>
                      <span className="font-black text-lg leading-none">{log.weightKg}</span>
                      <span className="text-[9px] font-black uppercase block text-black/50">kg</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-sm uppercase">
                          {new Date(log.date + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </span>
                        {delta !== null && (
                          <span className={`neo-badge text-[9px] ${delta > 0 ? "bg-[#FF6B6B]" : delta < 0 ? "bg-[#FFD93D]" : "bg-white"}`}>
                            {delta > 0 ? `▲ +${delta}` : delta < 0 ? `▼ ${delta}` : "─ 0"} kg
                          </span>
                        )}
                      </div>
                      {log.notes && <p className="text-[10px] font-bold text-black/50 italic mt-0.5">&ldquo;{log.notes}&rdquo;</p>}
                    </div>
                  </div>
                  <DeleteWeightButton id={log.id} />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
