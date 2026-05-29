"use client";

import { useState, useTransition } from "react";
import { createExercise } from "@/app/actions";
import { Plus, X, Dumbbell } from "lucide-react";

const CATEGORIES = ["Chest", "Back", "Legs", "Shoulders", "Arms", "Core", "Cardio", "Other"];
const EQUIPMENT = ["Barbell", "Dumbbell", "Bodyweight", "Machine", "Cable", "Kettlebell", "Other"];
const METRIC_TYPES = [
  { val: "weight",     label: "Weight + Reps" },
  { val: "bodyweight", label: "Bodyweight"    },
  { val: "time",       label: "Time"          },
  { val: "distance",   label: "Distance"      },
];

export default function CreateExerciseForm() {
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Chest");
  const [muscleGroup, setMuscleGroup] = useState("");
  const [equipment, setEquipment] = useState("Barbell");
  const [metricType, setMetricType] = useState("weight");
  const [notes, setNotes] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    startTransition(async () => {
      await createExercise({ name, category, muscleGroup: muscleGroup || category, equipment, metricType, notes: notes || undefined });
      setName(""); setMuscleGroup(""); setNotes(""); setIsOpen(false);
    });
  };

  if (!isOpen) return (
    <button onClick={() => setIsOpen(true)} className="neo-btn neo-btn-muted w-full py-4 text-base gap-2">
      <Plus className="w-5 h-5" /> Create Custom Exercise
    </button>
  );

  return (
    <div className="neo-card animate-pop-in">
      <div className="flex items-center justify-between p-5 border-b-4 border-black bg-[#C4B5FD]">
        <div className="flex items-center gap-2"><Dumbbell className="w-5 h-5" /><h3 className="font-black text-lg uppercase">New Exercise</h3></div>
        <button onClick={() => setIsOpen(false)} className="neo-btn neo-btn-white w-9 h-9 p-0"><X className="w-4 h-4" /></button>
      </div>
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="neo-label">Exercise Name *</label><input required type="text" placeholder="e.g. Close-Grip Bench Press" value={name} onChange={e => setName(e.target.value)} className="neo-input" /></div>
          <div><label className="neo-label">Primary Muscle</label><input type="text" placeholder="e.g. Triceps" value={muscleGroup} onChange={e => setMuscleGroup(e.target.value)} className="neo-input" /></div>
        </div>
        <div>
          <label className="neo-label">Category</label>
          <div className="flex flex-wrap gap-2">{CATEGORIES.map(c => <button key={c} type="button" onClick={() => setCategory(c)} className={`neo-btn px-3 py-2 text-xs ${category === c ? "neo-btn-primary" : "neo-btn-white"}`}>{c}</button>)}</div>
        </div>
        <div>
          <label className="neo-label">Equipment</label>
          <div className="flex flex-wrap gap-2">{EQUIPMENT.map(e => <button key={e} type="button" onClick={() => setEquipment(e)} className={`neo-btn px-3 py-2 text-xs ${equipment === e ? "neo-btn-secondary" : "neo-btn-white"}`}>{e}</button>)}</div>
        </div>
        <div>
          <label className="neo-label">Tracking Type</label>
          <div className="flex flex-wrap gap-2">{METRIC_TYPES.map(m => <button key={m.val} type="button" onClick={() => setMetricType(m.val)} className={`neo-btn px-3 py-2 text-xs ${metricType === m.val ? "neo-btn-muted" : "neo-btn-white"}`}>{m.label}</button>)}</div>
        </div>
        <div><label className="neo-label">Notes / Cues</label><input type="text" placeholder="e.g. Keep elbows tucked, full ROM" value={notes} onChange={e => setNotes(e.target.value)} className="neo-input" /></div>
        <button type="submit" disabled={isPending} className="neo-btn neo-btn-black w-full py-4 text-sm gap-2">{isPending ? "Saving..." : "Save Exercise ✓"}</button>
      </form>
    </div>
  );
}
