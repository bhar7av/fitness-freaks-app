"use client";

import { useState, useTransition } from "react";
import { createRoutine, addExerciseToRoutine, createExercise } from "@/app/actions";
import { Plus, X, FolderOpen, Sparkles, Trash2 } from "lucide-react";

type Exercise = { id: number; name: string; category: string; muscleGroup: string; equipment: string; metricType: string };

// Rule-based AI workout generator
const AI_TEMPLATES: Record<string, Record<string, { name: string; sets: number; reps: number }[]>> = {
  strength: {
    "3": [
      { name: "Barbell Squat", sets: 5, reps: 5 }, { name: "Barbell Bench Press", sets: 5, reps: 5 },
      { name: "Barbell Deadlift", sets: 3, reps: 5 }, { name: "Overhead Press", sets: 3, reps: 8 },
      { name: "Barbell Row", sets: 3, reps: 8 },
    ],
    "4": [
      { name: "Barbell Squat", sets: 5, reps: 5 }, { name: "Barbell Bench Press", sets: 4, reps: 6 },
      { name: "Barbell Deadlift", sets: 3, reps: 5 }, { name: "Overhead Press", sets: 4, reps: 6 },
      { name: "Barbell Row", sets: 4, reps: 6 }, { name: "Pull-Up", sets: 3, reps: 8 },
    ],
  },
  hypertrophy: {
    "3": [
      { name: "Barbell Bench Press", sets: 4, reps: 10 }, { name: "Incline Dumbbell Press", sets: 3, reps: 12 },
      { name: "Barbell Row", sets: 4, reps: 10 }, { name: "Lat Pulldown", sets: 3, reps: 12 },
      { name: "Barbell Squat", sets: 4, reps: 10 }, { name: "Romanian Deadlift", sets: 3, reps: 12 },
      { name: "Overhead Press", sets: 3, reps: 10 }, { name: "Dumbbell Curl", sets: 3, reps: 12 },
      { name: "Tricep Pushdown", sets: 3, reps: 12 },
    ],
    "4": [
      { name: "Barbell Bench Press", sets: 4, reps: 10 }, { name: "Incline Dumbbell Press", sets: 4, reps: 12 },
      { name: "Cable Fly", sets: 3, reps: 15 }, { name: "Barbell Row", sets: 4, reps: 10 },
      { name: "Lat Pulldown", sets: 4, reps: 12 }, { name: "Seated Cable Row", sets: 3, reps: 15 },
      { name: "Barbell Squat", sets: 4, reps: 10 }, { name: "Leg Press", sets: 4, reps: 12 },
      { name: "Romanian Deadlift", sets: 3, reps: 12 }, { name: "Leg Curl", sets: 3, reps: 15 },
    ],
  },
  endurance: {
    "3": [
      { name: "Running", sets: 1, reps: 30 }, { name: "Cycling", sets: 1, reps: 20 },
      { name: "Jump Rope", sets: 3, reps: 10 }, { name: "Plank", sets: 3, reps: 60 },
      { name: "Push-Up", sets: 3, reps: 20 }, { name: "Crunch", sets: 3, reps: 25 },
    ],
    "4": [
      { name: "Running", sets: 1, reps: 40 }, { name: "Rowing Machine", sets: 1, reps: 20 },
      { name: "Jump Rope", sets: 4, reps: 10 }, { name: "Plank", sets: 4, reps: 60 },
      { name: "Push-Up", sets: 4, reps: 25 }, { name: "Crunch", sets: 4, reps: 30 },
      { name: "Leg Raise", sets: 3, reps: 20 },
    ],
  },
};

