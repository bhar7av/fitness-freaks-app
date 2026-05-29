"use client";

import { useState, useTransition } from "react";
import { addCommunityPost } from "@/app/actions";
import { Send, X } from "lucide-react";

const CATEGORIES = ["Cardio", "Strength", "Flexibility", "Sports", "Other"];
const catBg: Record<string, string> = { Cardio: "bg-[#FF6B6B]", Strength: "bg-[#FFD93D]", Flexibility: "bg-[#C4B5FD]", Sports: "bg-white", Other: "bg-[#FFFDF5]" };

export default function AddCommunityPostForm() {
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState("");
  const [workoutCategory, setWorkoutCategory] = useState("Cardio");
  const [durationMinutes, setDurationMinutes] = useState(45);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    startTransition(async () => {
      await addCommunityPost({ content: content.trim(), workoutCategory, durationMinutes: Number(durationMinutes) });
      setContent("");
      setIsOpen(false);
    });
  };

  if (!isOpen) {
    return (
      <button onClick={() => setIsOpen(true)} className="neo-btn neo-btn-secondary w-full py-4 text-base gap-2">
        <Send className="w-5 h-5" /> Share to Feed
      </button>
    );
  }

  return (
    <div className="neo-card animate-pop-in">
      <div className="flex items-center justify-between p-5 border-b-4 border-black bg-[#FF6B6B]">
        <div className="flex items-center gap-2">
          <Send className="w-5 h-5" />
          <h3 className="font-black text-lg uppercase">Share to Community</h3>
        </div>
        <button onClick={() => setIsOpen(false)} className="neo-btn neo-btn-white w-9 h-9 p-0">
          <X className="w-4 h-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <div>
          <label className="neo-label">Your message *</label>
          <textarea required rows={3} placeholder="What workout did you conquer today? Share your progress..."
            value={content} onChange={(e) => setContent(e.target.value)} className="neo-textarea" />
        </div>

        <div>
          <label className="neo-label">Category</label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button key={cat} type="button" onClick={() => setWorkoutCategory(cat)}
                className={`neo-btn px-3 py-2 text-xs ${workoutCategory === cat ? `${catBg[cat]} border-black` : "bg-white border-black opacity-60"}`}
                style={workoutCategory === cat ? { boxShadow: "4px 4px 0px 0px #000" } : { boxShadow: "2px 2px 0px 0px #000" }}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="neo-label">Duration (minutes)</label>
          <input type="number" min="1" max="600" value={durationMinutes}
            onChange={(e) => setDurationMinutes(Number(e.target.value))} className="neo-input" />
        </div>

        <button type="submit" disabled={isPending} className="neo-btn neo-btn-black w-full py-4 text-sm gap-2">
          <Send className="w-4 h-4" />
          {isPending ? "Posting..." : "Publish Post ✓"}
        </button>
      </form>
    </div>
  );
}
