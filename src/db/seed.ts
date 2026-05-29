import { db } from "./index";
import { profiles, workouts, workoutSets, meals, weightLogs, communityPosts, exercises } from "./schema";
import { count } from "drizzle-orm";

const EXERCISE_LIBRARY = [
  // Chest
  { name: "Barbell Bench Press",       category: "Chest",     muscleGroup: "Pectorals",       equipment: "Barbell",     metricType: "weight" },
  { name: "Incline Dumbbell Press",    category: "Chest",     muscleGroup: "Upper Pecs",      equipment: "Dumbbell",    metricType: "weight" },
  { name: "Cable Fly",                 category: "Chest",     muscleGroup: "Pectorals",       equipment: "Cable",       metricType: "weight" },
  { name: "Push-Up",                   category: "Chest",     muscleGroup: "Pectorals",       equipment: "Bodyweight",  metricType: "bodyweight" },
  { name: "Dumbbell Fly",              category: "Chest",     muscleGroup: "Pectorals",       equipment: "Dumbbell",    metricType: "weight" },
  // Back
  { name: "Barbell Deadlift",          category: "Back",      muscleGroup: "Lower Back",      equipment: "Barbell",     metricType: "weight" },
  { name: "Pull-Up",                   category: "Back",      muscleGroup: "Lats",            equipment: "Bodyweight",  metricType: "bodyweight" },
  { name: "Barbell Row",               category: "Back",      muscleGroup: "Lats",            equipment: "Barbell",     metricType: "weight" },
  { name: "Lat Pulldown",              category: "Back",      muscleGroup: "Lats",            equipment: "Cable",       metricType: "weight" },
  { name: "Seated Cable Row",          category: "Back",      muscleGroup: "Rhomboids",       equipment: "Cable",       metricType: "weight" },
  { name: "T-Bar Row",                 category: "Back",      muscleGroup: "Lats",            equipment: "Barbell",     metricType: "weight" },
  // Legs
  { name: "Barbell Squat",             category: "Legs",      muscleGroup: "Quadriceps",      equipment: "Barbell",     metricType: "weight" },
  { name: "Romanian Deadlift",         category: "Legs",      muscleGroup: "Hamstrings",      equipment: "Barbell",     metricType: "weight" },
  { name: "Leg Press",                 category: "Legs",      muscleGroup: "Quadriceps",      equipment: "Machine",     metricType: "weight" },
  { name: "Leg Curl",                  category: "Legs",      muscleGroup: "Hamstrings",      equipment: "Machine",     metricType: "weight" },
  { name: "Leg Extension",             category: "Legs",      muscleGroup: "Quadriceps",      equipment: "Machine",     metricType: "weight" },
  { name: "Bulgarian Split Squat",     category: "Legs",      muscleGroup: "Quadriceps",      equipment: "Dumbbell",    metricType: "weight" },
  { name: "Walking Lunges",            category: "Legs",      muscleGroup: "Quadriceps",      equipment: "Dumbbell",    metricType: "weight" },
  { name: "Calf Raise",               category: "Legs",      muscleGroup: "Calves",          equipment: "Machine",     metricType: "weight" },
  // Shoulders
  { name: "Overhead Press",            category: "Shoulders", muscleGroup: "Deltoids",        equipment: "Barbell",     metricType: "weight" },
  { name: "Dumbbell Lateral Raise",    category: "Shoulders", muscleGroup: "Lateral Delts",   equipment: "Dumbbell",    metricType: "weight" },
  { name: "Dumbbell Shoulder Press",   category: "Shoulders", muscleGroup: "Deltoids",        equipment: "Dumbbell",    metricType: "weight" },
  { name: "Face Pull",                 category: "Shoulders", muscleGroup: "Rear Delts",      equipment: "Cable",       metricType: "weight" },
  { name: "Arnold Press",              category: "Shoulders", muscleGroup: "Deltoids",        equipment: "Dumbbell",    metricType: "weight" },
  // Arms
  { name: "Barbell Curl",              category: "Arms",      muscleGroup: "Biceps",          equipment: "Barbell",     metricType: "weight" },
  { name: "Dumbbell Curl",             category: "Arms",      muscleGroup: "Biceps",          equipment: "Dumbbell",    metricType: "weight" },
  { name: "Tricep Pushdown",           category: "Arms",      muscleGroup: "Triceps",         equipment: "Cable",       metricType: "weight" },
  { name: "Skull Crusher",             category: "Arms",      muscleGroup: "Triceps",         equipment: "Barbell",     metricType: "weight" },
  { name: "Hammer Curl",               category: "Arms",      muscleGroup: "Brachialis",      equipment: "Dumbbell",    metricType: "weight" },
  { name: "Overhead Tricep Extension", category: "Arms",      muscleGroup: "Triceps",         equipment: "Dumbbell",    metricType: "weight" },
  { name: "Preacher Curl",             category: "Arms",      muscleGroup: "Biceps",          equipment: "Barbell",     metricType: "weight" },
  // Core
  { name: "Plank",                     category: "Core",      muscleGroup: "Abs",             equipment: "Bodyweight",  metricType: "time" },
  { name: "Crunch",                    category: "Core",      muscleGroup: "Abs",             equipment: "Bodyweight",  metricType: "bodyweight" },
  { name: "Leg Raise",                 category: "Core",      muscleGroup: "Lower Abs",       equipment: "Bodyweight",  metricType: "bodyweight" },
  { name: "Cable Crunch",              category: "Core",      muscleGroup: "Abs",             equipment: "Cable",       metricType: "weight" },
  { name: "Ab Wheel Rollout",          category: "Core",      muscleGroup: "Abs",             equipment: "Other",       metricType: "bodyweight" },
  // Cardio
  { name: "Running",                   category: "Cardio",    muscleGroup: "Full Body",       equipment: "Other",       metricType: "distance" },
  { name: "Cycling",                   category: "Cardio",    muscleGroup: "Legs",            equipment: "Machine",     metricType: "distance" },
  { name: "Rowing Machine",            category: "Cardio",    muscleGroup: "Full Body",       equipment: "Machine",     metricType: "distance" },
  { name: "Jump Rope",                 category: "Cardio",    muscleGroup: "Full Body",       equipment: "Other",       metricType: "time" },
  { name: "Elliptical",                category: "Cardio",    muscleGroup: "Full Body",       equipment: "Machine",     metricType: "distance" },
];

