import { getRoutines, getExercises } from "@/app/actions";
import CreateRoutineForm from "@/components/CreateRoutineForm";
import DeleteRoutineButton from "@/components/DeleteRoutineButton";
import { FolderOpen, Plus, Dumbbell } from "lucide-react";
import Link from "next/link";

export default async function RoutinesPage() {
  const [routines, allExercises] = await Promise.all([getRoutines(), getExercises()]);

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 bg-grid min-h-screen">
      <div className="neo-card p-5 md:p-7">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-[#FFD93D] border-4 border-black p-3" style={{ boxShadow: "3px 3px 0px 0px #000" }}>
              <FolderOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Routines</h1>
              <p className="text-xs font-bold uppercase tracking-widest text-black/50 mt-0.5">Plan · Organise · Conquer</p>
            </div>
          </div>
          <Link href="/session" className="neo-btn neo-btn-primary px-4 py-3 text-xs gap-1.5 flex-shrink-0">
            <Dumbbell className="w-4 h-4" /> Start Session
          </Link>
        </div>
      </div>

      <CreateRoutineForm exercises={allExercises} />

      {/* Routines List */}
      {routines.length === 0 ? (
        <div className="neo-card p-12 text-center">
          <div className="text-5xl mb-4">📂</div>
          <h3 className="font-black text-xl uppercase">No Routines Yet</h3>
          <p className="text-xs font-bold text-black/40 uppercase mt-1">Create your first routine above or use the AI Generator.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {routines.map(routine => (
            <div key={routine.id} className="neo-card">
              <div className="flex items-center justify-between p-4 md:p-5 border-b-4 border-black bg-[#FFFDF5]">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-black text-lg uppercase tracking-tight">{routine.name}</h3>
                    {routine.folder && <span className="neo-badge bg-[#C4B5FD] text-[9px]">{routine.folder}</span>}
                  </div>
                  {routine.description && <p className="text-xs font-bold text-black/50 mt-0.5">{routine.description}</p>}
                  <p className="text-[10px] font-bold text-black/40 uppercase mt-1">{routine.exercises.length} exercise{routine.exercises.length !== 1 ? "s" : ""}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/session?routineId=${routine.id}&name=${encodeURIComponent(routine.name)}`}
                    className="neo-btn neo-btn-secondary px-4 py-2.5 text-xs gap-1.5">
                    <Plus className="w-3.5 h-3.5" /> Start
                  </Link>
                  <DeleteRoutineButton id={routine.id} />
                </div>
              </div>
              {routine.exercises.length > 0 && (
                <div className="p-4 space-y-2">
                  {routine.exercises.map((ex, i) => (
                    <div key={ex.id} className="flex items-center gap-3 border-4 border-black px-3 py-2 bg-white" style={{ boxShadow: "2px 2px 0px 0px #000" }}>
                      <span className="text-xs font-black text-black/30 w-5 text-center">{i + 1}</span>
                      <span className="font-black text-sm uppercase flex-1">{ex.exerciseName}</span>
                      <span className="text-xs font-bold text-black/50">{ex.targetSets}×{ex.targetReps}</span>
                      {ex.targetWeightKg > 0 && <span className="neo-badge bg-[#FFD93D] text-[9px] py-0.5">{ex.targetWeightKg}kg</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
