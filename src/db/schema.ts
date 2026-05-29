import { pgTable, serial, text, integer, timestamp, doublePrecision } from "drizzle-orm/pg-core";

// ── Existing Tables ──────────────────────────────────────────────────────────

export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  clerkUserId: text("clerk_user_id").unique(), // null for legacy seed profile
  name: text("name").notNull(),
  avatar: text("avatar").notNull().default("🏋️"),
  heightCm: doublePrecision("height_cm").notNull().default(175),
  weightKg: doublePrecision("weight_kg").notNull().default(70),
  targetWeightKg: doublePrecision("target_weight_kg").notNull().default(65),
  dailyStepGoal: integer("daily_step_goal").notNull().default(10000),
  dailyCalorieBurnGoal: integer("daily_calorie_burn_goal").notNull().default(600),
  dailyCalorieIntakeGoal: integer("daily_calorie_intake_goal").notNull().default(2000),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const workouts = pgTable("workouts", {
  id: serial("id").primaryKey(),
  profileId: integer("profile_id").references(() => profiles.id, { onDelete: "cascade" }).notNull(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  caloriesBurned: integer("calories_burned").notNull(),
  stepsCount: integer("steps_count").default(0).notNull(),
  date: text("date").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const workoutSets = pgTable("workout_sets", {
  id: serial("id").primaryKey(),
  workoutId: integer("workout_id").references(() => workouts.id, { onDelete: "cascade" }).notNull(),
  exerciseName: text("exercise_name").notNull(),
  sets: integer("sets").notNull(),
  reps: integer("reps").notNull(),
  weightKg: doublePrecision("weight_kg").notNull(),
});

export const meals = pgTable("meals", {
  id: serial("id").primaryKey(),
  profileId: integer("profile_id").references(() => profiles.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  mealType: text("meal_type").notNull(),
  calories: integer("calories").notNull(),
  proteinG: integer("protein_g").notNull().default(0),
  carbsG: integer("carbs_g").notNull().default(0),
  fatG: integer("fat_g").notNull().default(0),
  date: text("date").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const weightLogs = pgTable("weight_logs", {
  id: serial("id").primaryKey(),
  profileId: integer("profile_id").references(() => profiles.id, { onDelete: "cascade" }).notNull(),
  weightKg: doublePrecision("weight_kg").notNull(),
  date: text("date").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const communityPosts = pgTable("community_posts", {
  id: serial("id").primaryKey(),
  userName: text("user_name").notNull(),
  userAvatar: text("user_avatar").notNull(),
  content: text("content").notNull(),
  workoutCategory: text("workout_category").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  likesCount: integer("likes_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ── New Tables ───────────────────────────────────────────────────────────────

// Exercise library (built-in + custom)
export const exercises = pgTable("exercises", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(), // Chest, Back, Legs, Shoulders, Arms, Core, Cardio, Other
  muscleGroup: text("muscle_group").notNull(), // Primary muscle targeted
  equipment: text("equipment").notNull().default("Barbell"), // Barbell, Dumbbell, Bodyweight, Machine, Cable, Kettlebell, Other
  metricType: text("metric_type").notNull().default("weight"), // weight, bodyweight, time, distance
  notes: text("notes"),
  isCustom: integer("is_custom").notNull().default(0), // 0=built-in, 1=user-created
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Workout routines / plans
export const routines = pgTable("routines", {
  id: serial("id").primaryKey(),
  profileId: integer("profile_id").references(() => profiles.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  folder: text("folder"), // e.g., "PPL", "Upper/Lower"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Exercises within a routine
export const routineExercises = pgTable("routine_exercises", {
  id: serial("id").primaryKey(),
  routineId: integer("routine_id").references(() => routines.id, { onDelete: "cascade" }).notNull(),
  exerciseId: integer("exercise_id").notNull(),
  exerciseName: text("exercise_name").notNull(),
  orderIndex: integer("order_index").notNull().default(0),
  targetSets: integer("target_sets").notNull().default(3),
  targetReps: integer("target_reps").notNull().default(10),
  targetWeightKg: doublePrecision("target_weight_kg").notNull().default(0),
  notes: text("notes"),
});

// Live / completed workout sessions
export const workoutSessions = pgTable("workout_sessions", {
  id: serial("id").primaryKey(),
  profileId: integer("profile_id").references(() => profiles.id, { onDelete: "cascade" }).notNull(),
  routineId: integer("routine_id"),
  name: text("name").notNull(),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
  notes: text("notes"),
  totalVolume: doublePrecision("total_volume").notNull().default(0),
  totalSets: integer("total_sets").notNull().default(0),
  durationMinutes: integer("duration_minutes").notNull().default(0),
});

// Individual sets within a session
export const sessionSets = pgTable("session_sets", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").references(() => workoutSessions.id, { onDelete: "cascade" }).notNull(),
  exerciseId: integer("exercise_id").notNull(),
  exerciseName: text("exercise_name").notNull(),
  setNumber: integer("set_number").notNull(),
  weightKg: doublePrecision("weight_kg").notNull().default(0),
  reps: integer("reps").notNull().default(0),
  rpe: integer("rpe"), // 1-10 Rate of Perceived Exertion
  isWarmup: integer("is_warmup").notNull().default(0),
  completedAt: timestamp("completed_at").defaultNow().notNull(),
});
