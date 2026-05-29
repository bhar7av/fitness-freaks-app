"use client";

import { useState, useTransition } from "react";
import { updateProfile } from "@/app/actions";
import { Save, User, Target, Activity } from "lucide-react";

const AVATARS = ["🏃‍♂️", "🏋️", "🧘", "🚴‍♀️", "🏊‍♂️", "🥊", "⚡", "🔥", "🥑", "💪", "🎯", "⚽"];

export default function SettingsForm({
  profile,
}: {
  profile: {
    name: string; avatar: string; heightCm: number; weightKg: number;
    targetWeightKg: number; dailyStepGoal: number;
    dailyCalorieBurnGoal: number; dailyCalorieIntakeGoal: number;
  };
}) {
  const [isPending, startTransition] = useTransition();
  const [successMsg, setSuccessMsg] = useState("");

  const [name, setName] = useState(profile.name);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [heightCm, setHeightCm] = useState(profile.heightCm);
  const [weightKg, setWeightKg] = useState(profile.weightKg);
  const [targetWeightKg, setTargetWeightKg] = useState(profile.targetWeightKg);
  const [dailyStepGoal, setDailyStepGoal] = useState(profile.dailyStepGoal);
  const [dailyCalorieBurnGoal, setDailyCalorieBurnGoal] = useState(profile.dailyCalorieBurnGoal);
  const [dailyCalorieIntakeGoal, setDailyCalorieIntakeGoal] = useState(profile.dailyCalorieIntakeGoal);

  // Live BMI preview
  const liveBmi = heightCm > 0 ? Math.round((weightKg / Math.pow(heightCm / 100, 2)) * 10) / 10 : 0;
  const bmiLabel = liveBmi < 18.5 ? "Underweight" : liveBmi < 25 ? "Normal" : liveBmi < 30 ? "Overweight" : "Obese";
  const bmiBg = liveBmi < 18.5 ? "bg-[#C4B5FD]" : liveBmi < 25 ? "bg-[#FFD93D]" : "bg-[#FF6B6B]";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg("");
    startTransition(async () => {
      await updateProfile({ name, avatar, heightCm: Number(heightCm), weightKg: Number(weightKg), targetWeightKg: Number(targetWeightKg), dailyStepGoal: Number(dailyStepGoal), dailyCalorieBurnGoal: Number(dailyCalorieBurnGoal), dailyCalorieIntakeGoal: Number(dailyCalorieIntakeGoal) });
      setSuccessMsg("Profile updated successfully!");
      setTimeout(() => setSuccessMsg(""), 4000);
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {successMsg && (
        <div className="neo-card p-4 bg-[#FFD93D] animate-slideDown">
          <p className="font-black text-sm uppercase">✓ {successMsg}</p>
        </div>
      )}

      {/* ── Profile Info ──────────────────────────────────── */}
      <div className="neo-card">
        <div className="flex items-center gap-2 p-5 border-b-4 border-black bg-[#FFD93D]">
          <User className="w-5 h-5" />
          <h2 className="font-black text-base uppercase tracking-tight">Personal Profile</h2>
        </div>
        <div className="p-5 space-y-5">
          {/* Avatar preview */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 border-4 border-black bg-[#FFD93D] flex items-center justify-center text-3xl flex-shrink-0"
              style={{ boxShadow: "4px 4px 0px 0px #000" }}>
              {avatar}
            </div>
            <div className="flex-1">
              <label className="neo-label">Display Name *</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="neo-input" />
            </div>
          </div>

          <div>
            <label className="neo-label">Choose Avatar</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {AVATARS.map((emoji) => (
                <button key={emoji} type="button" onClick={() => setAvatar(emoji)}
                  className={`neo-btn w-12 h-12 text-xl p-0 ${avatar === emoji ? "neo-btn-secondary" : "neo-btn-white"}`}>
                  {emoji}
                </button>
              ))}
              <div className="flex items-center gap-2">
                <input type="text" maxLength={4} value={avatar} onChange={(e) => setAvatar(e.target.value)}
                  className="neo-input w-20 text-center text-2xl" placeholder="✏️" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Physical Metrics ──────────────────────────────── */}
      <div className="neo-card">
        <div className="flex items-center gap-2 p-5 border-b-4 border-black bg-[#C4B5FD]">
          <Activity className="w-5 h-5" />
          <h2 className="font-black text-base uppercase tracking-tight">Physical Metrics</h2>
          {/* Live BMI */}
          <div className={`ml-auto neo-badge ${bmiBg} text-[9px] py-0.5`}>BMI {liveBmi} — {bmiLabel}</div>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="neo-label">Height (cm) *</label>
              <input type="number" min="50" max="250" required value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))} className="neo-input" />
            </div>
            <div>
              <label className="neo-label">Current Weight (kg) *</label>
              <input type="number" step="0.1" min="20" max="300" required value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))} className="neo-input" />
            </div>
            <div>
              <label className="neo-label">Target Weight (kg) *</label>
              <input type="number" step="0.1" min="20" max="300" required value={targetWeightKg}
                onChange={(e) => setTargetWeightKg(Number(e.target.value))} className="neo-input" />
            </div>
          </div>
        </div>
      </div>

      {/* ── Daily Goals ───────────────────────────────────── */}
      <div className="neo-card">
        <div className="flex items-center gap-2 p-5 border-b-4 border-black bg-[#FF6B6B]">
          <Target className="w-5 h-5" />
          <h2 className="font-black text-base uppercase tracking-tight">Daily Performance Targets</h2>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: "Daily Step Goal", val: dailyStepGoal, setter: setDailyStepGoal, step: "500", min: "1000" },
              { label: "Calorie Burn Goal", val: dailyCalorieBurnGoal, setter: setDailyCalorieBurnGoal, step: "50", min: "100" },
              { label: "Food Intake Goal (kcal)", val: dailyCalorieIntakeGoal, setter: setDailyCalorieIntakeGoal, step: "50", min: "500" },
            ].map(({ label, val, setter, step, min }) => (
              <div key={label}>
                <label className="neo-label">{label} *</label>
                <input type="number" step={step} min={min} required value={val}
                  onChange={(e) => setter(Number(e.target.value))} className="neo-input" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <button type="submit" disabled={isPending}
        className="neo-btn neo-btn-black w-full py-5 text-base gap-2 disabled:opacity-50">
        <Save className="w-5 h-5" />
        {isPending ? "Saving Changes..." : "Save All Settings ✓"}
      </button>
    </form>
  );
}
