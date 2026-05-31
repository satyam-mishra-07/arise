import type { SQLiteDatabase } from 'expo-sqlite';
import { SEED_FOODS } from '../data/foodDatabase';
import { WORKOUT_A, WORKOUT_B, DAYS, SCHEDULE } from '../data/workoutDefaults';

export async function seedDatabase(db: SQLiteDatabase) {
  const existingFoods = await db.getAllAsync<{ count: number }>('SELECT COUNT(*) as count FROM food_database');
  if (existingFoods[0].count > 0) return;

  const insertFood = await db.prepareAsync(
    'INSERT INTO food_database (name, calories, protein, servingDesc, emoji, isCustom, category) VALUES (?, ?, ?, ?, ?, 0, ?)'
  );
  try {
    for (const food of SEED_FOODS) {
      await insertFood.executeAsync([food.name, food.calories, food.protein, food.servingDesc, food.emoji, food.category]);
    }
  } finally {
    await insertFood.finalizeAsync();
  }

  const insertPlan = await db.prepareAsync(
    'INSERT INTO workout_plans (name, dayLabel, isCustom) VALUES (?, ?, 0)'
  );
  try {
    await insertPlan.executeAsync(['Day A - Push + Legs', 'Day A']);
    await insertPlan.executeAsync(['Day B - Core + Posture', 'Day B']);
  } finally {
    await insertPlan.finalizeAsync();
  }

  const insertExercise = await db.prepareAsync(
    'INSERT INTO workout_plan_exercises (planId, exerciseName, sets, reps, sortOrder) VALUES (?, ?, ?, ?, ?)'
  );
  try {
    for (let i = 0; i < WORKOUT_A.length; i++) {
      await insertExercise.executeAsync([1, WORKOUT_A[i].name, WORKOUT_A[i].sets, WORKOUT_A[i].reps, i]);
    }
    for (let i = 0; i < WORKOUT_B.length; i++) {
      await insertExercise.executeAsync([2, WORKOUT_B[i].name, WORKOUT_B[i].sets, WORKOUT_B[i].reps, i]);
    }
  } finally {
    await insertExercise.finalizeAsync();
  }

  await db.runAsync(
    'INSERT OR IGNORE INTO user_profile (id, startWeight, targetWeight, currentWeight, dailyCalorieGoal, dailyProteinGoal, dailyWaterGoal, onboarded) VALUES (1, ?, ?, ?, 2500, 100, 8, 0)',
    52, 60, 52
  );

  await db.runAsync(
    'INSERT OR IGNORE INTO hunter_progression (id, currentRank, totalXp, currentLevel) VALUES (1, ?, ?, ?)',
    'E', 0, 1
  );
}
