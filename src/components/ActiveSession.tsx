"use client";

import { useState, useEffect, useRef, useCallback, useTransition } from "react";
import { createWorkoutSession, logSet, completeSession, getExerciseLastSession } from "@/app/actions";
import { useWakeLock, useVibrate, useNotifications } from "@/hooks/useSensors";
import { Play, Square, Plus, Trash2, RotateCcw, Bell, BellOff, ChevronDown, ChevronUp, Copy, X, CheckCircle2 } from "lucide-react";

type RoutineExercise = { exerciseId: number; exerciseName: string; targetSets: number; targetReps: number; targetWeightKg: number };
type Routine = { id: number; name: string; folder?: string | null; exercises: RoutineExercise[] };
type SetEntry = { id?: number; weightKg: number | ""; reps: number | ""; rpe?: number | ""; isWarmup?: boolean; logged: boolean };
type ExerciseBlock = { exerciseId: number; exerciseName: string; sets: SetEntry[]; lastSession: { weightKg: number; reps: number }[] };

const PLATE_SETS = [
  { kg: 25, color: "bg-red-500" }, { kg: 20, color: "bg-blue-500" }, { kg: 15, color: "bg-yellow-400" },
  { kg: 10, color: "bg-green-500" }, { kg: 5, color: "bg-white" }, { kg: 2.5, color: "bg-red-300" },
  { kg: 1.25, color: "bg-yellow-200" }, { kg: 1, color: "bg-white" }, { kg: 0.5, color: "bg-white" },
];
const BAR_WEIGHT = 20;

