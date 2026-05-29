"use client";

import { useState, useTransition } from "react";
import { addWorkout } from "@/app/actions";
import { Plus, Trash2, Dumbbell, X, MapPin } from "lucide-react";
import { Geolocation } from "@capacitor/geolocation";

const CATEGORY_OPTS = [
  { val: "Cardio",      emoji: "🏃", bg: "bg-[#FF6B6B]" },
  { val: "Strength",    emoji: "🏋️", bg: "bg-[#FFD93D]" },
  { val: "Flexibility", emoji: "🧘", bg: "bg-[#C4B5FD]" },
  { val: "Sports",      emoji: "⚽", bg: "bg-white" },
  { val: "Other",       emoji: "⚡", bg: "bg-[#FFFDF5]" },
];

export default function LogWorkoutForm() {
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Cardio");
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [caloriesBurned, setCaloriesBurned] = useState(250);
  const [stepsCount, setStepsCount] = useState(0);
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");
  const [sets, setSets] = useState<{ exerciseName: string; sets: number; reps: number; weightKg: number }[]>([]);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);

  const fetchLocation = async () => {
    try {
      setIsFetchingLocation(true);
      const position = await Geolocation.getCurrentPosition();
      const newNotes = notes ? `${notes}\nLocation: ${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}` : `Location: ${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`;
      setNotes(newNotes);
    } catch (error) {
      console.error("Error fetching location", error);
      alert("Could not fetch location. Are permissions granted?");
    } finally {
      setIsFetchingLocation(false);
    }
  };

  const handleDurationChange = (mins: number, cat: string) => {
    setDurationMinutes(mins);
    const f = cat === "Strength" ? 6 : cat === "Flexibility" ? 3 : cat === "Sports" ? 9 : 8;
    setCaloriesBurned(mins * f);
  };
  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    handleDurationChange(durationMinutes, cat);
    if (cat !== "Strength") setSets([]);
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    startTransition(async () => {
      await addWorkout({ title, category, durationMinutes: Number(durationMinutes), caloriesBurned: Number(caloriesBurned), stepsCount: Number(stepsCount), date, notes: notes.trim() || undefined, sets: category === "Strength" ? sets : undefined });
      setTitle(""); setNotes(""); setSets([]); setIsOpen(false);
    });
  };

  if (!isOpen) {
    return (
      <button onClick={() => setIsOpen(true)}
        className="neo-btn neo-btn-primary w-full py-4 text-base gap-2">
        <Plus className="w-5 h-5" /> Log New Workout
      </button>
    );
  }

  return (
    <div className="neo-card animate-pop-in">
      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b-4 border-black bg-[#FFD93D]">
        <div className="flex items-center gap-2">
          <Dumbbell className="w-5 h-5" />
          <h3 className="font-black text-lg uppercase tracking-tight">Log Activity</h3>
        </div>
        <button onClick={() => setIsOpen(false)} className="neo-btn neo-btn-white w-9 h-9 p-0 text-xs">
          <X className="w-4 h-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-5 space-y-5">
        {/* Category Selector */}
        <div>
          <label className="neo-label">Category</label>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_OPTS.map(({ val, emoji, bg }) => (
              <button key={val} type="button" onClick={() => handleCategoryChange(val)}
                className={`neo-btn px-3 py-2 text-xs gap-1.5 ${category === val ? `${bg} border-black` : "bg-white border-black opacity-60"}`}
                style={category === val ? { boxShadow: "4px 4px 0px 0px #000" } : { boxShadow: "2px 2px 0px 0px #000" }}>
                <span>{emoji}</span>{val}
              </button>
            ))}
          </div>
        </div>

        {/* Title & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="neo-label">Workout Title *</label>
            <input type="text" required placeholder="e.g. Morning 5K Run" value={title} onChange={(e) => setTitle(e.target.value)} className="neo-input" />
          </div>
          <div>
            <label className="neo-label">Date *</label>
            <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="neo-input" />
          </div>
        </div>

        {/* Duration, Calories, Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="neo-label">Duration (min) *</label>
            <input type="number" min="1" max="600" required value={durationMinutes}
              onChange={(e) => handleDurationChange(Number(e.target.value), category)} className="neo-input" />
          </div>
          <div>
            <label className="neo-label">Calories Burned</label>
            <input type="number" min="0" required value={caloriesBurned}
              onChange={(e) => setCaloriesBurned(Number(e.target.value))} className="neo-input" />
          </div>
          <div>
            <label className="neo-label">Steps (optional)</label>
            <input type="number" min="0" value={stepsCount}
              onChange={(e) => setStepsCount(Number(e.target.value))} className="neo-input" />
          </div>
        </div>

        {/* Notes */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="neo-label mb-0">Notes / How it felt</label>
            <button type="button" onClick={fetchLocation} disabled={isFetchingLocation}
              className="neo-btn neo-btn-white px-2 py-1 text-[10px] gap-1 opacity-80 hover:opacity-100">
              <MapPin className="w-3 h-3" />
              {isFetchingLocation ? "Fetching..." : "Add Location"}
            </button>
          </div>
          <textarea placeholder="e.g. Hit a new PR! Felt strong today..." value={notes} rows={2}
            onChange={(e) => setNotes(e.target.value)} className="neo-textarea" />
        </div>

        {/* Strength Sets Builder */}
        {category === "Strength" && (
          <div className="border-4 border-black p-4 space-y-3 bg-[#FFFDF5]">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest">Strength Sets</span>
              <button type="button" onClick={() => setSets([...sets, { exerciseName: "Barbell Squat", sets: 3, reps: 10, weightKg: 60 }])}
                className="neo-btn neo-btn-secondary px-3 py-1.5 text-xs gap-1">
                <Plus className="w-3.5 h-3.5" /> Add Exercise
              </button>
            </div>
            {sets.length === 0 ? (
              <p className="text-xs font-bold text-black/40 uppercase">No exercises yet. Add one above.</p>
            ) : (
              <div className="space-y-2">
                {sets.map((set, idx) => (
                  <div key={idx} className="border-4 border-black bg-white p-2.5 flex items-center gap-2 flex-wrap">
                    <input type="text" placeholder="Exercise Name" required value={set.exerciseName}
                      onChange={(e) => { const u=[...sets]; u[idx]={...u[idx],exerciseName:e.target.value}; setSets(u); }}
                      className="flex-1 border-4 border-black px-2 py-1 text-xs font-bold outline-none focus:bg-[#FFD93D] min-w-[140px]" />
                    <div className="flex items-center gap-2">
                      <div className="text-center">
                        <span className="text-[8px] font-black uppercase block text-black/40">Sets</span>
                        <input type="number" min="1" required value={set.sets}
                          onChange={(e) => { const u=[...sets]; u[idx]={...u[idx],sets:Number(e.target.value)}; setSets(u); }}
                          className="w-12 border-4 border-black px-1 py-0.5 text-xs font-black text-center outline-none focus:bg-[#FFD93D]" />
                      </div>
                      <div className="text-center">
                        <span className="text-[8px] font-black uppercase block text-black/40">Reps</span>
                        <input type="number" min="1" required value={set.reps}
                          onChange={(e) => { const u=[...sets]; u[idx]={...u[idx],reps:Number(e.target.value)}; setSets(u); }}
                          className="w-12 border-4 border-black px-1 py-0.5 text-xs font-black text-center outline-none focus:bg-[#FFD93D]" />
                      </div>
                      <div className="text-center">
                        <span className="text-[8px] font-black uppercase block text-black/40">kg</span>
                        <input type="number" min="0" step="0.5" required value={set.weightKg}
                          onChange={(e) => { const u=[...sets]; u[idx]={...u[idx],weightKg:Number(e.target.value)}; setSets(u); }}
                          className="w-16 border-4 border-black px-1 py-0.5 text-xs font-black text-center outline-none focus:bg-[#FFD93D]" />
                      </div>
                      <button type="button" onClick={() => setSets(sets.filter((_,i) => i !== idx))}
                        className="neo-btn neo-btn-primary w-8 h-8 p-0 text-xs flex-shrink-0">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <button type="submit" disabled={isPending} className="neo-btn neo-btn-black w-full py-4 text-sm gap-2">
          {isPending ? "Saving Workout..." : "Save Workout ✓"}
        </button>
      </form>
    </div>
  );
}
