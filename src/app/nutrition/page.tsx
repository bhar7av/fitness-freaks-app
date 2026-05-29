import Link from "next/link";
import { getProfile, getMeals } from "@/app/actions";
import LogMealForm from "@/components/LogMealForm";
import DeleteMealButton from "@/components/DeleteMealButton";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default async function NutritionPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const resolvedParams = await searchParams;
  const todayStr = new Date().toISOString().split("T")[0];
  const currentDate = resolvedParams.date || todayStr;

  const profile = await getProfile();
  const meals = await getMeals(currentDate);

  const totalCalories = meals.reduce((s, m) => s + m.calories, 0);
  const totalProtein = meals.reduce((s, m) => s + m.proteinG, 0);
  const totalCarbs = meals.reduce((s, m) => s + m.carbsG, 0);
  const totalFat = meals.reduce((s, m) => s + m.fatG, 0);

  const proteinCals = totalProtein * 4;
  const carbsCals = totalCarbs * 4;
  const fatCals = totalFat * 9;
  const calcTotal = proteinCals + carbsCals + fatCals || 1;
  const proteinPct = Math.round((proteinCals / calcTotal) * 100);
  const carbsPct = Math.round((carbsCals / calcTotal) * 100);
  const fatPct = Math.round((fatCals / calcTotal) * 100);

  const parseDate = new Date(currentDate + "T00:00:00");
  const prevDate = new Date(parseDate); prevDate.setDate(prevDate.getDate() - 1);
  const nextDate = new Date(parseDate); nextDate.setDate(nextDate.getDate() + 1);
  const prevDateStr = prevDate.toISOString().split("T")[0];
  const nextDateStr = nextDate.toISOString().split("T")[0];
  const isToday = currentDate === todayStr;

  const calorieDiff = totalCalories - profile.dailyCalorieIntakeGoal;
  const intakePct = Math.min(100, Math.round((totalCalories / profile.dailyCalorieIntakeGoal) * 100));

  const mealTypeBg: Record<string, string> = {
    Breakfast: "bg-[#FFD93D]", Lunch: "bg-[#C4B5FD]", Dinner: "bg-[#FF6B6B]", Snack: "bg-white",
  };

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 bg-grid min-h-screen">
      {/* Header */}
      <div className="neo-card p-5 md:p-7">
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight">Nutrition</h1>
        <p className="text-xs font-bold uppercase tracking-widest text-black/50 mt-1">Log meals · Track macros · Hit your goals</p>
      </div>

      <LogMealForm />

      {/* Date Navigation */}
      <div className="flex items-center justify-between neo-card px-4 py-3 md:px-6">
        <Link href={`/nutrition?date=${prevDateStr}`} className="neo-btn neo-btn-white px-3 py-2 text-xs gap-1">
          <ChevronLeft className="w-4 h-4" /> Prev
        </Link>
        <div className="flex items-center gap-2">
          <span className="font-black text-sm md:text-base uppercase tracking-tight">
            {parseDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
          </span>
          {isToday && <span className="neo-badge bg-[#FF6B6B] text-[9px]">Today</span>}
        </div>
        <Link href={`/nutrition?date=${nextDateStr}`} className="neo-btn neo-btn-white px-3 py-2 text-xs gap-1">
          Next <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Calorie Balance */}
      <div className={`neo-card p-5 md:p-6 ${calorieDiff > 0 ? "bg-[#FF6B6B]" : "bg-[#FFD93D]"}`}>
        <h2 className="text-[10px] font-black uppercase tracking-widest text-black/60 mb-2">Calorie Balance</h2>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl md:text-6xl font-black">{totalCalories}</span>
              <span className="text-sm font-bold text-black/60">/ {profile.dailyCalorieIntakeGoal} kcal</span>
            </div>
            <p className="text-xs font-black uppercase mt-1 text-black/70">
              {calorieDiff > 0 ? `⚠️ ${calorieDiff} kcal over target` : calorieDiff < 0 ? `✓ ${Math.abs(calorieDiff)} kcal remaining` : "🎯 Goal reached!"}
            </p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-black">{intakePct}%</div>
            <div className="text-xs font-black uppercase text-black/60">Of daily goal</div>
          </div>
        </div>
        <div className="neo-progress-track mt-4">
          <div className="neo-progress-fill bg-black" style={{ width: `${intakePct}%` }} />
        </div>
      </div>

      {/* Macro Breakdown */}
      <div className="neo-card p-5">
        <h2 className="text-[10px] font-black uppercase tracking-widest text-black/50 mb-4">Macro Breakdown</h2>
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[
            { label: "Protein", val: totalProtein, pct: proteinPct, bg: "bg-[#FF6B6B]" },
            { label: "Carbs",   val: totalCarbs,   pct: carbsPct,   bg: "bg-[#FFD93D]" },
            { label: "Fat",     val: totalFat,     pct: fatPct,     bg: "bg-[#C4B5FD]" },
          ].map(({ label, val, pct, bg }) => (
            <div key={label} className={`neo-card-sm p-3 md:p-4 text-center ${bg}`}>
              <span className="text-[9px] font-black uppercase tracking-widest block text-black/60">{label}</span>
              <span className="text-2xl md:text-3xl font-black">{val}g</span>
              <span className="text-[10px] font-black text-black/60 block">{pct}%</span>
            </div>
          ))}
        </div>
        <div className="neo-progress-track flex overflow-hidden" style={{ height: "1.25rem" }}>
          <div style={{ width: `${proteinPct}%` }} className="bg-[#FF6B6B] border-r-4 border-black transition-all" />
          <div style={{ width: `${carbsPct}%` }} className="bg-[#FFD93D] border-r-4 border-black transition-all" />
          <div style={{ width: `${fatPct}%` }} className="bg-[#C4B5FD] transition-all" />
        </div>
        <div className="flex items-center gap-4 mt-2 text-[9px] font-black uppercase tracking-wider text-black/50">
          <span className="flex items-center gap-1"><span className="w-3 h-3 bg-[#FF6B6B] border-2 border-black inline-block" />Protein</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 bg-[#FFD93D] border-2 border-black inline-block" />Carbs</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 bg-[#C4B5FD] border-2 border-black inline-block" />Fat</span>
        </div>
      </div>

      {/* Meals List */}
      <div className="space-y-3">
        <h3 className="text-[10px] font-black uppercase tracking-widest text-black/50">
          Logged Items ({meals.length})
        </h3>
        {meals.length === 0 ? (
          <div className="neo-card p-12 text-center">
            <div className="text-5xl mb-4">🥗</div>
            <h3 className="font-black text-xl uppercase">No Meals Logged</h3>
            <p className="text-xs font-bold text-black/40 uppercase mt-1">Use the form above to track your food intake.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {meals.map((meal) => (
              <div key={meal.id} className="neo-card p-4 md:p-5 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <span className={`neo-badge flex-shrink-0 mt-0.5 ${mealTypeBg[meal.mealType] || "bg-white"} text-[9px] py-0.5`}>
                    {meal.mealType}
                  </span>
                  <div className="min-w-0">
                    <h4 className="font-black text-sm uppercase tracking-tight truncate">{meal.name}</h4>
                    <div className="flex items-center gap-2 md:gap-3 text-[10px] font-bold text-black/50 mt-0.5 flex-wrap">
                      <span>P: <strong className="text-black">{meal.proteinG}g</strong></span>
                      <span>C: <strong className="text-black">{meal.carbsG}g</strong></span>
                      <span>F: <strong className="text-black">{meal.fatG}g</strong></span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <div className="border-4 border-black px-3 py-1.5 text-center bg-[#FFFDF5]" style={{ boxShadow: "2px 2px 0px 0px #000" }}>
                    <span className="font-black text-base">{meal.calories}</span>
                    <span className="text-[9px] font-black uppercase block text-black/40">kcal</span>
                  </div>
                  <DeleteMealButton id={meal.id} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