function PlatesKeyboard({ weight, onChange }: { weight: number | ""; onChange: (w: number | "") => void }) {
  const [showPlates, setShowPlates] = useState(false);
  const platesPerSide: { plate: typeof PLATE_SETS[0]; count: number }[] = [];
  const numWeight = Number(weight) || 0;
  let remaining = Math.max(0, numWeight - BAR_WEIGHT) / 2;
  for (const plate of PLATE_SETS) {
    const cnt = Math.floor(remaining / plate.kg);
    if (cnt > 0) { platesPerSide.push({ plate, count: cnt }); remaining -= cnt * plate.kg; }
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <input type="number" step="0.5" min="0" required value={weight}
          onChange={e => onChange(e.target.value === "" ? "" : Number(e.target.value))}
          className="neo-input w-24 text-center text-lg font-black invalid:border-[#FF6B6B]" />
        <span className="font-bold text-sm">kg</span>
        <button type="button" onClick={() => setShowPlates(!showPlates)}
          className={`neo-btn text-xs px-2 py-1.5 gap-1 ${showPlates ? "neo-btn-secondary" : "neo-btn-white"}`}>
          🏋️ Plates {showPlates ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      </div>
      {showPlates && (
        <div className="mt-2 border-4 border-black p-3 bg-[#FFFDF5] space-y-3" style={{ boxShadow: "4px 4px 0px 0px #000" }}>
          {/* Visual bar */}
          <div className="flex items-center justify-center gap-1 h-8 overflow-x-auto">
            <div className="w-3 h-6 bg-gray-400 border-2 border-black flex-shrink-0" title={`Bar: ${BAR_WEIGHT}kg`} />
            <div className="w-16 h-4 bg-gray-300 border-2 border-black flex-shrink-0" />
            {platesPerSide.map(({ plate, count }, i) =>
              Array.from({ length: count }).map((_, j) => (
                <div key={`${i}-${j}`} className={`${plate.color} border-2 border-black flex-shrink-0`}
                  style={{ width: `${Math.max(8, plate.kg * 1.2)}px`, height: `${Math.min(32, 16 + plate.kg * 0.8)}px` }}
                  title={`${plate.kg}kg`} />
              ))
            )}
            <div className="w-4 h-4 bg-gray-300 border-2 border-black flex-shrink-0" />
          </div>
          <div className="text-center text-[10px] font-bold text-black/50">
            {platesPerSide.map(p => `${p.count}×${p.plate.kg}kg`).join(" + ")} per side {platesPerSide.length === 0 && "— bar only"}
          </div>
          {/* Plate tap buttons */}
          <div className="grid grid-cols-5 gap-1.5">
            {PLATE_SETS.map(plate => (
              <div key={plate.kg} className="flex flex-col gap-1">
                <button type="button" onClick={() => onChange(Math.round((numWeight + plate.kg * 2) * 100) / 100)}
                  className={`${plate.color} border-4 border-black text-[9px] font-black py-1.5 text-center hover:opacity-80 active:translate-y-0.5`}
                  style={{ boxShadow: "2px 2px 0px 0px #000" }}>
                  +{plate.kg}
                </button>
                <button type="button" onClick={() => onChange(Math.max(BAR_WEIGHT, Math.round((numWeight - plate.kg * 2) * 100) / 100))}
                  className="bg-white border-4 border-black text-[9px] font-black py-1.5 text-center hover:bg-gray-50 active:translate-y-0.5"
                  style={{ boxShadow: "2px 2px 0px 0px #000" }}>
                  -{plate.kg}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function RestTimer({ seconds, onReset }: { seconds: number; onReset: () => void }) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const urgent = seconds <= 10 && seconds > 0;
  return (
    <div className={`flex items-center gap-3 border-4 border-black px-4 py-3 ${urgent ? "bg-[#FF6B6B] animate-pulse-ring" : seconds === 0 ? "bg-[#FFD93D]" : "bg-[#FFFDF5]"}`}
      style={{ boxShadow: "4px 4px 0px 0px #000" }}>
      <div className="text-center">
        <div className="text-[9px] font-black uppercase tracking-wider text-black/50">Rest Timer</div>
        <div className="text-2xl font-black tabular-nums leading-none">
          {mins}:{String(secs).padStart(2, "0")}
        </div>
      </div>
      <button type="button" onClick={onReset} className="neo-btn neo-btn-white w-9 h-9 p-0 ml-auto">
        <RotateCcw className="w-4 h-4" />
      </button>
      {seconds === 0 && <span className="text-xs font-black uppercase">GO! 🚀</span>}
    </div>
  );
}

const DEFAULT_REST = 120; // 2 minutes

export default function ActiveSession({ routines, preselectedRoutine, allExercises }: {
  routines: Routine[];
  preselectedRoutine?: { id: number; name: string; exercises: RoutineExercise[] };
  allExercises: { id: number; name: string; category: string }[];
}) {
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [sessionName, setSessionName] = useState(preselectedRoutine?.name || "");
  const [selectedRoutine, setSelectedRoutine] = useState<Routine | undefined>(preselectedRoutine ? routines.find(r => r.id === preselectedRoutine.id) : undefined);
  const [exercises, setExercises] = useState<ExerciseBlock[]>([]);
  const [exSearch, setExSearch] = useState("");
  const [searchResults, setSearchResults] = useState<{ id: number; name: string; category: string }[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [restSeconds, setRestSeconds] = useState(0);
  const [restActive, setRestActive] = useState(false);
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [isComplete, setIsComplete] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const { acquire: acquireWakeLock, release: releaseWakeLock } = useWakeLock();
  const { vibrate } = useVibrate();
  const { requestPermission, notify } = useNotifications();

  // Elapsed timer
  useEffect(() => {
    if (!sessionActive) return;
    timerRef.current = setInterval(() => setElapsedSeconds(s => s + 1), 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [sessionActive]);

  // Rest countdown
  useEffect(() => {
    if (!restActive || restSeconds <= 0) return;
    const t = setTimeout(() => {
      setRestSeconds(s => {
        if (s - 1 === 0) {
          vibrate([200, 100, 200]);
          if (notifEnabled) notify("⏰ Rest Complete!", "Time to smash the next set. Let's go!");
          setRestActive(false);
        }
        return s - 1;
      });
    }, 1000);
    return () => clearTimeout(t);
  }, [restActive, restSeconds, vibrate, notify, notifEnabled]);

  const startSession = async () => {
    const name = sessionName.trim() || "Quick Session";
    startTransition(async () => {
      const session = await createWorkoutSession({ name, routineId: selectedRoutine?.id });
      setSessionId(session.id);
      setSessionActive(true);
      acquireWakeLock();

      // Pre-populate exercises from routine
      if (selectedRoutine) {
        const blocks: ExerciseBlock[] = selectedRoutine.exercises.map(ex => ({
          exerciseId: ex.exerciseId,
          exerciseName: ex.exerciseName,
          lastSession: [],
          sets: Array.from({ length: ex.targetSets }, () => ({
            weightKg: ex.targetWeightKg, reps: ex.targetReps, logged: false,
          })),
        }));
        setExercises(blocks);
        // Load last session data for each exercise
        for (let i = 0; i < blocks.length; i++) {
          const history = await getExerciseLastSession(blocks[i].exerciseName);
          setExercises(prev => prev.map((b, bi) => bi === i ? { ...b, lastSession: history.slice(0, 6).map(h => ({ weightKg: h.weightKg, reps: h.reps })) } : b));
        }
      }
    });
  };

  // Filter exercises client-side from the prop — avoids a full DB fetch on every keystroke
  const searchExercises = useCallback((q: string) => {
    if (q.length < 1) { setSearchResults([]); return; }
    setSearchResults(allExercises.filter(e => e.name.toLowerCase().includes(q.toLowerCase())).slice(0, 8));
  }, [allExercises]);

  useEffect(() => { searchExercises(exSearch); }, [exSearch, searchExercises]);

  const addExerciseBlock = async (ex: { id: number; name: string }) => {
    const last = await getExerciseLastSession(ex.name);
    setExercises(prev => [...prev, {
      exerciseId: ex.id, exerciseName: ex.name,
      lastSession: last.slice(0, 6).map(h => ({ weightKg: h.weightKg, reps: h.reps })),
      sets: [{ weightKg: last[0]?.weightKg || 0, reps: last[0]?.reps || 10, logged: false }],
    }]);
    setExSearch("");
  };

  const updateSet = (exIdx: number, setIdx: number, field: keyof SetEntry, value: number | boolean | "") => {
    setExercises(prev => prev.map((ex, ei) => ei !== exIdx ? ex : {
      ...ex, sets: ex.sets.map((s, si) => si !== setIdx ? s : { ...s, [field]: value }),
    }));
  };

  const logSetAction = async (exIdx: number, setIdx: number) => {
    const ex = exercises[exIdx];
    const set = ex.sets[setIdx];
    if (!sessionId || set.logged) return;
    startTransition(async () => {
      await logSet({
        sessionId, exerciseId: ex.exerciseId, exerciseName: ex.exerciseName,
        setNumber: setIdx + 1, weightKg: Number(set.weightKg) || 0, reps: Number(set.reps) || 0,
      });
    });
    updateSet(exIdx, setIdx, "logged", true);
    vibrate(100);
    setRestSeconds(DEFAULT_REST);
    setRestActive(true);
  };

  const replicateLastSet = (exIdx: number) => {
    const ex = exercises[exIdx];
    const lastLogged = [...ex.sets].reverse().find(s => s.logged);
    if (!lastLogged) return;
    setExercises(prev => prev.map((e, ei) => ei !== exIdx ? e : {
      ...e, sets: [...e.sets, { weightKg: lastLogged.weightKg, reps: lastLogged.reps, logged: false }],
    }));
  };

  const addSet = (exIdx: number) => {
    const ex = exercises[exIdx];
    const last = ex.sets[ex.sets.length - 1];
    setExercises(prev => prev.map((e, ei) => ei !== exIdx ? e : {
      ...e, sets: [...e.sets, { weightKg: last?.weightKg || 0, reps: last?.reps || 10, logged: false }],
    }));
  };

  const removeSet = (exIdx: number, setIdx: number) => {
    setExercises(prev => prev.map((e, ei) => ei !== exIdx ? e : {
      ...e, sets: e.sets.filter((_, si) => si !== setIdx),
    }));
  };

  const finishSession = async () => {
    if (!sessionId) return;
    startTransition(async () => {
      await completeSession(sessionId, { durationMinutes: Math.round(elapsedSeconds / 60) });
      releaseWakeLock();
      setIsComplete(true);
      setSessionActive(false);
    });
  };

  const totalVolume = exercises.reduce((sum, ex) => sum + ex.sets.filter(s => s.logged).reduce((s2, set) => s2 + (Number(set.weightKg)||0) * (Number(set.reps)||0), 0), 0);
  const totalSetsLogged = exercises.reduce((sum, ex) => sum + ex.sets.filter(s => s.logged).length, 0);
  const elapsedMins = Math.floor(elapsedSeconds / 60);
  const elapsedSecs = elapsedSeconds % 60;

  // Session complete screen
  if (isComplete) {
    return (
      <div className="neo-card p-8 text-center space-y-5 animate-pop-in">
        <div className="w-20 h-20 bg-[#FFD93D] border-4 border-black flex items-center justify-center mx-auto text-4xl" style={{ boxShadow: "4px 4px 0px 0px #000" }}>🏆</div>
        <h2 className="text-3xl font-black uppercase">Session Complete!</h2>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Duration", val: `${elapsedMins}m ${elapsedSecs}s` },
            { label: "Total Volume", val: `${Math.round(totalVolume).toLocaleString()}kg` },
            { label: "Sets Logged", val: totalSetsLogged },
          ].map(({ label, val }) => (
            <div key={label} className="border-4 border-black bg-[#FFFDF5] p-3" style={{ boxShadow: "3px 3px 0px 0px #000" }}>
              <span className="text-[9px] font-black uppercase text-black/40 block">{label}</span>
              <span className="font-black text-xl">{val}</span>
            </div>
          ))}
        </div>
        <button onClick={() => { setIsComplete(false); setElapsedSeconds(0); setExercises([]); setSessionId(null); }}
          className="neo-btn neo-btn-primary w-full py-4 text-sm">Start Another Session</button>
      </div>
    );
  }

  // Pre-session setup
  if (!sessionActive) {
    return (
      <div className="neo-card p-5 space-y-5">
        <h2 className="text-[10px] font-black uppercase tracking-widest text-black/50">Session Setup</h2>

        <div>
          <label className="neo-label">Session Name</label>
          <input type="text" placeholder="e.g. Push Day · Monday" value={sessionName}
            onChange={e => setSessionName(e.target.value)} className="neo-input" />
        </div>

        {routines.length > 0 && (
          <div>
            <label className="neo-label">Select Routine (Optional)</label>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setSelectedRoutine(undefined)}
                className={`neo-btn px-3 py-2 text-xs ${!selectedRoutine ? "neo-btn-secondary" : "neo-btn-white"}`}>Blank</button>
              {routines.slice(0, 6).map(r => (
                <button key={r.id} type="button" onClick={() => { setSelectedRoutine(r); setSessionName(r.name); }}
                  className={`neo-btn px-3 py-2 text-xs ${selectedRoutine?.id === r.id ? "neo-btn-secondary" : "neo-btn-white"}`}>
                  {r.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <button onClick={startSession} disabled={isPending}
          className="neo-btn neo-btn-primary w-full py-5 text-base gap-2">
          <Play className="w-5 h-5 fill-black" />
          {isPending ? "Starting..." : "Start Training Session"}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Session Header */}
      <div className="neo-card p-4 bg-[#FF6B6B]">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="text-[9px] font-black uppercase tracking-widest text-black/50">Active Session</div>
            <div className="font-black text-lg uppercase">{sessionName}</div>
          </div>
          <div className="flex items-center gap-2">
            <div className="border-4 border-black bg-black text-white px-3 py-1.5 text-center" style={{ boxShadow: "2px 2px 0px 0px #000" }}>
              <div className="text-[9px] font-black uppercase text-white/60">Time</div>
              <div className="font-black text-sm tabular-nums">{elapsedMins}:{String(elapsedSecs).padStart(2, "0")}</div>
            </div>
            <div className="border-4 border-black bg-[#FFD93D] px-3 py-1.5 text-center" style={{ boxShadow: "2px 2px 0px 0px #000" }}>
              <div className="text-[9px] font-black uppercase">Volume</div>
              <div className="font-black text-sm">{Math.round(totalVolume)}kg</div>
            </div>
            <button onClick={finishSession} disabled={isPending}
              className="neo-btn neo-btn-black px-3 py-2 text-xs gap-1">
              <Square className="w-3.5 h-3.5 fill-white" /> Finish
            </button>
          </div>
        </div>
      </div>

      {/* Rest Timer */}
      {(restActive || restSeconds > 0) && (
        <RestTimer seconds={restSeconds} onReset={() => { setRestSeconds(DEFAULT_REST); setRestActive(true); }} />
      )}

      {/* Notification Toggle */}
      <div className="flex items-center justify-end">
        <button onClick={async () => {
          if (!notifEnabled) { const ok = await requestPermission(); if (ok) setNotifEnabled(true); }
          else setNotifEnabled(false);
        }} className={`neo-btn px-3 py-2 text-xs gap-1.5 ${notifEnabled ? "neo-btn-secondary" : "neo-btn-white"}`}>
          {notifEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
          Rest Alerts {notifEnabled ? "On" : "Off"}
        </button>
      </div>

      {/* Exercise Blocks */}
      {exercises.map((ex, exIdx) => (
        <div key={exIdx} className="neo-card">
          <div className="flex items-center justify-between p-4 border-b-4 border-black bg-[#FFFDF5]">
            <h3 className="font-black text-base uppercase tracking-tight">{ex.exerciseName}</h3>
            <div className="flex items-center gap-2">
              <button onClick={() => replicateLastSet(exIdx)} className="neo-btn neo-btn-white px-2 py-1.5 text-[10px] gap-1">
                <Copy className="w-3 h-3" />Rep
              </button>
              <button onClick={() => setExercises(prev => prev.filter((_, i) => i !== exIdx))}
                className="neo-btn neo-btn-primary w-8 h-8 p-0"><X className="w-3.5 h-3.5" /></button>
            </div>
          </div>

          {/* Last Session Comparison */}
          {ex.lastSession.length > 0 && (
            <div className="px-4 py-2 border-b-2 border-black/10 bg-[#C4B5FD]/20 flex items-center gap-2 flex-wrap">
              <span className="text-[9px] font-black uppercase text-black/40">Last:</span>
              {ex.lastSession.slice(0, 4).map((s, i) => (
                <span key={i} className="text-[10px] font-black bg-[#C4B5FD] border-2 border-black px-1.5 py-0.5">{s.weightKg}kg×{s.reps}</span>
              ))}
            </div>
          )}

          <div className="p-4 space-y-2">
            {/* Set Headers */}
            <div className="grid grid-cols-[2rem_1fr_5rem_5rem_2.5rem] gap-2 text-[9px] font-black uppercase text-black/40 px-1">
              <span>#</span><span>Weight</span><span>Reps</span><span>RPE</span><span></span>
            </div>

            {ex.sets.map((set, setIdx) => (
              <div key={setIdx} className={`border-4 border-black p-2 flex items-center gap-2 transition-colors ${set.logged ? "bg-[#FFD93D]" : "bg-white"}`}
                style={{ boxShadow: "2px 2px 0px 0px #000" }}>
                <span className={`w-6 text-center text-xs font-black flex-shrink-0 ${set.isWarmup ? "text-[#FF6B6B]" : ""}`}>
                  {set.isWarmup ? "W" : setIdx + 1}
                </span>

                {/* Weight with plates keyboard */}
                <div className="flex-1 min-w-0">
                  <PlatesKeyboard weight={set.weightKg}
                    onChange={v => updateSet(exIdx, setIdx, "weightKg", v)} />
                </div>

                <input type="number" min="0" required value={set.reps}
                  onChange={e => updateSet(exIdx, setIdx, "reps", e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-16 border-4 border-black px-1 py-1.5 text-sm font-black text-center outline-none focus:bg-[#FFD93D] invalid:border-[#FF6B6B]" />

                <input type="number" min="1" max="10" placeholder="—" value={set.rpe || ""}
                  onChange={e => updateSet(exIdx, setIdx, "rpe", e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-10 border-4 border-black px-1 py-1.5 text-xs font-black text-center outline-none focus:bg-[#C4B5FD]" />

                {set.logged ? (
                  <div className="w-9 h-9 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-5 h-5 text-black fill-[#FFD93D]" />
                  </div>
                ) : (
                  <div className="flex gap-1 flex-shrink-0">
                    <button onClick={() => logSetAction(exIdx, setIdx)}
                      className="neo-btn neo-btn-secondary w-9 h-9 p-0 text-xs">✓</button>
                    <button onClick={() => removeSet(exIdx, setIdx)}
                      className="neo-btn neo-btn-primary w-7 h-9 p-0 text-xs"><Trash2 className="w-3 h-3" /></button>
                  </div>
                )}
              </div>
            ))}

            <button onClick={() => addSet(exIdx)} className="neo-btn neo-btn-white w-full py-2.5 text-xs gap-1.5">
              <Plus className="w-3.5 h-3.5" /> Add Set
            </button>
          </div>
        </div>
      ))}

      {/* Add Exercise Search */}
      <div className="neo-card p-4 space-y-3">
        <label className="neo-label">Add Exercise</label>
        <input type="text" placeholder="Search exercises to add..." value={exSearch}
          onChange={e => setExSearch(e.target.value)} className="neo-input" />
        {searchResults.length > 0 && (
          <div className="border-4 border-black bg-white" style={{ boxShadow: "4px 4px 0px 0px #000" }}>
            {searchResults.map(ex => (
              <button key={ex.id} onClick={() => addExerciseBlock(ex)}
                className="w-full text-left px-4 py-3 border-b-2 border-black/10 hover:bg-[#FFD93D] font-bold text-sm uppercase flex items-center justify-between">
                <span>{ex.name}</span>
                <span className="text-[10px] font-bold text-black/40">{ex.category}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
