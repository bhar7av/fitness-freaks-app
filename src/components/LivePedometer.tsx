"use client";

import { useState, useRef, useTransition, useEffect } from "react";
import { Motion } from "@capacitor/motion";
import { addWorkout } from "@/app/actions";
import { Footprints, Play, Square, Loader2 } from "lucide-react";

export default function LivePedometer({ stepsToday, stepGoal }: { stepsToday: number, stepGoal: number }) {
  const [isTracking, setIsTracking] = useState(false);
  const [steps, setSteps] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [isPending, startTransition] = useTransition();

  // We use refs for tracking so the listener callback has the latest data
  // without needing to be re-bound on every render.
  const stepsRef = useRef(0);
  const lastStepTimeRef = useRef(0);
  const listenerRef = useRef<any>(null);

  const startTracking = async () => {
    try {
      setErrorMsg("");
      
      // Request permission (Required for iOS 13+)
      // Usually, Motion.addListener will trigger this on iOS if needed, but we can catch errors
      setSteps(0);
      stepsRef.current = 0;
      lastStepTimeRef.current = Date.now();

      listenerRef.current = await Motion.addListener("accel", (event) => {
        // Calculate magnitude of the 3D acceleration vector
        // Gravity is included in event.accelerationIncludingGravity, or we can use event.acceleration
        // Let's use accelerationIncludingGravity. Normal is ~9.8.
        const acc = event.accelerationIncludingGravity;
        if (!acc) return;
        
        const x = acc.x || 0;
        const y = acc.y || 0;
        const z = acc.z || 0;
        
        const magnitude = Math.sqrt(x * x + y * y + z * z);
        
        // Threshold for a step (adjust based on sensitivity testing)
        // 9.8 is resting gravity. > 12.0 is a reasonable spike for walking/jogging in pocket
        const STEP_THRESHOLD = 12.5; 
        // Minimum time between steps to avoid double-counting a single footfall
        const COOLDOWN_MS = 300; 

        if (magnitude > STEP_THRESHOLD) {
          const now = Date.now();
          if (now - lastStepTimeRef.current > COOLDOWN_MS) {
            stepsRef.current += 1;
            setSteps(stepsRef.current);
            lastStepTimeRef.current = now;
          }
        }
      });

      setIsTracking(true);
    } catch (error) {
      console.error("Failed to start pedometer", error);
      setErrorMsg("Motion tracking blocked or unavailable on this device.");
    }
  };

  const stopAndLog = async () => {
    if (listenerRef.current) {
      try {
        await Motion.removeAllListeners();
      } catch (e) {
        console.error("Failed to remove listeners", e);
      }
      listenerRef.current = null;
    }
    
    setIsTracking(false);

    if (stepsRef.current > 0) {
      startTransition(async () => {
        const today = new Date().toISOString().split("T")[0];
        // Calculate rough estimates
        const mins = Math.max(1, Math.round(stepsRef.current / 100)); // ~100 steps per min
        const cals = Math.round(stepsRef.current * 0.04); // ~0.04 calories per step

        await addWorkout({
          title: "Live Walk Session",
          category: "Cardio",
          durationMinutes: mins,
          caloriesBurned: cals,
          stepsCount: stepsRef.current,
          date: today,
          notes: "Auto-logged from Live Pedometer.",
        });
        
        setSteps(0);
        stepsRef.current = 0;
      });
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (listenerRef.current) {
        Motion.removeAllListeners().catch(() => {});
      }
    };
  }, []);

  return (
    <div className="neo-card p-4 md:p-5 flex flex-col justify-between border-4 border-black bg-[#C4B5FD]" style={{ boxShadow: "4px 4px 0px 0px #000" }}>
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-black uppercase tracking-widest text-black/60">Live Pedometer</span>
        <div className="bg-white border-2 border-black p-1.5" style={{ boxShadow: "2px 2px 0px 0px #000" }}>
          <Footprints className="w-4 h-4 fill-black stroke-black" />
        </div>
      </div>
      
      <div className="my-4 text-center">
        {isTracking ? (
          <div className="animate-pulse">
            <span className="text-5xl font-black">{steps}</span>
            <p className="text-xs font-bold uppercase tracking-widest text-black/60 mt-1">Steps counting...</p>
          </div>
        ) : (
          <div className="text-left">
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-black">{stepsToday.toLocaleString()}</span>
              <span className="text-xs font-bold text-black/40">/ {stepGoal.toLocaleString()}</span>
            </div>
            <div className="neo-progress-track mt-2">
              <div className="neo-progress-fill bg-white border-r-2 border-black" style={{ width: `${Math.min(100, Math.round((stepsToday / stepGoal) * 100))}%` }} />
            </div>
            <p className="text-[10px] font-black uppercase tracking-wider text-black/60 mt-2">
              Tap below to track a walk live
            </p>
          </div>
        )}
      </div>

      {errorMsg && <p className="text-[10px] font-bold text-[#FF6B6B] mb-2">{errorMsg}</p>}

      <div className="mt-auto">
        {!isTracking ? (
          <button 
            onClick={startTracking}
            disabled={isPending}
            className="neo-btn neo-btn-black w-full py-2.5 text-xs gap-2"
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-white" />}
            {isPending ? "Saving..." : "Start Tracking"}
          </button>
        ) : (
          <button 
            onClick={stopAndLog}
            className="neo-btn bg-[#FF6B6B] border-4 border-black text-black hover:bg-[#ff5252] w-full py-2.5 text-xs gap-2"
            style={{ boxShadow: "2px 2px 0px 0px #000" }}
          >
            <Square className="w-4 h-4 fill-black" /> Stop & Save
          </button>
        )}
      </div>
    </div>
  );
}
