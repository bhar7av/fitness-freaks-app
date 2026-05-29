import Link from "next/link";
import { getWorkouts } from "@/app/actions";
import LogWorkoutForm from "@/components/LogWorkoutForm";
import DeleteWorkoutButton from "@/components/DeleteWorkoutButton";
import { Dumbbell, Calendar, Flame, Footprints, Layers } from "lucide-react";

export default async function WorkoutsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const resolvedParams = await searchParams;
  const currentCategory = resolvedParams.category || "All";
  const workouts = await getWorkouts({ category: currentCategory });
  const allWorkouts = await getWorkouts();

  const categories = ["All", "Cardio", "Strength", "Flexibility", "Sports", "Other"];
  const catEmoji: Record<string, string> = { Cardio: "🏃", Strength: "🏋️", Flexibility: "🧘", Sports: "⚽", Other: "⚡" };
  const catBg: Record<string, string> = { Cardio: "bg-[#FF6B6B]", Strength: "bg-[#FFD93D]", Flexibility: "bg-[#C4B5FD]", Sports: "bg-white", Other: "bg-[#FFFDF5]" };

  // Category breakdown stats
  const catCounts = categories.slice(1).map(cat => ({
    cat,
    count: allWorkouts.filter(w => w.category === cat).length,
  }));
  const totalAll = allWorkouts.length || 1;

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 bg-grid min-h-screen">
      {/* Header */}
      <div className="neo-card p-5 md:p-7">
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight">Workouts</h1>
        <p className="text-xs font-bold uppercase tracking-widest text-black/50 mt-1">Log exercise · Track burns · Build strength</p>
      </div>

      {/* Log Form */}
      <LogWorkoutForm />

      {/* Category Breakdown */}
      <div className="neo-card p-5">
        <h2 className="text-[10px] font-black uppercase tracking-widest text-black/50 mb-4">All-Time Category Breakdown</h2>
        <div className="space-y-2">
          {catCounts.map(({ cat, count }) => {
            const pct = Math.round((count / totalAll) * 100);
            return (
              <div key={cat} className="flex items-center gap-3">
                <span className="text-sm font-black uppercase w-24 flex-shrink-0 flex items-center gap-1.5">
                  <span>{catEmoji[cat]}</span>{cat}
                </span>
                <div className="flex-1 neo-progress-track">
                  <div className={`neo-progress-fill ${catBg[cat]} border-r-4 border-black`} style={{ width: `${pct}%`, minWidth: count > 0 ? "4px" : "0" }} />
                </div>
                <span className="text-xs font-black w-8 text-right">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Category Filters */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[10px] font-black uppercase tracking-widest text-black/50">Filter by Category</h2>
          <span className="neo-badge bg-[#FF6B6B] text-[10px]">{workouts.length} Sessions</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const isActive = currentCategory === cat;
            return (
              <Link
                key={cat}
                href={cat === "All" ? "/workouts" : `/workouts?category=${cat}`}
                className={`neo-btn px-4 py-2 text-xs ${isActive ? "neo-btn-primary" : "neo-btn-white"}`}
              >
                {catEmoji[cat] && <span className="mr-1">{catEmoji[cat]}</span>}{cat}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Workouts List */}
      <div className="space-y-4">
        {workouts.length === 0 ? (
          <div className="neo-card p-12 text-center">
            <div className="w-16 h-16 border-4 border-black bg-[#FFD93D] flex items-center justify-center mx-auto mb-4"
              style={{ boxShadow: "4px 4px 0px 0px #000" }}>
              <Dumbbell className="w-8 h-8" />
            </div>
            <h3 className="font-black text-xl uppercase">No Workouts Found</h3>
            <p className="text-sm font-bold text-black/50 mt-1 uppercase">
              {currentCategory === "All" ? "Start logging your sessions!" : `No ${currentCategory} sessions yet.`}
            </p>
          </div>
        ) : (
          workouts.map((workout) => (
            <div key={workout.id} className="neo-card p-5 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className={`w-14 h-14 border-4 border-black flex items-center justify-center text-2xl flex-shrink-0 ${catBg[workout.category] || "bg-white"}`}
                    style={{ boxShadow: "3px 3px 0px 0px #000" }}>
                    {catEmoji[workout.category] || "⚡"}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-black text-base uppercase tracking-tight">{workout.title}</h3>
                      <span className="neo-badge bg-[#FFFDF5] text-[9px] py-0.5">{workout.category}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-black/50 mt-1.5">
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />
                        {new Date(workout.date + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </span>
                      <span>·</span>
                      <span>{workout.durationMinutes} min</span>
                      {workout.stepsCount > 0 && (
                        <><span>·</span><span className="flex items-center gap-1"><Footprints className="w-3.5 h-3.5" />{workout.stepsCount.toLocaleString()}</span></>
                      )}
                    </div>
                    {workout.notes && (
                      <p className="text-xs font-bold text-black/60 mt-2 border-l-4 border-black pl-2 italic">&ldquo;{workout.notes}&rdquo;</p>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  <div className="border-4 border-black bg-[#FF6B6B] px-3 py-1.5 text-center" style={{ boxShadow: "3px 3px 0px 0px #000" }}>
                    <div className="flex items-center gap-1">
                      <Flame className="w-4 h-4 fill-black stroke-black" />
                      <span className="font-black text-base">{workout.caloriesBurned}</span>
                    </div>
                    <span className="text-[9px] font-black uppercase block">kcal</span>
                  </div>
                  <DeleteWorkoutButton id={workout.id} />
                </div>
              </div>

              {workout.sets && workout.sets.length > 0 && (
                <div className="pt-3 border-t-4 border-black space-y-2">
                  <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-black/50">
                    <Layers className="w-3.5 h-3.5" />Logged Sets
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {workout.sets.map((set) => (
                      <div key={set.id} className="border-4 border-black bg-[#FFFDF5] px-3 py-2 flex items-center justify-between" style={{ boxShadow: "2px 2px 0px 0px #000" }}>
                        <span className="font-black text-xs uppercase">{set.exerciseName}</span>
                        <div className="flex items-center gap-2 text-xs font-bold text-black/60">
                          <span>{set.sets}×{set.reps}</span>
                          <span className="border-2 border-black px-1.5 py-0.5 font-black text-black bg-[#FFD93D]">{set.weightKg}kg</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
