export interface UserProfile {
  id: number;
  startWeight: number;
  targetWeight: number;
  currentWeight: number | null;
  dailyCalorieGoal: number;
  dailyProteinGoal: number;
  dailyWaterGoal: number;
  onboarded: number;
  createdAt: string;
}

export interface DailyLog {
  date: string;
  weight: number | null;
  waterIntake: number;
  calories: number;
  protein: number;
  notes: string;
  xpEarned: number;
}

export interface Workout {
  id: number;
  date: string;
  workoutType: string;
  planName: string | null;
  completed: number;
  completionPercentage: number;
  isExcused: number;
  createdAt: string;
}

export interface ExerciseLog {
  id: number;
  workoutId: number;
  exerciseName: string;
  sets: number;
  reps: string;
  completed: number;
}

export interface NutritionLog {
  id: number;
  date: string;
  foodName: string;
  servings: number;
  calories: number;
  protein: number;
  createdAt: string;
}

export interface FoodItem {
  id: number;
  name: string;
  calories: number;
  protein: number;
  servingDesc: string;
  emoji: string;
  isCustom: number;
  category: string;
}

export interface WorkoutPlan {
  id: number;
  name: string;
  dayLabel: string;
  isCustom: number;
  createdAt: string;
}

export interface WorkoutPlanExercise {
  id: number;
  planId: number;
  exerciseName: string;
  sets: number;
  reps: string;
  sortOrder: number;
}

export interface Achievement {
  id: number;
  name: string;
  description: string;
  unlockedAt: string | null;
}

export interface HunterProgression {
  id: number;
  currentRank: string;
  totalXp: number;
  currentLevel: number;
}

export interface Settings {
  targetWeight: number;
  dailyCalorieGoal: number;
  dailyProteinGoal: number;
  dailyWaterGoal: number;
  workoutReminderEnabled: boolean;
  workoutReminderTime: string;
  weighInReminderEnabled: boolean;
  weighInReminderTime: string;
}

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  pausedDays: number;
}