export async function seedDatabase() {
  try {
    // Check if profiles already exist
    const profilesCount = await db.select({ value: count() }).from(profiles);
    if (profilesCount[0].value > 0) {
      return; // Already seeded
    }

    console.log("Seeding database with initial data...");

    // 1. Create Default Profile
    const [profile] = await db.insert(profiles).values({
      name: "Alex Rivera",
      avatar: "🏃‍♂️",
      heightCm: 178,
      weightKg: 74.5,
      targetWeightKg: 71.0,
      dailyStepGoal: 10000,
      dailyCalorieBurnGoal: 650,
      dailyCalorieIntakeGoal: 2200,
    }).returning();

    // Helper to get date string for N days ago
    const getDates = () => {
      const dates = [];
      const today = new Date();
      for (let i = 0; i <= 6; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        dates.push(`${year}-${month}-${day}`);
      }
      return dates; // [today, yesterday, 2 days ago, ...]
    };

    const dates = getDates();

    // 2. Insert Workouts
    const w1 = await db.insert(workouts).values({
      profileId: profile.id,
      title: "Morning 5K Run",
      category: "Cardio",
      durationMinutes: 32,
      caloriesBurned: 410,
      stepsCount: 6200,
      date: dates[0], // Today
      notes: "Felt strong! Maintained a good 6:20 min/km pace.",
    }).returning();

    const w2 = await db.insert(workouts).values({
      profileId: profile.id,
      title: "Upper Body Hypertrophy",
      category: "Strength",
      durationMinutes: 55,
      caloriesBurned: 320,
      stepsCount: 1500,
      date: dates[1], // Yesterday
      notes: "Focused on progressive overload on bench press.",
    }).returning();

    // Insert sets for the strength workout
    await db.insert(workoutSets).values([
      { workoutId: w2[0].id, exerciseName: "Barbell Bench Press", sets: 4, reps: 8, weightKg: 75 },
      { workoutId: w2[0].id, exerciseName: "Incline Dumbbell Press", sets: 3, reps: 10, weightKg: 26 },
      { workoutId: w2[0].id, exerciseName: "Overhead Triceps Extension", sets: 3, reps: 12, weightKg: 20 },
    ]);

    await db.insert(workouts).values({
      profileId: profile.id,
      title: "HIIT Core & Agility",
      category: "Cardio",
      durationMinutes: 25,
      caloriesBurned: 290,
      stepsCount: 3100,
      date: dates[2],
      notes: "Quick circuit, intense heart rate spikes.",
    });

    await db.insert(workouts).values({
      profileId: profile.id,
      title: "Leg Day & Squats",
      category: "Strength",
      durationMinutes: 60,
      caloriesBurned: 380,
      stepsCount: 2000,
      date: dates[3],
      notes: "Heavy back squats and walking lunges.",
    });

    await db.insert(workouts).values({
      profileId: profile.id,
      title: "Active Recovery Yoga",
      category: "Flexibility",
      durationMinutes: 40,
      caloriesBurned: 120,
      stepsCount: 800,
      date: dates[4],
      notes: "Much needed hip and hamstring stretching.",
    });

    await db.insert(workouts).values({
      profileId: profile.id,
      title: "Evening Trail Run",
      category: "Cardio",
      durationMinutes: 45,
      caloriesBurned: 520,
      stepsCount: 8400,
      date: dates[5],
      notes: "Beautiful sunset, elevation gain was challenging.",
    });

    // 3. Insert Meals for today and yesterday
    await db.insert(meals).values([
      // Today
      { profileId: profile.id, name: "Oatmeal with Protein Powder & Berries", mealType: "Breakfast", calories: 420, proteinG: 32, carbsG: 54, fatG: 8, date: dates[0] },
      { profileId: profile.id, name: "Grilled Chicken Breast with Quinoa & Broccoli", mealType: "Lunch", calories: 650, proteinG: 55, carbsG: 60, fatG: 12, date: dates[0] },
      { profileId: profile.id, name: "Whey Protein Shake & Almonds", mealType: "Snack", calories: 240, proteinG: 25, carbsG: 10, fatG: 11, date: dates[0] },
      { profileId: profile.id, name: "Baked Salmon with Sweet Potato", mealType: "Dinner", calories: 580, proteinG: 42, carbsG: 45, fatG: 22, date: dates[0] },

      // Yesterday
      { profileId: profile.id, name: "Scrambled Eggs & Avocado Toast", mealType: "Breakfast", calories: 480, proteinG: 22, carbsG: 35, fatG: 26, date: dates[1] },
      { profileId: profile.id, name: "Turkey Wrap with Mixed Greens", mealType: "Lunch", calories: 520, proteinG: 38, carbsG: 48, fatG: 14, date: dates[1] },
      { profileId: profile.id, name: "Greek Yogurt with Honey", mealType: "Snack", calories: 180, proteinG: 15, carbsG: 22, fatG: 3, date: dates[1] },
      { profileId: profile.id, name: "Lean Beef Stir Fry with Rice", mealType: "Dinner", calories: 710, proteinG: 48, carbsG: 75, fatG: 18, date: dates[1] },
    ]);

    // 4. Insert Weight Logs
    await db.insert(weightLogs).values([
      { profileId: profile.id, weightKg: 76.2, date: dates[6], notes: "Starting focused cut" },
      { profileId: profile.id, weightKg: 75.8, date: dates[4], notes: "Hydration levels normal" },
      { profileId: profile.id, weightKg: 75.1, date: dates[2], notes: "Feeling lighter after cardio days" },
      { profileId: profile.id, weightKg: 74.5, date: dates[0], notes: "Great progress this week!" },
    ]);

    // 5. Insert Community Posts
    await db.insert(communityPosts).values([
      {
        userName: "Sarah Jenkins",
        userAvatar: "🚴‍♀️",
        content: "Just smashed a 45-minute Peloton hill climb! Legs are completely on fire 🔥",
        workoutCategory: "Cardio",
        durationMinutes: 45,
        likesCount: 12,
      },
      {
        userName: "Marcus Chen",
        userAvatar: "🏋️‍♂️",
        content: "Hit a new Personal Record on Deadlifts today: 180kg for 3 reps! Hard work pays off.",
        workoutCategory: "Strength",
        durationMinutes: 75,
        likesCount: 24,
      },
      {
        userName: "Elena Rostova",
        userAvatar: "🧘‍♀️",
        content: "Completed 60 minutes of Vinyasa Flow. The perfect way to reset the mind and body.",
        workoutCategory: "Flexibility",
        durationMinutes: 60,
        likesCount: 8,
      },
      {
        userName: "David K.",
        userAvatar: "🏊‍♂️",
        content: "Swam 2000 meters non-stop this morning. High energy for the rest of the day!",
        workoutCategory: "Sports",
        durationMinutes: 50,
        likesCount: 15,
      },
    ]);

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
  }

  // Seed exercise library (idempotent - check first)
  try {
    const exCount = await db.select({ value: count() }).from(exercises);
    if (exCount[0].value === 0) {
      await db.insert(exercises).values(EXERCISE_LIBRARY);
      console.log(`Exercise library seeded: ${EXERCISE_LIBRARY.length} exercises`);
    }
  } catch (error) {
    console.error("Error seeding exercises:", error);
  }
}

// NOTE: This file is imported by the app. Do NOT add module-level code that calls process.exit()
// To run the seed standalone: npx tsx src/db/seed.ts
