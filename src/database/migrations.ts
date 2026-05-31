import type { SQLiteDatabase } from 'expo-sqlite';

const SCHEMA_SQL = `
PRAGMA journal_mode = 'wal';
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS user_profile (
  id INTEGER PRIMARY KEY DEFAULT 1,
  startWeight REAL NOT NULL,
  targetWeight REAL NOT NULL DEFAULT 60,
  currentWeight REAL,
  dailyCalorieGoal REAL NOT NULL DEFAULT 2500,
  dailyProteinGoal REAL NOT NULL DEFAULT 100,
  dailyWaterGoal INTEGER NOT NULL DEFAULT 8,
  onboarded INTEGER NOT NULL DEFAULT 0,
  createdAt TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS daily_logs (
  date TEXT PRIMARY KEY,
  weight REAL,
  waterIntake INTEGER DEFAULT 0,
  calories REAL DEFAULT 0,
  protein REAL DEFAULT 0,
  notes TEXT DEFAULT '',
  xpEarned INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS workouts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  workoutType TEXT NOT NULL,
  planName TEXT,
  completed INTEGER DEFAULT 0,
  completionPercentage REAL DEFAULT 0,
  isExcused INTEGER DEFAULT 0,
  createdAt TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS exercise_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  workoutId INTEGER NOT NULL,
  exerciseName TEXT NOT NULL,
  sets INTEGER DEFAULT 0,
  reps TEXT DEFAULT '',
  completed INTEGER DEFAULT 0,
  FOREIGN KEY (workoutId) REFERENCES workouts(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS nutrition_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  foodName TEXT NOT NULL,
  servings REAL DEFAULT 1,
  calories REAL DEFAULT 0,
  protein REAL DEFAULT 0,
  createdAt TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS food_database (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  calories REAL DEFAULT 0,
  protein REAL DEFAULT 0,
  servingDesc TEXT DEFAULT '',
  emoji TEXT DEFAULT '🍽️',
  isCustom INTEGER DEFAULT 0,
  category TEXT DEFAULT 'other'
);

CREATE TABLE IF NOT EXISTS workout_plans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  dayLabel TEXT,
  isCustom INTEGER DEFAULT 0,
  createdAt TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS workout_plan_exercises (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  planId INTEGER NOT NULL,
  exerciseName TEXT NOT NULL,
  sets INTEGER DEFAULT 3,
  reps TEXT DEFAULT '',
  sortOrder INTEGER DEFAULT 0,
  FOREIGN KEY (planId) REFERENCES workout_plans(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS achievements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  unlockedAt TEXT
);

CREATE TABLE IF NOT EXISTS hunter_progression (
  id INTEGER PRIMARY KEY DEFAULT 1,
  currentRank TEXT DEFAULT 'E',
  totalXp INTEGER DEFAULT 0,
  currentLevel INTEGER DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_workouts_date ON workouts(date);
CREATE INDEX IF NOT EXISTS idx_nutrition_logs_date ON nutrition_logs(date);
CREATE INDEX IF NOT EXISTS idx_exercise_logs_workout ON exercise_logs(workoutId);
`;

export async function runMigrations(db: SQLiteDatabase) {
  await db.execAsync(SCHEMA_SQL);
}
