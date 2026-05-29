import { getRoutines, getExercises } from "@/app/actions";
import ActiveSession from "@/components/ActiveSession";
import Link from "next/link";
import { Dumbbell, Plus, FolderOpen } from "lucide-react";

export default async function SessionPage({ searchParams }: { searchParams: Promise<{ routineId?: string; name?: string }> }) {
  const resolved = await searchParams;
  const [routines, allExercises] = await Promise.all([getRoutines(), getExercises()]);

  const preselectedRoutineId = resolved.routineId ? Number(resolved.routineId) : undefined;
  const preselectedRoutine = preselectedRoutineId ? routines.find(r => r.id === preselectedRoutineId) : undefined;

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-6 bg-grid min-h-screen">
      <div className="neo-card p-5 md:p-7">
        <div className="flex items-center gap-3">
          <div className="bg-[#FF6B6B] border-4 border-black p-3" style={{ boxShadow: "3px 3px 0px 0px #000" }}>
            <Dumbbell className="w-6 h-6 fill-black" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Train</h1>
            <p className="text-xs font-bold uppercase tracking-widest text-black/50 mt-0.5">Log sets fast · Auto rest timer · Real-time progress</p>
          </div>
        </div>
      </div>

      {/* Active Session Tracker (full client component) */}
      <ActiveSession
        routines={routines.map(r => ({ id: r.id, name: r.name, folder: r.folder, exercises: r.exercises }))}
        preselectedRoutine={preselectedRoutine ? { id: preselectedRoutine.id, name: preselectedRoutine.name, exercises: preselectedRoutine.exercises } : undefined}
        allExercises={allExercises}
      />

      {/* Quick-Start from Routines */}
      {routines.length > 0 && (
        <div className="neo-card">
          <div className="flex items-center gap-2 p-4 border-b-4 border-black">
            <FolderOpen className="w-4 h-4" />
            <h2 className="font-black text-sm uppercase">Quick Start from Routine</h2>
          </div>
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {routines.slice(0, 6).map(r => (
              <Link key={r.id} href={`/session?routineId=${r.id}&name=${encodeURIComponent(r.name)}`}
                className="neo-card-sm p-3 flex items-center justify-between gap-2 group">
                <div>
                  <h3 className="font-black text-sm uppercase">{r.name}</h3>
                  <p className="text-[10px] font-bold text-black/40">{r.exercises.length} exercises{r.folder ? ` · ${r.folder}` : ""}</p>
                </div>
                <div className="neo-btn neo-btn-secondary w-8 h-8 p-0"><Plus className="w-4 h-4" /></div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
