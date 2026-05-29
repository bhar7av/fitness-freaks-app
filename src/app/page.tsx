import Link from "next/link";
import { getProfile, getWorkouts, getMeals, getWeightLogs } from "./actions";
import { Flame, Footprints, Utensils, Clock, Trophy, Plus, ChevronRight, Activity, TrendingUp, Sparkles, Award, Zap } from "lucide-react";

export default async function DashboardPage() {
  const profile = await getProfile();
  const allWorkouts = await getWorkouts();
  const allMeals = await getMeals();
  const weightLogs = await getWeightLogs();

  const todayStr = new Date().toISOString().split("T")[0];
  const todayWorkouts = allWorkouts.filter((w) => w.date === todayStr);
  const todayMeals = allMeals.filter((m) => m.date === todayStr);

  const caloriesBurnedToday = todayWorkouts.reduce((s, w) => s + w.caloriesBurned, 0);
  const stepsToday = todayWorkouts.reduce((s, w) => s + w.stepsCount, 0);
  const activeMinutesToday = todayWorkouts.reduce((s, w) => s + w.durationMinutes, 0);
  const caloriesConsumedToday = todayMeals.reduce((s, m) => s + m.calories, 0);
  const proteinToday = todayMeals.reduce((s, m) => s + m.proteinG, 0);
  const carbsToday = todayMeals.reduce((s, m) => s + m.carbsG, 0);
  const fatToday = todayMeals.reduce((s, m) => s + m.fatG, 0);

  // Streak
  const uniqueDates = Array.from(new Set(allWorkouts.map((w) => w.date))).sort().reverse();
  let streak = 0;
  const today = new Date();
  const getDateStr = (offset: number) => {
    const d = new Date(today); d.setDate(today.getDate() - offset);
    return d.toISOString().split("T")[0];
  };
  if (uniqueDates.includes(getDateStr(0)) || uniqueDates.includes(getDateStr(1))) {
    let cur = uniqueDates.includes(getDateStr(0)) ? 0 : 1;
    while (uniqueDates.includes(getDateStr(cur))) { streak++; cur++; }
  }

  // 7-day heatmap
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const dateStr = getDateStr(6 - i);
    const count = allWorkouts.filter((w) => w.date === dateStr).length;
    return { dateStr, count, label: new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", { weekday: "short" }) };
  });

  // Net calories: positive = surplus (consumed more than burned), negative = deficit
  const netCalories = caloriesConsumedToday - caloriesBurnedToday;

  // Badges
  const badges = [
    { id: "first", title: "First Steps", desc: "Logged your first workout", icon: Footprints, earned: allWorkouts.length > 0, bg: "bg-[#C4B5FD]" },
    { id: "streak3", title: "Streak Master", desc: "3-day active streak", icon: Flame, earned: streak >= 3, bg: "bg-[#FFD93D]" },
    { id: "century", title: "500 Club", desc: "Burned 500+ kcal in a day", icon: Sparkles, earned: allWorkouts.some(w => w.caloriesBurned >= 500), bg: "bg-[#FF6B6B]" },
    { id: "nutrition", title: "Macro Balancer", desc: "Logged meals with 50g+ protein", icon: Utensils, earned: allMeals.length >= 3 && proteinToday >= 50, bg: "bg-[#C4B5FD]" },
    { id: "strength", title: "Iron Lifter", desc: "Completed a Strength workout", icon: Trophy, earned: allWorkouts.some(w => w.category === "Strength"), bg: "bg-[#FFD93D]" },
  ];

  const burnPct = Math.min(100, Math.round((caloriesBurnedToday / profile.dailyCalorieBurnGoal) * 100));
  const stepPct = Math.min(100, Math.round((stepsToday / profile.dailyStepGoal) * 100));
  const intakePct = Math.min(100, Math.round((caloriesConsumedToday / profile.dailyCalorieIntakeGoal) * 100));

  const categoryEmoji: Record<string, string> = { Cardio: "🏃", Strength: "🏋️", Flexibility: "🧘", Sports: "⚽", Other: "⚡" };
  const categoryBg: Record<string, string> = { Cardio: "bg-[#FF6B6B]", Strength: "bg-[#FFD93D]", Flexibility: "bg-[#C4B5FD]", Sports: "bg-white", Other: "bg-[#FFFDF5]" };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 bg-grid min-h-screen">

      {/* ── Welcome Header ──────────────────────────────── */}
      <div className="neo-card p-5 md:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 border-4 border-black bg-[#FFD93D] flex items-center justify-center text-3xl flex-shrink-0"
              style={{ boxShadow: "4px 4px 0px 0px #000" }}>
              {profile.avatar}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-black/50">Welcome back,</p>
              <h1 className="text-2xl md:text-4xl font-black uppercase tracking-tight leading-none">
                {profile.name}
              </h1>
              <p className="text-sm font-bold text-black/50 mt-0.5">
                {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 self-start sm:self-auto flex-wrap">
            <div className="border-4 border-black bg-[#FF6B6B] px-4 py-2 flex items-center gap-2"
              style={{ boxShadow: "4px 4px 0px 0px #000" }}>
              <Flame className="w-5 h-5 fill-black stroke-black animate-bounce" />
              <div>
                <div className="text-[9px] font-black uppercase tracking-widest leading-none">Streak</div>
                <div className="text-xl font-black leading-tight">{streak} Days</div>
              </div>
            </div>
            <Link href="/workouts"
              className="neo-btn neo-btn-black px-5 py-3 text-sm gap-2">
              <Plus className="w-4 h-4" />
              Log Activity
            </Link>
          </div>
        </div>
      </div>

      {/* ── 4 Stat Cards ────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Burn */}
        <div className="neo-card p-4 md:p-5 flex flex-col justify-between min-h-[160px]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-black/50">Active Burn</span>
            <div className="bg-[#FF6B6B] border-4 border-black p-1.5" style={{ boxShadow: "2px 2px 0px 0px #000" }}>
              <Flame className="w-4 h-4 fill-black stroke-black" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-1 mt-3">
              <span className="text-3xl font-black">{caloriesBurnedToday}</span>
              <span className="text-xs font-bold text-black/40">/ {profile.dailyCalorieBurnGoal}</span>
            </div>
            <div className="neo-progress-track mt-2">
              <div className="neo-progress-fill bg-[#FF6B6B]" style={{ width: `${burnPct}%` }} />
            </div>
          </div>
          <div className="text-[10px] font-black uppercase tracking-wider text-black/50 mt-1">
            {burnPct >= 100 ? "🎉 Goal hit!" : `${profile.dailyCalorieBurnGoal - caloriesBurnedToday} kcal left`}
          </div>
        </div>

        {/* Steps */}
        <div className="neo-card p-4 md:p-5 flex flex-col justify-between min-h-[160px]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-black/50">Daily Steps</span>
            <div className="bg-[#C4B5FD] border-4 border-black p-1.5" style={{ boxShadow: "2px 2px 0px 0px #000" }}>
              <Footprints className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-1 mt-3">
              <span className="text-3xl font-black">{stepsToday.toLocaleString()}</span>
              <span className="text-xs font-bold text-black/40">/ {profile.dailyStepGoal.toLocaleString()}</span>
            </div>
            <div className="neo-progress-track mt-2">
              <div className="neo-progress-fill bg-[#C4B5FD]" style={{ width: `${stepPct}%` }} />
            </div>
          </div>
          <div className="text-[10px] font-black uppercase tracking-wider text-black/50 mt-1">
            {stepPct >= 100 ? "👟 Step master!" : `${(profile.dailyStepGoal - stepsToday).toLocaleString()} steps left`}
          </div>
        </div>

        {/* Intake */}
        <div className="neo-card p-4 md:p-5 flex flex-col justify-between min-h-[160px]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-black/50">Food Intake</span>
            <div className="bg-[#FFD93D] border-4 border-black p-1.5" style={{ boxShadow: "2px 2px 0px 0px #000" }}>
              <Utensils className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-1 mt-3">
              <span className="text-3xl font-black">{caloriesConsumedToday}</span>
              <span className="text-xs font-bold text-black/40">/ {profile.dailyCalorieIntakeGoal}</span>
            </div>
            <div className="neo-progress-track mt-2">
              <div className={`neo-progress-fill ${caloriesConsumedToday > profile.dailyCalorieIntakeGoal ? "bg-[#FF6B6B]" : "bg-[#FFD93D]"}`}
                style={{ width: `${intakePct}%` }} />
            </div>
          </div>
          <div className="text-[10px] font-black uppercase tracking-wider text-black/50 mt-1 flex gap-1 flex-wrap">
            <span>P:{proteinToday}g</span><span>•</span><span>C:{carbsToday}g</span><span>•</span><span>F:{fatToday}g</span>
          </div>
        </div>

        {/* Active Time */}
        <div className="neo-card p-4 md:p-5 flex flex-col justify-between min-h-[160px]">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-widest text-black/50">Active Time</span>
            <div className="bg-white border-4 border-black p-1.5" style={{ boxShadow: "2px 2px 0px 0px #000" }}>
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-black">{activeMinutesToday}</span>
              <span className="text-xs font-bold text-black/40">mins</span>
            </div>
            <p className="text-xs font-bold text-black/50 mt-1">
              {todayWorkouts.length} session{todayWorkouts.length !== 1 ? "s" : ""} today
            </p>
          </div>
          <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-black/50 mt-1">
            <Activity className="w-3 h-3" />Keep momentum!
          </div>
        </div>
      </div>

      {/* ── Net Calorie Balance + 7-Day Heatmap ─────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Net Calorie Balance */}
        <div className={`neo-card p-5 md:p-6 ${netCalories <= 0 ? "bg-[#FFFDF5]" : "bg-[#FF6B6B]"}`}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-black/60">Net Calorie Balance</h2>
            <div className="border-4 border-black bg-white p-1.5" style={{ boxShadow: "2px 2px 0px 0px #000" }}>
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-black">{netCalories > 0 ? "+" : ""}{netCalories}</span>
            <span className="text-sm font-bold text-black/60">kcal</span>
          </div>
          <p className="text-xs font-bold uppercase tracking-wide mt-2 text-black/70">
            {netCalories <= 0 ? `Deficit — ${Math.abs(netCalories)} kcal below intake` : `Surplus — ${caloriesConsumedToday} consumed vs ${caloriesBurnedToday} burned`}
          </p>
        </div>

        {/* 7-Day Activity Heatmap */}
        <div className="neo-card p-5 md:p-6 bg-[#FFFDF5]">
          <h2 className="text-[10px] font-black uppercase tracking-widest text-black/60 mb-4">7-Day Activity</h2>
          <div className="flex gap-2 justify-between">
            {last7.map(({ dateStr, count, label }) => (
              <div key={dateStr} className="flex flex-col items-center gap-2 flex-1">
                <div
                  className={`w-full aspect-square border-4 border-black flex items-center justify-center font-black text-sm transition-colors ${
                    count > 1 ? "bg-[#FF6B6B]" : count === 1 ? "bg-[#FFD93D]" : "bg-white"
                  }`}
                  style={{ boxShadow: "3px 3px 0px 0px #000", maxWidth: "44px" }}
                  title={`${count} workout${count !== 1 ? "s" : ""} on ${dateStr}`}
                >
                  {count > 0 ? count : ""}
                </div>
                <span className="text-[9px] font-black uppercase tracking-wider text-black/50">{label}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-3 mt-4 text-[9px] font-bold uppercase tracking-wider">
            <span className="flex items-center gap-1"><span className="w-3 h-3 bg-white border-2 border-black inline-block" />Rest</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 bg-[#FFD93D] border-2 border-black inline-block" />Active</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 bg-[#FF6B6B] border-2 border-black inline-block" />Double</span>
          </div>
        </div>
      </div>

      {/* ── Main 2-Col Section ───────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left: Today's Log */}
        <div className="lg:col-span-2 space-y-5">
          {/* Today's Workouts */}
          <div className="neo-card">
            <div className="flex items-center justify-between p-5 border-b-4 border-black">
              <div>
                <h2 className="text-lg font-black uppercase tracking-tight">Today&apos;s Workouts</h2>
                <p className="text-[10px] font-bold uppercase tracking-wider text-black/50">Exercises completed today</p>
              </div>
              <Link href="/workouts" className="neo-btn neo-btn-secondary px-3 py-2 text-xs gap-1">
                View All <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="p-5">
              {todayWorkouts.length === 0 ? (
                <div className="text-center py-10 border-4 border-dashed border-black/20 bg-[#FFFDF5]">
                  <p className="text-sm font-bold text-black/40 uppercase">No workouts logged yet.</p>
                  <Link href="/workouts" className="neo-btn neo-btn-primary px-4 py-2 text-xs gap-1 mt-3 inline-flex">
                    <Plus className="w-3.5 h-3.5" /> Log Workout
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {todayWorkouts.map((w) => (
                    <div key={w.id} className="neo-card-sm p-3 md:p-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-11 h-11 border-4 border-black flex items-center justify-center text-xl flex-shrink-0 ${categoryBg[w.category] || "bg-white"}`}
                          style={{ boxShadow: "2px 2px 0px 0px #000" }}>
                          {categoryEmoji[w.category] || "⚡"}
                        </div>
                        <div>
                          <h4 className="font-black text-sm uppercase tracking-tight">{w.title}</h4>
                          <div className="flex items-center gap-2 text-[10px] font-bold text-black/50 mt-0.5 flex-wrap">
                            <span className="neo-badge bg-[#FFFDF5] text-[9px] py-0.5">{w.category}</span>
                            <span>{w.durationMinutes} min</span>
                            {w.stepsCount > 0 && <span>{w.stepsCount.toLocaleString()} steps</span>}
                          </div>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className="text-lg font-black text-[#FF6B6B]">+{w.caloriesBurned}</span>
                        <span className="text-[9px] font-black uppercase block text-black/40">kcal</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Today's Meals */}
          <div className="neo-card">
            <div className="flex items-center justify-between p-5 border-b-4 border-black">
              <div>
                <h2 className="text-lg font-black uppercase tracking-tight">Today&apos;s Meals</h2>
                <p className="text-[10px] font-bold uppercase tracking-wider text-black/50">Tracked nutrition items</p>
              </div>
              <Link href="/nutrition" className="neo-btn neo-btn-muted px-3 py-2 text-xs gap-1">
                Manage <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="p-5">
              {todayMeals.length === 0 ? (
                <div className="text-center py-10 border-4 border-dashed border-black/20 bg-[#FFFDF5]">
                  <p className="text-sm font-bold text-black/40 uppercase">No meals logged yet.</p>
                  <Link href="/nutrition" className="neo-btn neo-btn-secondary px-4 py-2 text-xs gap-1 mt-3 inline-flex">
                    <Plus className="w-3.5 h-3.5" /> Log Meal
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {todayMeals.map((m) => (
                    <div key={m.id} className="neo-card-sm p-3 md:p-4 flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`neo-badge text-[9px] ${
                            m.mealType === "Breakfast" ? "bg-[#FFD93D]" :
                            m.mealType === "Lunch" ? "bg-[#C4B5FD]" :
                            m.mealType === "Dinner" ? "bg-[#FF6B6B]" : "bg-white"}`}>
                            {m.mealType}
                          </span>
                          <h4 className="font-black text-sm uppercase tracking-tight">{m.name}</h4>
                        </div>
                        <div className="flex items-center gap-3 text-[10px] font-bold text-black/50 mt-1 flex-wrap">
                          <span>P: <strong className="text-black">{m.proteinG}g</strong></span>
                          <span>C: <strong className="text-black">{m.carbsG}g</strong></span>
                          <span>F: <strong className="text-black">{m.fatG}g</strong></span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className="text-lg font-black">{m.calories}</span>
                        <span className="text-[9px] font-black uppercase block text-black/40">kcal</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Weight + Badges */}
        <div className="space-y-5">
          {/* Weight Goal */}
          <div className="neo-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-black uppercase text-base tracking-tight">Weight Goal</h3>
              <Link href="/body" className="neo-btn neo-btn-secondary px-3 py-1.5 text-xs">Update</Link>
            </div>
            <div className="border-4 border-black p-4 bg-[#FFFDF5] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-black/50">Current</span>
                <span className="font-black text-lg">{profile.weightKg} kg</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-black/50">Target</span>
                <span className="font-black text-lg">{profile.targetWeightKg} kg</span>
              </div>
              {(() => {
                const sorted = [...weightLogs].sort((a,b) => a.date.localeCompare(b.date));
                const start = sorted.length > 0 ? sorted[0].weightKg : profile.weightKg;
                const total = Math.abs(start - profile.targetWeightKg);
                const current = Math.abs(profile.weightKg - profile.targetWeightKg);
                const pct = total === 0 ? 100 : Math.max(0, Math.min(100, Math.round(((total - current) / total) * 100)));
                return (
                  <div>
                    <div className="flex justify-between text-[10px] font-black text-black/40 mb-1 uppercase">
                      <span>Start: {start}kg</span><span>{pct}% to goal</span>
                    </div>
                    <div className="neo-progress-track">
                      <div className="neo-progress-fill bg-[#FFD93D]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })()}
            </div>
            <div className="flex items-center gap-2 mt-3 text-[10px] font-bold uppercase text-black/50">
              <TrendingUp className="w-3.5 h-3.5" />Consistent tracking wins.
            </div>
          </div>

          {/* Achievements */}
          <div className="neo-card p-5">
            <div className="mb-4">
              <h3 className="font-black uppercase text-base tracking-tight">Achievements</h3>
              <p className="text-[10px] font-bold uppercase tracking-widest text-black/50">Hit targets to earn badges</p>
            </div>
            <div className="space-y-2.5">
              {badges.map((badge) => {
                const Icon = badge.icon;
                return (
                  <div key={badge.id}
                    className={`flex items-center gap-3 p-3 border-4 border-black transition-all ${badge.earned ? "" : "opacity-40"}`}
                    style={badge.earned ? { boxShadow: "3px 3px 0px 0px #000" } : {}}>
                    <div className={`w-10 h-10 border-4 border-black flex items-center justify-center flex-shrink-0 ${badge.earned ? badge.bg : "bg-white"}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-black text-xs uppercase truncate">{badge.title}</h4>
                        {badge.earned && <Award className="w-3 h-3 text-[#FF6B6B] fill-[#FF6B6B] flex-shrink-0" />}
                      </div>
                      <p className="text-[10px] font-bold text-black/50 truncate">{badge.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