export default function CreateRoutineForm({ exercises }: { exercises: Exercise[] }) {
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [folder, setFolder] = useState("");
  const [selectedExercises, setSelectedExercises] = useState<
    { exerciseId: number; exerciseName: string; targetSets: number | ""; targetReps: number | ""; targetWeightKg: number | "" }[]
  >([]);
  const [exSearch, setExSearch] = useState("");

  // AI state
  const [aiGoal, setAiGoal] = useState("hypertrophy");
  const [aiDays, setAiDays] = useState("3");

  const filteredEx = exercises.filter(e => e.name.toLowerCase().includes(exSearch.toLowerCase())).slice(0, 12);

  const addExercise = (ex: Exercise) => {
    if (selectedExercises.find(s => s.exerciseId === ex.id)) return;
    setSelectedExercises(prev => [...prev, { exerciseId: ex.id, exerciseName: ex.name, targetSets: 3, targetReps: 10, targetWeightKg: 0 }]);
    setExSearch("");
  };

  const handleCreateCustom = async () => {
    if (!exSearch.trim()) return;
    startTransition(async () => {
      const newEx = await createExercise({
        name: exSearch.trim(),
        category: "Custom",
        muscleGroup: "Other",
        equipment: "Other",
        metricType: "weight"
      });
      // The returning type from insert is slightly different (e.g. missing string types if not matched exactly), but it works because Exercise type is what we need.
      // @ts-ignore
      addExercise(newEx);
    });
  };

  const exactMatch = exercises.some(e => e.name.toLowerCase() === exSearch.toLowerCase());

  const applyAI = () => {
    const template = AI_TEMPLATES[aiGoal]?.[aiDays] || AI_TEMPLATES.hypertrophy["3"];
    setName(`${aiGoal.charAt(0).toUpperCase() + aiGoal.slice(1)} — ${aiDays}x/week`);
    setFolder("AI Generated");
    const mapped = template.map(t => {
      const ex = exercises.find(e => e.name === t.name);
      return { exerciseId: ex?.id || 0, exerciseName: t.name, targetSets: t.sets, targetReps: t.reps, targetWeightKg: 0 };
    }).filter(t => t.exerciseId > 0);
    setSelectedExercises(mapped);
    setShowAI(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || selectedExercises.length === 0) return;
    startTransition(async () => {
      const routine = await createRoutine({ name, description: description || undefined, folder: folder || undefined });
      for (const ex of selectedExercises) {
        await addExerciseToRoutine({ 
          routineId: routine.id, 
          exerciseId: ex.exerciseId,
          exerciseName: ex.exerciseName,
          targetSets: Number(ex.targetSets) || 1, 
          targetReps: Number(ex.targetReps) || 1, 
          targetWeightKg: Number(ex.targetWeightKg) || 0 
        });
      }
      setName(""); setDescription(""); setFolder(""); setSelectedExercises([]); setIsOpen(false);
    });
  };

  if (!isOpen) return (
    <button onClick={() => setIsOpen(true)} className="neo-btn neo-btn-secondary w-full py-4 text-base gap-2">
      <Plus className="w-5 h-5" /> Create New Routine
    </button>
  );

  return (
    <div className="neo-card animate-pop-in">
      <div className="flex items-center justify-between p-5 border-b-4 border-black bg-[#FFD93D]">
        <div className="flex items-center gap-2"><FolderOpen className="w-5 h-5" /><h3 className="font-black text-lg uppercase">New Routine</h3></div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowAI(!showAI)} className="neo-btn neo-btn-black px-3 py-1.5 text-xs gap-1"><Sparkles className="w-3.5 h-3.5" />AI</button>
          <button onClick={() => setIsOpen(false)} className="neo-btn neo-btn-white w-9 h-9 p-0"><X className="w-4 h-4" /></button>
        </div>
      </div>

      {/* AI Generator Panel */}
      {showAI && (
        <div className="p-5 border-b-4 border-black bg-[#C4B5FD] space-y-4">
          <h4 className="font-black text-sm uppercase">🤖 AI Workout Generator</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="neo-label">Goal</label>
              <div className="flex flex-col gap-2">
                {[["strength","💪 Strength"],["hypertrophy","🏋️ Hypertrophy"],["endurance","🏃 Endurance"]].map(([val, label]) => (
                  <button key={val} type="button" onClick={() => setAiGoal(val)}
                    className={`neo-btn px-3 py-2 text-xs ${aiGoal === val ? "neo-btn-primary" : "neo-btn-white"}`}>{label}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="neo-label">Days / Week</label>
              <div className="flex flex-col gap-2">
                {[["3","3 Days"],["4","4 Days"]].map(([val, label]) => (
                  <button key={val} type="button" onClick={() => setAiDays(val)}
                    className={`neo-btn px-3 py-2 text-xs ${aiDays === val ? "neo-btn-secondary" : "neo-btn-white"}`}>{label}</button>
                ))}
              </div>
            </div>
          </div>
          <button type="button" onClick={applyAI} className="neo-btn neo-btn-black w-full py-3 text-sm gap-2"><Sparkles className="w-4 h-4" />Generate Plan</button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-5 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="neo-label">Routine Name *</label><input required type="text" placeholder="e.g. Push Day A" value={name} onChange={e => setName(e.target.value)} className="neo-input" /></div>
          <div><label className="neo-label">Folder / Tag</label><input type="text" placeholder="e.g. PPL, Upper/Lower" value={folder} onChange={e => setFolder(e.target.value)} className="neo-input" /></div>
        </div>
        <div><label className="neo-label">Description</label><input type="text" placeholder="Optional notes about this routine..." value={description} onChange={e => setDescription(e.target.value)} className="neo-input" /></div>

        {/* Exercise Picker */}
        <div>
          <label className="neo-label">Add Exercises *</label>
          <input type="text" placeholder="Search exercises..." value={exSearch} onChange={e => setExSearch(e.target.value)} className="neo-input mb-2" />
          {exSearch && (
            <div className="border-4 border-black bg-white max-h-48 overflow-y-auto flex flex-col" style={{ boxShadow: "4px 4px 0px 0px #000" }}>
              {filteredEx.map(ex => (
                <button key={ex.id} type="button" onClick={() => addExercise(ex)}
                  className="w-full text-left px-4 py-2.5 border-b-2 border-black/10 hover:bg-[#FFD93D] font-bold text-sm uppercase flex items-center justify-between">
                  <span>{ex.name}</span>
                  <span className="text-[10px] text-black/40 font-bold">{ex.category}</span>
                </button>
              ))}
              {!exactMatch && (
                <button type="button" onClick={handleCreateCustom} disabled={isPending}
                  className="w-full text-left px-4 py-2.5 border-b-2 border-black/10 hover:bg-[#C4B5FD] font-black text-sm uppercase flex items-center justify-between">
                  <span>+ Create "{exSearch}"</span>
                  <span className="text-[10px] text-black/60 font-bold">Custom</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Selected Exercises */}
        {selectedExercises.length > 0 && (
          <div className="space-y-2">
            <label className="neo-label">Exercise List ({selectedExercises.length})</label>
            {selectedExercises.map((ex, idx) => (
              <div key={ex.exerciseId} className="border-4 border-black bg-[#FFFDF5] p-3 flex items-center gap-2 flex-wrap" style={{ boxShadow: "2px 2px 0px 0px #000" }}>
                <span className="font-black text-xs uppercase flex-1 min-w-[140px]">{ex.exerciseName}</span>
                <div className="flex items-center gap-2">
                  <div className="text-center">
                    <span className="text-[8px] font-black uppercase block text-black/40">Sets</span>
                    <input type="number" min="1" required value={ex.targetSets} onChange={e => { const u=[...selectedExercises]; u[idx]={...u[idx],targetSets:e.target.value === "" ? "" : Number(e.target.value)}; setSelectedExercises(u); }} className="w-12 border-4 border-black px-1 py-0.5 text-xs font-black text-center outline-none focus:bg-[#FFD93D] invalid:border-[#FF6B6B]" />
                  </div>
                  <div className="text-center">
                    <span className="text-[8px] font-black uppercase block text-black/40">Reps</span>
                    <input type="number" min="1" required value={ex.targetReps} onChange={e => { const u=[...selectedExercises]; u[idx]={...u[idx],targetReps:e.target.value === "" ? "" : Number(e.target.value)}; setSelectedExercises(u); }} className="w-12 border-4 border-black px-1 py-0.5 text-xs font-black text-center outline-none focus:bg-[#FFD93D] invalid:border-[#FF6B6B]" />
                  </div>
                  <div className="text-center">
                    <span className="text-[8px] font-black uppercase block text-black/40">kg</span>
                    <input type="number" min="0" step="2.5" required value={ex.targetWeightKg} onChange={e => { const u=[...selectedExercises]; u[idx]={...u[idx],targetWeightKg:e.target.value === "" ? "" : Number(e.target.value)}; setSelectedExercises(u); }} className="w-16 border-4 border-black px-1 py-0.5 text-xs font-black text-center outline-none focus:bg-[#FFD93D] invalid:border-[#FF6B6B]" />
                  </div>
                  <button type="button" onClick={() => setSelectedExercises(prev => prev.filter((_, i) => i !== idx))}
                    className="neo-btn neo-btn-primary w-8 h-8 p-0"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        )}

        <button type="submit" disabled={isPending || selectedExercises.length === 0} className="neo-btn neo-btn-black w-full py-4 text-sm gap-2 disabled:opacity-50">
          {isPending ? "Creating..." : `Save Routine (${selectedExercises.length} exercises) ✓`}
        </button>
      </form>
    </div>
  );
}
