import { getExercises } from "@/app/actions";
import CreateExerciseForm from "@/components/CreateExerciseForm";
import { BookOpen } from "lucide-react";
import Link from "next/link";

const CATEGORIES = ["All", "Chest", "Back", "Legs", "Shoulders", "Arms", "Core", "Cardio"];
const catEmoji: Record<string, string> = { Chest: "🫀", Back: "🔙", Legs: "🦵", Shoulders: "💪", Arms: "💪", Core: "🎯", Cardio: "🏃" };
const equipBg: Record<string, string> = { Barbell: "bg-[#FF6B6B]", Dumbbell: "bg-[#FFD93D]", Bodyweight: "bg-[#C4B5FD]", Machine: "bg-white", Cable: "bg-[#FFFDF5]", Kettlebell: "bg-[#FFD93D]", Other: "bg-white" };

export default async function ExercisesPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const resolved = await searchParams;
  const category = resolved.category || "All";
  const allExercises = await getExercises(category);

  const grouped: Record<string, typeof allExercises> = {};
  for (const ex of allExercises) {
    if (!grouped[ex.category]) grouped[ex.category] = [];
    grouped[ex.category].push(ex);
  }

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 bg-grid min-h-screen">
      <div className="neo-card p-5 md:p-7">
        <div className="flex items-center gap-3">
          <div className="bg-[#C4B5FD] border-4 border-black p-3" style={{ boxShadow: "3px 3px 0px 0px #000" }}>
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Exercise Library</h1>
            <p className="text-xs font-bold uppercase tracking-widest text-black/50 mt-0.5">{allExercises.length} exercises · Build custom ones below</p>
          </div>
        </div>
      </div>

      <CreateExerciseForm />

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map(cat => (
          <Link key={cat} href={cat === "All" ? "/exercises" : `/exercises?category=${cat}`}
            className={`neo-btn px-4 py-2 text-xs ${category === cat ? "neo-btn-primary" : "neo-btn-white"}`}>
            {catEmoji[cat] && <span className="mr-1">{catEmoji[cat]}</span>}{cat}
          </Link>
        ))}
      </div>

      {/* Exercises grouped */}
      <div className="space-y-6">
        {Object.entries(grouped).map(([cat, exs]) => (
          <div key={cat} className="neo-card">
            <div className="flex items-center gap-2 p-4 border-b-4 border-black bg-[#FFFDF5]">
              <span className="text-xl">{catEmoji[cat] || "💪"}</span>
              <h2 className="font-black text-base uppercase tracking-tight">{cat}</h2>
              <span className="neo-badge bg-[#FFD93D] text-[9px] ml-auto">{exs.length}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-0 divide-y-4 divide-black sm:divide-y-0">
              {exs.map((ex, i) => (
                <div key={ex.id} className={`p-4 flex items-center justify-between gap-3 ${i % 2 === 1 ? "sm:border-l-4 sm:border-black" : ""}`}>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-black text-sm uppercase tracking-tight">{ex.name}</h3>
                      {ex.isCustom === 1 && <span className="neo-badge bg-[#FF6B6B] text-[8px] py-0.5">Custom</span>}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-[10px] font-bold text-black/50 flex-wrap">
                      <span>{ex.muscleGroup}</span>
                      <span>·</span>
                      <span>{ex.metricType === "weight" ? "Weight + Reps" : ex.metricType === "bodyweight" ? "Bodyweight" : ex.metricType === "time" ? "Time" : "Distance"}</span>
                    </div>
                  </div>
                  <span className={`neo-badge ${equipBg[ex.equipment] || "bg-white"} text-[9px] py-0.5 flex-shrink-0`}>{ex.equipment}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
