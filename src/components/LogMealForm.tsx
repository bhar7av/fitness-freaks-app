"use client";

import { useState, useTransition } from "react";
import { addMeal } from "@/app/actions";
import { Plus, Utensils, X, Sparkles } from "lucide-react";

const TEMPLATES = [
  { name: "Whey Protein Shake",    mealType: "Snack",     calories: 150, proteinG: 25, carbsG: 4,  fatG: 2  },
  { name: "Chicken Breast & Rice", mealType: "Lunch",     calories: 550, proteinG: 48, carbsG: 65, fatG: 8  },
  { name: "Oatmeal with Berries",  mealType: "Breakfast", calories: 320, proteinG: 12, carbsG: 54, fatG: 5  },
  { name: "Eggs & Avocado Toast",  mealType: "Breakfast", calories: 420, proteinG: 18, carbsG: 28, fatG: 24 },
  { name: "Baked Salmon & Greens", mealType: "Dinner",    calories: 520, proteinG: 40, carbsG: 15, fatG: 28 },
];

const MEAL_TYPES = ["Breakfast", "Lunch", "Dinner", "Snack"];
const mealTypeBg: Record<string, string> = { Breakfast: "bg-[#FFD93D]", Lunch: "bg-[#C4B5FD]", Dinner: "bg-[#FF6B6B]", Snack: "bg-white" };

export default function LogMealForm() {
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [mealType, setMealType] = useState("Breakfast");
  const [calories, setCalories] = useState(350);
  const [proteinG, setProteinG] = useState(20);
  const [carbsG, setCarbsG] = useState(40);
  const [fatG, setFatG] = useState(10);
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);

  const applyTemplate = (t: typeof TEMPLATES[0]) => {
    setName(t.name); setMealType(t.mealType); setCalories(t.calories);
    setProteinG(t.proteinG); setCarbsG(t.carbsG); setFatG(t.fatG);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    startTransition(async () => {
      await addMeal({ name, mealType, calories: Number(calories), proteinG: Number(proteinG), carbsG: Number(carbsG), fatG: Number(fatG), date });
      setName(""); setIsOpen(false);
    });
  };

  if (!isOpen) {
    return (
      <button onClick={() => setIsOpen(true)} className="neo-btn neo-btn-secondary w-full py-4 text-base gap-2">
        <Plus className="w-5 h-5" /> Log New Meal
      </button>
    );
  }

  return (
    <div className="neo-card animate-pop-in">
      <div className="flex items-center justify-between p-5 border-b-4 border-black bg-[#C4B5FD]">
        <div className="flex items-center gap-2">
          <Utensils className="w-5 h-5" />
          <h3 className="font-black text-lg uppercase tracking-tight">Log Nutrition</h3>
        </div>
        <button onClick={() => setIsOpen(false)} className="neo-btn neo-btn-white w-9 h-9 p-0">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-5 space-y-5">
        {/* Quick Templates */}
        <div>
          <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Quick-Fill Templates
          </div>
          <div className="flex flex-wrap gap-2">
            {TEMPLATES.map((t, i) => (
              <button key={i} type="button" onClick={() => applyTemplate(t)}
                className="neo-btn neo-btn-white px-3 py-1.5 text-[10px]">{t.name}</button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4 border-t-4 border-black">
          {/* Meal Type Selector */}
          <div>
            <label className="neo-label">Meal Type</label>
            <div className="flex flex-wrap gap-2">
              {MEAL_TYPES.map((type) => (
                <button key={type} type="button" onClick={() => setMealType(type)}
                  className={`neo-btn px-3 py-2 text-xs ${mealType === type ? `${mealTypeBg[type]} border-black` : "bg-white border-black opacity-60"}`}
                  style={mealType === type ? { boxShadow: "4px 4px 0px 0px #000" } : { boxShadow: "2px 2px 0px 0px #000" }}>
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="neo-label">Food / Meal Name *</label>
              <input type="text" required placeholder="e.g. Grilled Chicken Salad" value={name}
                onChange={(e) => setName(e.target.value)} className="neo-input" />
            </div>
            <div>
              <label className="neo-label">Date *</label>
              <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="neo-input" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Calories", val: calories, setter: setCalories, step: "1" },
              { label: "Protein g", val: proteinG, setter: setProteinG, step: "1" },
              { label: "Carbs g",   val: carbsG,   setter: setCarbsG,   step: "1" },
              { label: "Fat g",     val: fatG,     setter: setFatG,     step: "1" },
            ].map(({ label, val, setter, step }) => (
              <div key={label}>
                <label className="neo-label">{label}</label>
                <input type="number" min="0" step={step} required value={val}
                  onChange={(e) => setter(Number(e.target.value))} className="neo-input" />
              </div>
            ))}
          </div>

          <button type="submit" disabled={isPending} className="neo-btn neo-btn-black w-full py-4 text-sm gap-2">
            {isPending ? "Saving Meal..." : "Save Meal ✓"}
          </button>
        </form>
      </div>
    </div>
  );
}
