"use server";

import { db } from "@/db";
import {
  profiles, workouts, workoutSets, meals, weightLogs, communityPosts,
  exercises, routines, routineExercises, workoutSessions, sessionSets,
} from "@/db/schema";
import { seedDatabase } from "@/db/seed";
import { eq, desc, asc, gte, lte, and, count, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { auth, currentUser } from "@clerk/nextjs/server";

// ── PROFILE ───────────────────────────────────────────────────────────────────

export async function getProfile() {
  const { userId } = await auth();

  if (!userId) {
    // No auth (e.g. local dev without Clerk keys) — fall back to seed profile
    await seedDatabase();
    const allProfiles = await db.select().from(profiles).limit(1);
    if (allProfiles.length === 0) {
      const [p] = await db.insert(profiles).values({ name: "Alex Rivera", avatar: "🏃‍♂️" }).returning();
      return p;
    }
    return allProfiles[0];
  }

  // Find profile for this Clerk user
  const existing = await db.select().from(profiles).where(eq(profiles.clerkUserId, userId)).limit(1);
  if (existing.length > 0) return existing[0];

  // First time — create a new profile for this user
  const clerkUser = await currentUser();
  const name = clerkUser?.firstName
    ? `${clerkUser.firstName}${clerkUser.lastName ? " " + clerkUser.lastName : ""}`
    : clerkUser?.username || "Fitness Fan";
  const [newProfile] = await db.insert(profiles).values({
    clerkUserId: userId,
    name,
    avatar: "🏋️",
  }).returning();
  return newProfile;
}


export async function updateProfile(data: {
  name: string; avatar: string; heightCm: number; weightKg: number;
  targetWeightKg: number; dailyStepGoal: number; dailyCalorieBurnGoal: number; dailyCalorieIntakeGoal: number;
}) {
  const profile = await getProfile();
  await db.update(profiles).set(data).where(eq(profiles.id, profile.id));
  // Only log a weight entry if the weight value actually changed
  if (data.weightKg !== profile.weightKg) {
    await db.insert(weightLogs).values({ profileId: profile.id, weightKg: data.weightKg, date: new Date().toISOString().split("T")[0], notes: "Profile update" });
  }
  revalidatePath("/"); revalidatePath("/settings"); revalidatePath("/body");
}

// ── WORKOUTS (legacy) ─────────────────────────────────────────────────────────

export async function getWorkouts(filters?: { category?: string; startDate?: string; endDate?: string }) {
  const profile = await getProfile();
  let conditions = [eq(workouts.profileId, profile.id)];
  if (filters?.category && filters.category !== "All") conditions.push(eq(workouts.category, filters.category));
  if (filters?.startDate) conditions.push(gte(workouts.date, filters.startDate));
  if (filters?.endDate) conditions.push(lte(workouts.date, filters.endDate));

  const results = await db.select().from(workouts).where(and(...conditions)).orderBy(desc(workouts.date), desc(workouts.createdAt));

  // Only fetch sets that belong to the returned workouts (fix: was fetching ALL sets)
  const workoutIds = results.map(w => w.id);
  const allSets = workoutIds.length > 0
    ? await db.select().from(workoutSets).where(inArray(workoutSets.workoutId, workoutIds))
    : [];
  return results.map(w => ({ ...w, sets: allSets.filter(s => s.workoutId === w.id) }));
}

export async function addWorkout(data: {
  title: string; category: string; durationMinutes: number; caloriesBurned: number;
  stepsCount: number; date: string; notes?: string;
  sets?: { exerciseName: string; sets: number; reps: number; weightKg: number }[];
}) {
  const profile = await getProfile();
  const [newWorkout] = await db.insert(workouts).values({
    profileId: profile.id, title: data.title, category: data.category,
    durationMinutes: data.durationMinutes, caloriesBurned: data.caloriesBurned,
    stepsCount: data.stepsCount, date: data.date, notes: data.notes || null,
  }).returning();
  if (data.sets && data.sets.length > 0) {
    await db.insert(workoutSets).values(data.sets.map(s => ({ workoutId: newWorkout.id, exerciseName: s.exerciseName, sets: s.sets, reps: s.reps, weightKg: s.weightKg })));
  }
  revalidatePath("/"); revalidatePath("/workouts");
  return newWorkout;
}

export async function deleteWorkout(id: number) {
  await db.delete(workouts).where(eq(workouts.id, id));
  revalidatePath("/"); revalidatePath("/workouts");
}

// ── MEALS ─────────────────────────────────────────────────────────────────────

export async function getMeals(date?: string) {
  const profile = await getProfile();
  let conditions = [eq(meals.profileId, profile.id)];
  if (date) conditions.push(eq(meals.date, date));
  return await db.select().from(meals).where(and(...conditions)).orderBy(desc(meals.date), desc(meals.createdAt));
}

export async function addMeal(data: { name: string; mealType: string; calories: number; proteinG: number; carbsG: number; fatG: number; date: string; }) {
  const profile = await getProfile();
  const [newMeal] = await db.insert(meals).values({ profileId: profile.id, ...data }).returning();
  revalidatePath("/"); revalidatePath("/nutrition");
  return newMeal;
}

export async function deleteMeal(id: number) {
  await db.delete(meals).where(eq(meals.id, id));
  revalidatePath("/"); revalidatePath("/nutrition");
}

// ── WEIGHT LOGS ───────────────────────────────────────────────────────────────

export async function getWeightLogs() {
  const profile = await getProfile();
  return await db.select().from(weightLogs).where(eq(weightLogs.profileId, profile.id)).orderBy(desc(weightLogs.date), desc(weightLogs.createdAt));
}

export async function addWeightLog(data: { weightKg: number; date: string; notes?: string }) {
  const profile = await getProfile();
  const [newLog] = await db.insert(weightLogs).values({ profileId: profile.id, weightKg: data.weightKg, date: data.date, notes: data.notes || null }).returning();
  await db.update(profiles).set({ weightKg: data.weightKg }).where(eq(profiles.id, profile.id));
  revalidatePath("/"); revalidatePath("/body"); revalidatePath("/settings");
  return newLog;
}

export async function deleteWeightLog(id: number) {
  await db.delete(weightLogs).where(eq(weightLogs.id, id));
  revalidatePath("/body");
}

// ── COMMUNITY ─────────────────────────────────────────────────────────────────

export async function getCommunityPosts() {
  return await db.select().from(communityPosts).orderBy(desc(communityPosts.createdAt)).limit(50);
}

export async function addCommunityPost(data: { content: string; workoutCategory: string; durationMinutes: number }) {
  const profile = await getProfile();
  const [newPost] = await db.insert(communityPosts).values({ userName: profile.name, userAvatar: profile.avatar, content: data.content, workoutCategory: data.workoutCategory, durationMinutes: data.durationMinutes, likesCount: 0 }).returning();
  revalidatePath("/community");
  return newPost;
}

export async function likeCommunityPost(id: number) {
  const post = await db.select().from(communityPosts).where(eq(communityPosts.id, id));
  if (post.length > 0) {
    await db.update(communityPosts).set({ likesCount: post[0].likesCount + 1 }).where(eq(communityPosts.id, id));
    revalidatePath("/community");
  }
}

// ── EXERCISES ─────────────────────────────────────────────────────────────────

export async function getExercises(category?: string) {
  if (category && category !== "All") {
    return await db.select().from(exercises).where(eq(exercises.category, category)).orderBy(asc(exercises.name));
  }
  return await db.select().from(exercises).orderBy(asc(exercises.category), asc(exercises.name));
}

export async function createExercise(data: {
  name: string; category: string; muscleGroup: string; equipment: string;
  metricType: string; notes?: string;
}) {
  const [ex] = await db.insert(exercises).values({ ...data, notes: data.notes || null, isCustom: 1 }).returning();
  revalidatePath("/exercises");
  return ex;
}

// Get history for an exercise (for 1RM calculation and comparison)
export async function getExerciseHistory(exerciseId: number, limit = 10) {
  const sets = await db.select().from(sessionSets)
    .where(eq(sessionSets.exerciseId, exerciseId))
    .orderBy(desc(sessionSets.completedAt))
    .limit(limit * 10); // fetch extra, group by session
  return sets;
}

export async function getExerciseLastSession(exerciseName: string) {
  // Get the most recent sets for an exercise by name
  const sets = await db.select().from(sessionSets)
    .where(eq(sessionSets.exerciseName, exerciseName))
    .orderBy(desc(sessionSets.completedAt))
    .limit(20);
  return sets;
}

// ── ROUTINES ──────────────────────────────────────────────────────────────────

export async function getRoutines() {
  const profile = await getProfile();
  const rts = await db.select().from(routines).where(eq(routines.profileId, profile.id)).orderBy(desc(routines.createdAt));

  // Only fetch exercises for the returned routines (fix: was fetching ALL routine exercises)
  const routineIds = rts.map(r => r.id);
  const allExs = routineIds.length > 0
    ? await db.select().from(routineExercises).where(inArray(routineExercises.routineId, routineIds))
    : [];
  return rts.map(r => ({ ...r, exercises: allExs.filter(e => e.routineId === r.id).sort((a, b) => a.orderIndex - b.orderIndex) }));
}

export async function createRoutine(data: { name: string; description?: string; folder?: string }) {
  const profile = await getProfile();
  const [rt] = await db.insert(routines).values({ profileId: profile.id, name: data.name, description: data.description || null, folder: data.folder || null }).returning();
  revalidatePath("/routines"); revalidatePath("/session");
  return rt;
}

export async function addExerciseToRoutine(data: {
  routineId: number; exerciseId: number; exerciseName: string;
  targetSets: number; targetReps: number; targetWeightKg: number; notes?: string;
}) {
  // Get current max order index
  const existing = await db.select().from(routineExercises).where(eq(routineExercises.routineId, data.routineId));
  const orderIndex = existing.length;
  const [re] = await db.insert(routineExercises).values({ ...data, orderIndex, notes: data.notes || null }).returning();
  revalidatePath("/routines");
  return re;
}

export async function removeExerciseFromRoutine(id: number) {
  await db.delete(routineExercises).where(eq(routineExercises.id, id));
  revalidatePath("/routines");
}

export async function deleteRoutine(id: number) {
  await db.delete(routines).where(eq(routines.id, id));
  revalidatePath("/routines"); revalidatePath("/session");
}

// ── WORKOUT SESSIONS ──────────────────────────────────────────────────────────

export async function createWorkoutSession(data: { name: string; routineId?: number }) {
  const profile = await getProfile();
  const [session] = await db.insert(workoutSessions).values({
    profileId: profile.id,
    name: data.name,
    routineId: data.routineId || null,
    totalVolume: 0, totalSets: 0, durationMinutes: 0,
  }).returning();
  revalidatePath("/session");
  return session;
}

export async function logSet(data: {
  sessionId: number; exerciseId: number; exerciseName: string;
  setNumber: number; weightKg: number; reps: number; rpe?: number; isWarmup?: boolean;
}) {
  const [set] = await db.insert(sessionSets).values({
    sessionId: data.sessionId,
    exerciseId: data.exerciseId,
    exerciseName: data.exerciseName,
    setNumber: data.setNumber,
    weightKg: data.weightKg,
    reps: data.reps,
    rpe: data.rpe || null,
    isWarmup: data.isWarmup ? 1 : 0,
  }).returning();
  return set;
}

export async function completeSession(sessionId: number, data: { notes?: string; durationMinutes: number }) {
  // Calculate totals
  const sets = await db.select().from(sessionSets).where(eq(sessionSets.sessionId, sessionId));
  const totalVolume = sets.reduce((sum, s) => sum + s.weightKg * s.reps, 0);
  const totalSets = sets.filter(s => s.isWarmup === 0).length;

  await db.update(workoutSessions).set({
    completedAt: new Date(),
    notes: data.notes || null,
    totalVolume, totalSets,
    durationMinutes: data.durationMinutes,
  }).where(eq(workoutSessions.id, sessionId));

  revalidatePath("/"); revalidatePath("/session"); revalidatePath("/analytics");
}

export async function getSessionHistory(limit = 20) {
  const profile = await getProfile();
  const sessions = await db.select().from(workoutSessions)
    .where(eq(workoutSessions.profileId, profile.id))
    .orderBy(desc(workoutSessions.startedAt))
    .limit(limit);

  // Only fetch sets for the returned sessions (fix: was fetching ALL session sets)
  const sessionIds = sessions.map(s => s.id);
  const setsAll = sessionIds.length > 0
    ? await db.select().from(sessionSets).where(inArray(sessionSets.sessionId, sessionIds))
    : [];

  return sessions
    .filter(s => s.completedAt !== null)
    .map(s => ({ ...s, sets: setsAll.filter(st => st.sessionId === s.id) }));
}

export async function getSessionById(id: number) {
  const [session] = await db.select().from(workoutSessions).where(eq(workoutSessions.id, id));
  if (!session) return null;
  const sets = await db.select().from(sessionSets).where(eq(sessionSets.sessionId, id)).orderBy(asc(sessionSets.completedAt));
  return { ...session, sets };
}

export async function deleteSession(id: number) {
  await db.delete(workoutSessions).where(eq(workoutSessions.id, id));
  revalidatePath("/session");
}

// Get personal records per exercise — scoped to the current profile
export async function getPersonalRecords() {
  const profile = await getProfile();

  // Get session IDs for this profile only
  const userSessions = await db.select({ id: workoutSessions.id })
    .from(workoutSessions)
    .where(eq(workoutSessions.profileId, profile.id));
  const sessionIds = userSessions.map(s => s.id);
  if (sessionIds.length === 0) return {};

  const allSets = await db.select().from(sessionSets)
    .where(inArray(sessionSets.sessionId, sessionIds))
    .orderBy(desc(sessionSets.completedAt));

  const prMap: Record<string, { weightKg: number; reps: number; date: string }> = {};
  for (const set of allSets) {
    const existing = prMap[set.exerciseName];
    if (!existing || set.weightKg > existing.weightKg || (set.weightKg === existing.weightKg && set.reps > existing.reps)) {
      prMap[set.exerciseName] = { weightKg: set.weightKg, reps: set.reps, date: set.completedAt?.toISOString().split("T")[0] || "" };
    }
  }
  return prMap;
}

// Strength history for graphs (per exercise) — scoped to the current profile
export async function getStrengthHistory(exerciseName: string) {
  const profile = await getProfile();

  // Get session IDs for this profile only
  const userSessions = await db.select({ id: workoutSessions.id })
    .from(workoutSessions)
    .where(eq(workoutSessions.profileId, profile.id));
  const sessionIds = userSessions.map(s => s.id);
  if (sessionIds.length === 0) return [];

  const sets = await db.select().from(sessionSets)
    .where(and(
      eq(sessionSets.exerciseName, exerciseName),
      inArray(sessionSets.sessionId, sessionIds),
    ))
    .orderBy(asc(sessionSets.completedAt));

  // Group by session/date, take max weight×reps (estimated 1RM)
  const grouped: Record<string, number> = {};
  for (const set of sets) {
    const date = set.completedAt?.toISOString().split("T")[0] || "";
    const e1rm = set.weightKg * (1 + set.reps / 30); // Epley
    if (!grouped[date] || e1rm > grouped[date]) grouped[date] = Math.round(e1rm * 10) / 10;
  }
  return Object.entries(grouped).map(([date, e1rm]) => ({ date, e1rm }));
}

// ── ANALYTICS (consolidated) ──────────────────────────────────────────────────

export async function getAnalyticsData() {
  const [prMap, history, allExercises] = await Promise.all([
    getPersonalRecords(),
    getSessionHistory(20),
    getExercises(),
  ]);
  return { prMap, history, allExercises };
}
