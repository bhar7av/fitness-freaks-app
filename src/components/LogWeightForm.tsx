"use client";

import { useState, useTransition } from "react";
import { addWeightLog } from "@/app/actions";
import { Plus, Scale, X } from "lucide-react";

export default function LogWeightForm({ currentWeight }: { currentWeight: number }) {
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const [weightKg, setWeightKg] = useState(currentWeight);
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weightKg) return;
    startTransition(async () => {
      await addWeightLog({ weightKg: Number(weightKg), date, notes: notes.trim() || undefined });
      setNotes(""); setIsOpen(false);
    });
  };

  if (!isOpen) {
    return (
      <button onClick={() => setIsOpen(true)} className="neo-btn neo-btn-primary w-full py-4 text-base gap-2">
        <Plus className="w-5 h-5" /> Log Body Weight
      </button>
    );
  }

  return (
    <div className="neo-card animate-pop-in">
      <div className="flex items-center justify-between p-5 border-b-4 border-black bg-[#FFD93D]">
        <div className="flex items-center gap-2">
          <Scale className="w-5 h-5" />
          <h3 className="font-black text-lg uppercase">Log New Weight</h3>
        </div>
        <button onClick={() => setIsOpen(false)} className="neo-btn neo-btn-white w-9 h-9 p-0">
          <X className="w-4 h-4" />
        </button>
      </div>
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="neo-label">Weight (kg) *</label>
            <input type="number" step="0.1" min="20" max="300" required value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))} className="neo-input" />
          </div>
          <div>
            <label className="neo-label">Date *</label>
            <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="neo-input" />
          </div>
          <div>
            <label className="neo-label">Notes</label>
            <input type="text" placeholder="e.g. Fasted morning" value={notes}
              onChange={(e) => setNotes(e.target.value)} className="neo-input" />
          </div>
        </div>
        <button type="submit" disabled={isPending} className="neo-btn neo-btn-black w-full py-4 text-sm gap-2">
          {isPending ? "Saving..." : "Save Weight ✓"}
        </button>
      </form>
    </div>
  );
}
