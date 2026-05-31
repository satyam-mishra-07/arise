export interface WeightEntry {
  date: string;
  weight: number;
}

export interface WeeklyData {
  weekStart: string;
  workouts: number;
  calories: number;
  protein: number;
  water: number;
}

export interface MonthlyData {
  month: string;
  workouts: number;
  calories: number;
  protein: number;
  water: number;
  avgWeight: number;
}

export interface AnalyticsData {
  totalWorkouts: number;
  completionPercentage: number;
  totalCalories: number;
  avgProtein: number;
  avgWater: number;
  weightGain: number;
  weeklyConsistency: number;
  monthlyConsistency: number;
  longestStreak: number;
  currentStreak: number;
}

export interface CalendarDayData {
  date: string;
  day: number;
  month: number;
  year: number;
  workoutCompleted: boolean;
  waterGoalMet: boolean;
  nutritionGoalMet: boolean;
  weightLogged: boolean;
  isRestDay: boolean;
  isExcused: boolean;
  isToday: boolean;
  isFuture: boolean;
}

export type HunterRank =
  | 'E'
  | 'D'
  | 'C'
  | 'B'
  | 'A'
  | 'S'
  | 'National Level Hunter';

export interface RankInfo {
  rank: HunterRank;
  xpRequired: number;
  color: string;
  icon: string;
}
