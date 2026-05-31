import { sqliteTable, text, integer, real, primaryKey } from 'drizzle-orm/sqlite-core';

export const userProfile = sqliteTable('user_profile', {
  id: integer('id').primaryKey().default(1),
  startWeight: real('startWeight').notNull(),
  targetWeight: real('targetWeight').notNull(),
  currentWeight: real('currentWeight'),
  dailyCalorieGoal: real('dailyCalorieGoal').notNull().default(2500),
  dailyProteinGoal: real('dailyProteinGoal').notNull().default(100),
  dailyWaterGoal: integer('dailyWaterGoal').notNull().default(8),
  onboarded: integer('onboarded').notNull().default(0),
  createdAt: text('createdAt').notNull().default('datetime(\'now\')'),
});

export const dailyLogs = sqliteTable('daily_logs', {
  date: text('date').primaryKey(),
  weight: real('weight'),
  waterIntake: integer('waterIntake').default(0),
  calories: real('calories').default(0),
  protein: real('protein').default(0),
  notes: text('notes').default(''),
  xpEarned: integer('xpEarned').default(0),
});

export const workouts = sqliteTable('workouts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  date: text('date').notNull(),
  workoutType: text('workoutType').notNull(),
  planName: text('planName'),
  completed: integer('completed').default(0),
  completionPercentage: real('completionPercentage').default(0),
  isExcused: integer('isExcused').default(0),
  createdAt: text('createdAt').notNull().default('datetime(\'now\')'),
});

export const exerciseLogs = sqliteTable('exercise_logs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  workoutId: integer('workoutId').notNull().references(() => workouts.id, { onDelete: 'cascade' }),
  exerciseName: text('exerciseName').notNull(),
  sets: integer('sets').default(0),
  reps: text('reps').default(''),
  completed: integer('completed').default(0),
});

export const nutritionLogs = sqliteTable('nutrition_logs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  date: text('date').notNull(),
  foodName: text('foodName').notNull(),
  servings: real('servings').default(1),
  calories: real('calories').default(0),
  protein: real('protein').default(0),
  createdAt: text('createdAt').notNull().default('datetime(\'now\')'),
});

export const foodDatabase = sqliteTable('food_database', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  calories: real('calories').default(0),
  protein: real('protein').default(0),
  servingDesc: text('servingDesc').default(''),
  emoji: text('emoji').default('🍽️'),
  isCustom: integer('isCustom').default(0),
  category: text('category').default('other'),
});

export const workoutPlans = sqliteTable('workout_plans', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  dayLabel: text('dayLabel'),
  isCustom: integer('isCustom').default(0),
  createdAt: text('createdAt').notNull().default('datetime(\'now\')'),
});

export const workoutPlanExercises = sqliteTable('workout_plan_exercises', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  planId: integer('planId').notNull().references(() => workoutPlans.id, { onDelete: 'cascade' }),
  exerciseName: text('exerciseName').notNull(),
  sets: integer('sets').default(3),
  reps: text('reps').default(''),
  sortOrder: integer('sortOrder').default(0),
});

export const achievements = sqliteTable('achievements', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  description: text('description'),
  unlockedAt: text('unlockedAt'),
});

export const hunterProgression = sqliteTable('hunter_progression', {
  id: integer('id').primaryKey().default(1),
  currentRank: text('currentRank').default('E'),
  totalXp: integer('totalXp').default(0),
  currentLevel: integer('currentLevel').default(1),
});
