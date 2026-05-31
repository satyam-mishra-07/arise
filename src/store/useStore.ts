import { create } from 'zustand';
import type { SQLiteDatabase } from 'expo-sqlite';
import type { UserProfile, DailyLog, Workout, ExerciseLog, NutritionLog, FoodItem, WorkoutPlan, Settings, StreakInfo } from '../types/database';
import { getRank, XP_REWARDS } from '../data/ranks';
import { SCHEDULE, WORKOUT_A, WORKOUT_B } from '../data/workoutDefaults';
import { requestPermissions, scheduleWorkoutReminder, scheduleWeighInReminder, cancelAllReminders } from '../utils/notifications';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';

function today(): string {
  const d = new Date();
  return d.toISOString().split('T')[0];
}

function getDayOfWeek(dateStr: string): number {
  const d = new Date(dateStr + 'T12:00:00');
  return (d.getDay() + 6) % 7;
}

interface AriseDB {
  getFirstAsync<T>(sql: string, ...params: any[]): Promise<T | null>;
  getAllAsync<T>(sql: string, ...params: any[]): Promise<T[]>;
  runAsync(sql: string, ...params: any[]): Promise<{ lastInsertRowId: number; changes: number }>;
  execAsync(sql: string): Promise<void>;
  prepareAsync(sql: string): Promise<{
    executeAsync(params: any[]): Promise<{ lastInsertRowId: number; changes: number }>;
    finalizeAsync(): Promise<void>;
  }>;
}

interface AriseState {
  profile: UserProfile | null;
  todayLog: DailyLog | null;
  todayWorkout: Workout | null;
  todayExercises: ExerciseLog[];
  streak: StreakInfo;
  currentRank: string;
  totalXp: number;
  currentLevel: number;
  settings: Settings;
  foodDatabase: FoodItem[];
  workoutPlans: WorkoutPlan[];
  loaded: boolean;
  refreshing: boolean;
  days: Record<string, DailyLog>;
  workoutDays: Record<string, { completed: boolean; excused: boolean }>;
  foodEntries: any[];
  customFoods: FoodItem[];

  setDb: (db: AriseDB) => void;
  hydrate: () => Promise<void>;
  refresh: () => Promise<void>;

  logWeight: (kg: number) => Promise<void>;
  setWater: (glasses: number) => Promise<void>;
  logFood: (foodId: number, servings: number) => Promise<void>;
  removeFood: (logId: number) => Promise<void>;
  incrementFood: (logId: number) => Promise<void>;
  startWorkout: () => Promise<void>;
  toggleExercise: (exerciseId: number, exerciseName?: string) => Promise<void>;
  completeWorkout: (excused?: boolean) => Promise<void>;
  setExcused: (excused: boolean) => Promise<void>;

  addCustomFood: (name: string, calories: number, protein: number, servingDesc: string, emoji: string) => Promise<void>;
  editCustomFood: (id: number, name: string, calories: number, protein: number, servingDesc: string, emoji: string) => Promise<void>;
  deleteCustomFood: (id: number) => Promise<void>;

  createCustomFood: (name: string, protein: number, carbs: number, fat: number) => Promise<number | null>;
  createCustomPlan: (name: string, dayLabel: string, exercises: { name: string; sets: number; reps: string }[]) => Promise<void>;
  addCustomExercise: (workoutId: number, name: string, sets: number, reps: string) => Promise<void>;

  updateSettings: (settings: Partial<Settings>) => Promise<void>;
  updateTargetWeight: (weight: number) => Promise<void>;
  completeOnboarding: (data: { startWeight: number; targetWeight: number; dailyCalorieGoal: number; dailyProteinGoal: number; dailyWaterGoal: number }) => Promise<void>;
  updateProfile: (data: { startWeight?: number; targetWeight?: number; currentWeight?: number }) => Promise<void>;
  requestBackup: () => Promise<void>;
  requestRestore: () => Promise<void>;
  resetAll: () => Promise<void>;
}

let _db: AriseDB | null = null;

function useDb(): AriseDB | null {
  return _db;
}

export const useStore = create<AriseState>((set, get) => ({
  profile: null,
  todayLog: null,
  todayWorkout: null,
  todayExercises: [],
  streak: { currentStreak: 0, longestStreak: 0, pausedDays: 0 },
  currentRank: 'E',
  totalXp: 0,
  currentLevel: 1,
  settings: {
    targetWeight: 60,
    dailyCalorieGoal: 2500,
    dailyProteinGoal: 100,
    dailyWaterGoal: 8,
    workoutReminderEnabled: false,
    workoutReminderTime: '07:00',
    weighInReminderEnabled: false,
    weighInReminderTime: '07:00',
  },
  foodDatabase: [],
  workoutPlans: [],
  loaded: false,
  refreshing: false,
  days: {},
  workoutDays: {},
  foodEntries: [],
  customFoods: [],

  setDb: (db: any) => { _db = db; },

  hydrate: async () => {
    const db = useDb();
    if (!db) return;

    try {
      const profile = await db.getFirstAsync<UserProfile>('SELECT * FROM user_profile WHERE id = 1');
      const hp = await db.getFirstAsync<{ currentRank: string; totalXp: number; currentLevel: number }>('SELECT * FROM hunter_progression WHERE id = 1');

      const todayStr = today();
      const todayLog = await db.getFirstAsync<DailyLog>('SELECT * FROM daily_logs WHERE date = ?', todayStr);
      const todayWorkout = await db.getFirstAsync<Workout>('SELECT * FROM workouts WHERE date = ?', todayStr);

      let todayExercises: ExerciseLog[] = [];
      if (todayWorkout) {
        todayExercises = await db.getAllAsync<ExerciseLog>('SELECT * FROM exercise_logs WHERE workoutId = ?', todayWorkout.id);
      }

      const foodDb = await db.getAllAsync<FoodItem>('SELECT * FROM food_database ORDER BY category, name');
      const plans = await db.getAllAsync<WorkoutPlan>('SELECT * FROM workout_plans');

      const allLogs = await db.getAllAsync<DailyLog>('SELECT * FROM daily_logs');
      const daysMap: Record<string, DailyLog> = {};
      for (const log of allLogs) {
        daysMap[log.date] = log;
      }

      const allWorkouts = await db.getAllAsync<Workout>('SELECT * FROM workouts');
      const wdMap: Record<string, { completed: boolean; excused: boolean }> = {};
      for (const w of allWorkouts) {
        wdMap[w.date] = { completed: !!w.completed, excused: !!w.isExcused };
      }

      const foodEntries = await db.getAllAsync<any>('SELECT * FROM nutrition_logs WHERE date = ?', todayStr);

      const customFoods = foodDb.filter(f => f.isCustom === 1);

      const streak = await calculateStreak(db);

      set({
        profile,
        settings: {
          targetWeight: profile?.targetWeight ?? 60,
          dailyCalorieGoal: profile?.dailyCalorieGoal ?? 2500,
          dailyProteinGoal: profile?.dailyProteinGoal ?? 100,
          dailyWaterGoal: profile?.dailyWaterGoal ?? 8,
          workoutReminderEnabled: false,
          workoutReminderTime: '07:00',
          weighInReminderEnabled: false,
          weighInReminderTime: '07:00',
        },
        todayLog: todayLog || {
          date: todayStr, weight: null, waterIntake: 0, calories: 0, protein: 0, notes: '', xpEarned: 0,
        },
        todayWorkout: todayWorkout || null,
        todayExercises,
        totalXp: hp?.totalXp ?? 0,
        currentRank: hp?.currentRank ?? 'E',
        currentLevel: hp?.currentLevel ?? 1,
        streak,
        foodDatabase: foodDb,
        workoutPlans: plans,
        days: daysMap,
        workoutDays: wdMap,
        foodEntries,
        customFoods,
        loaded: true,
      });
    } catch (e) {
      console.error('Hydrate error:', e);
    }
  },

  refresh: async () => {
    set({ refreshing: true });
    await get().hydrate();
    set({ refreshing: false });
  },

  logWeight: async (kg: number) => {
    const db = useDb();
    if (!db) return;
    const todayStr = today();

    const alreadyLogged = get().todayLog?.weight != null;

    if (alreadyLogged) {
      await db.runAsync('UPDATE daily_logs SET weight = ? WHERE date = ?', kg, todayStr);
    } else {
      await db.runAsync(
        `INSERT INTO daily_logs (date, weight, waterIntake, calories, protein, notes, xpEarned)
         VALUES (?, ?, 0, 0, 0, '', 20)
         ON CONFLICT(date) DO UPDATE SET weight = ?, xpEarned = xpEarned + 20`,
        todayStr, kg, kg
      );
    }

    const profile = await db.getFirstAsync<UserProfile>('SELECT * FROM user_profile WHERE id = 1');
    if (profile) {
      const isHeavier = !profile.currentWeight || kg > profile.currentWeight;
      await db.runAsync(
        'UPDATE user_profile SET currentWeight = ? WHERE id = 1',
        isHeavier ? kg : profile.currentWeight
      );
    }

    if (!alreadyLogged) {
      await updateXp(db, 20);
    }
    await get().hydrate();
  },

  setWater: async (glasses: number) => {
    const db = useDb();
    if (!db) return;
    const todayStr = today();
    const prev = get().todayLog;

    await db.runAsync(
      `INSERT INTO daily_logs (date, waterIntake, calories, protein, notes, xpEarned)
       VALUES (?, ?, 0, 0, '', 0)
       ON CONFLICT(date) DO UPDATE SET waterIntake = ?`,
      todayStr, glasses, glasses
    );

    if ((prev?.waterIntake ?? 0) < get().settings.dailyWaterGoal && glasses >= get().settings.dailyWaterGoal) {
      await updateXp(db, 25);
    }

    await get().hydrate();
  },

  logFood: async (foodId: number, servings: number) => {
    const db = useDb();
    if (!db) return;
    const todayStr = today();
    const food = get().foodDatabase.find(f => f.id === foodId);
    if (!food) return;

    const prevLog = await db.getFirstAsync<DailyLog>('SELECT * FROM daily_logs WHERE date = ?', todayStr);
    const prevProtein = prevLog?.protein ?? 0;

    const cals = food.calories * servings;
    const pro = food.protein * servings;

    await db.runAsync(
      `INSERT INTO nutrition_logs (date, foodName, servings, calories, protein) VALUES (?, ?, ?, ?, ?)`,
      todayStr, food.name, servings, cals, pro
    );

    await db.runAsync(
      `INSERT INTO daily_logs (date, calories, protein, waterIntake, notes, xpEarned)
       VALUES (?, ?, ?, 0, '', 0)
       ON CONFLICT(date) DO UPDATE SET
        calories = calories + ?,
        protein = protein + ?`,
      todayStr, cals, pro, cals, pro
    );

    const newLog = await db.getFirstAsync<DailyLog>('SELECT * FROM daily_logs WHERE date = ?', todayStr);
    if (newLog && prevProtein < get().settings.dailyProteinGoal && newLog.protein >= get().settings.dailyProteinGoal) {
      await updateXp(db, 50);
    }

    await get().hydrate();
  },

  removeFood: async (logId: number) => {
    const db = useDb();
    if (!db) return;
    const item = await db.getFirstAsync<NutritionLog>('SELECT * FROM nutrition_logs WHERE id = ?', logId);
    if (!item) return;

    await db.runAsync(
      'UPDATE daily_logs SET calories = MAX(0, calories - ?), protein = MAX(0, protein - ?) WHERE date = ?',
      item.calories, item.protein, item.date
    );
    await db.runAsync('DELETE FROM nutrition_logs WHERE id = ?', logId);
    await get().hydrate();
  },

  incrementFood: async (logId: number) => {
    const db = useDb();
    if (!db) return;

    const item = await db.getFirstAsync<NutritionLog>('SELECT * FROM nutrition_logs WHERE id = ?', logId);
    if (!item) return;

    const food = get().foodDatabase.find(
      f => f.name.toLowerCase() === item.foodName.toLowerCase()
    );

    const unitCalories = food?.calories ?? (item.servings > 0 ? item.calories / item.servings : 0);
    const unitProtein = food?.protein ?? (item.servings > 0 ? item.protein / item.servings : 0);

    await db.runAsync(
      'UPDATE nutrition_logs SET servings = servings + 1, calories = calories + ?, protein = protein + ? WHERE id = ?',
      unitCalories, unitProtein, logId
    );

    await db.runAsync(
      'UPDATE daily_logs SET calories = calories + ?, protein = protein + ? WHERE date = ?',
      unitCalories, unitProtein, item.date
    );

    await get().hydrate();
  },

    startWorkout: async () => {
      const db = useDb();
      if (!db) return;
      const todayStr = today();
      const dow = getDayOfWeek(todayStr);
      const schedule = SCHEDULE[dow];
      if (schedule === 'Rest') return;

      try {
        const existing = await db.getFirstAsync<Workout>('SELECT * FROM workouts WHERE date = ?', todayStr);
        if (existing) return;

        const planExercises = schedule === 'Day A' ? WORKOUT_A : WORKOUT_B;
        const planName = schedule === 'Day A' ? 'Day A - Push + Legs' : 'Day B - Core + Posture';

        const result = await db.runAsync(
          'INSERT INTO workouts (date, workoutType, planName, completed, isExcused, completionPercentage) VALUES (?, ?, ?, 0, 0, 0)',
          todayStr, schedule, planName
        );

        for (const ex of planExercises) {
          await db.runAsync(
            'INSERT INTO exercise_logs (workoutId, exerciseName, sets, reps, completed) VALUES (?, ?, ?, ?, 0)',
            result.lastInsertRowId, ex.name, ex.sets, ex.reps
          );
        }

        await get().hydrate();
      } catch (e) {
        console.error('startWorkout:', e);
      }
    },

  toggleExercise: async (exerciseId: number, exerciseName?: string) => {
    const db = useDb();
    if (!db) return;

    try {
      if (!get().todayWorkout) {
        await get().startWorkout();
      }

      if (exerciseId <= 0 && exerciseName) {
        const found = get().todayExercises.find(e => e.exerciseName === exerciseName);
        if (!found) return;
        exerciseId = found.id;
      }

      const ex = get().todayExercises.find(e => e.id === exerciseId);
      if (!ex) return;

      const newStatus = ex.completed ? 0 : 1;
      await db.runAsync('UPDATE exercise_logs SET completed = ? WHERE id = ?', newStatus, exerciseId);

      const updatedExercises = get().todayExercises.map(e =>
        e.id === exerciseId ? { ...e, completed: newStatus } : e
      );
      set({ todayExercises: updatedExercises });

      const total = updatedExercises.length;
      const done = updatedExercises.filter(e => e.completed).length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;

      if (get().todayWorkout) {
        await db.runAsync('UPDATE workouts SET completionPercentage = ? WHERE id = ?', pct, get().todayWorkout!.id);
      }

      await get().hydrate();
    } catch (e) {
      console.error('toggleExercise:', e);
    }
  },

  completeWorkout: async (excused = false) => {
    const db = useDb();
    if (!db) return;
    const todayStr = today();
    const dow = getDayOfWeek(todayStr);
    const schedule = SCHEDULE[dow];

    if (schedule === 'Rest') return;

    try {
      const existing = await db.getFirstAsync<Workout>('SELECT * FROM workouts WHERE date = ?', todayStr);
      if (existing) {
        if (existing.completed) return;
        await db.runAsync('UPDATE exercise_logs SET completed = 1 WHERE workoutId = ?', existing.id);
        await db.runAsync('UPDATE workouts SET completed = 1, isExcused = ?, completionPercentage = 100 WHERE id = ?', excused ? 1 : 0, existing.id);
        if (!excused) {
          await updateXp(db, 100);

          const streak = await calculateStreak(db);
          if (streak.currentStreak === 7) {
            await updateXp(db, XP_REWARDS.STREAK_7_DAY);
          } else if (streak.currentStreak === 30) {
            await updateXp(db, XP_REWARDS.STREAK_30_DAY);
          }
        }
      } else {
        const planExercises = schedule === 'Day A' ? WORKOUT_A : WORKOUT_B;
        const planName = schedule === 'Day A' ? 'Day A - Push + Legs' : 'Day B - Core + Posture';
        const result = await db.runAsync(
          'INSERT INTO workouts (date, workoutType, planName, completed, isExcused, completionPercentage) VALUES (?, ?, ?, 1, ?, 100)',
          todayStr, schedule, planName, excused ? 1 : 0
        );

        for (const ex of planExercises) {
          await db.runAsync(
            'INSERT INTO exercise_logs (workoutId, exerciseName, sets, reps, completed) VALUES (?, ?, ?, ?, 1)',
            result.lastInsertRowId, ex.name, ex.sets, ex.reps
          );
        }

        if (!excused) {
          await updateXp(db, 100);

          const streak = await calculateStreak(db);
          if (streak.currentStreak === 7) {
            await updateXp(db, XP_REWARDS.STREAK_7_DAY);
          } else if (streak.currentStreak === 30) {
            await updateXp(db, XP_REWARDS.STREAK_30_DAY);
          }
        }
      }

      await get().hydrate();
    } catch (e) {
      console.error('completeWorkout:', e);
    }
  },

  setExcused: async (excused: boolean) => {
    const db = useDb();
    if (!db) return;
    const todayStr = today();
    const dow = getDayOfWeek(todayStr);
    const schedule = SCHEDULE[dow];

    if (schedule === 'Rest') return;

    try {
      const existing = await db.getFirstAsync<Workout>('SELECT * FROM workouts WHERE date = ?', todayStr);
      if (existing) {
        await db.runAsync('UPDATE workouts SET isExcused = ? WHERE id = ?', excused ? 1 : 0, existing.id);
      } else {
        await db.runAsync(
          'INSERT INTO workouts (date, workoutType, planName, completed, isExcused, completionPercentage) VALUES (?, ?, ?, 0, ?, 0)',
          todayStr, schedule, schedule, excused ? 1 : 0
        );
      }
      await get().hydrate();
    } catch (e) {
      console.error('setExcused:', e);
    }
  },

  addCustomFood: async (name, calories, protein, servingDesc, emoji) => {
    const db = useDb();
    if (!db) return;
    await db.runAsync(
      'INSERT INTO food_database (name, calories, protein, servingDesc, emoji, isCustom, category) VALUES (?, ?, ?, ?, ?, 1, ?)',
      name, calories, protein, servingDesc, emoji, 'custom'
    );
    await get().hydrate();
  },

  editCustomFood: async (id, name, calories, protein, servingDesc, emoji) => {
    const db = useDb();
    if (!db) return;
    await db.runAsync(
      'UPDATE food_database SET name = ?, calories = ?, protein = ?, servingDesc = ?, emoji = ? WHERE id = ? AND isCustom = 1',
      name, calories, protein, servingDesc, emoji, id
    );
    await get().hydrate();
  },

  deleteCustomFood: async (id) => {
    const db = useDb();
    if (!db) return;
    await db.runAsync('DELETE FROM food_database WHERE id = ? AND isCustom = 1', id);
    await get().hydrate();
  },

  createCustomFood: async (name, protein, carbs, fat) => {
    const db = useDb();
    if (!db) return null;
    const cal = (protein * 4) + (carbs * 4) + (fat * 9);
    const result = await db.runAsync(
      'INSERT INTO food_database (name, calories, protein, servingDesc, emoji, isCustom, category) VALUES (?, ?, ?, ?, ?, 1, ?)',
      name, Math.round(cal), Math.round(protein * 10) / 10, '100g', '🍽️', 'custom'
    );
    await get().hydrate();
    return result.lastInsertRowId;
  },

  createCustomPlan: async (name, dayLabel, exercises) => {
    const db = useDb();
    if (!db) return;
    const result = await db.runAsync(
      'INSERT INTO workout_plans (name, dayLabel, isCustom) VALUES (?, ?, 1)',
      name, dayLabel
    );
    for (let i = 0; i < exercises.length; i++) {
      await db.runAsync(
        'INSERT INTO workout_plan_exercises (planId, exerciseName, sets, reps, sortOrder) VALUES (?, ?, ?, ?, ?)',
        result.lastInsertRowId, exercises[i].name, exercises[i].sets, exercises[i].reps, i
      );
    }
    await get().hydrate();
  },

  addCustomExercise: async (workoutId, name, sets, reps) => {
    const db = useDb();
    if (!db) return;
    await db.runAsync(
      'INSERT INTO exercise_logs (workoutId, exerciseName, sets, reps, completed) VALUES (?, ?, ?, ?, 0)',
      workoutId, name, sets, reps
    );
    await get().hydrate();
  },

  completeOnboarding: async (data: { startWeight: number; targetWeight: number; dailyCalorieGoal: number; dailyProteinGoal: number; dailyWaterGoal: number }) => {
    const db = useDb();
    if (!db) return;
    await db.runAsync(
      `UPDATE user_profile SET startWeight = ?, targetWeight = ?, currentWeight = ?,
       dailyCalorieGoal = ?, dailyProteinGoal = ?, dailyWaterGoal = ?, onboarded = 1
       WHERE id = 1`,
      data.startWeight, data.targetWeight, data.startWeight,
      data.dailyCalorieGoal, data.dailyProteinGoal, data.dailyWaterGoal
    );
    set(s => ({
      settings: {
        ...s.settings,
        targetWeight: data.targetWeight,
        dailyCalorieGoal: data.dailyCalorieGoal,
        dailyProteinGoal: data.dailyProteinGoal,
        dailyWaterGoal: data.dailyWaterGoal,
      },
    }));
    await get().hydrate();
  },

  updateSettings: async (partial) => {
    const db = useDb();
    if (!db) return;
    const current = get().settings;
    const updated = { ...current, ...partial };
    set({ settings: updated });

    const perm = await requestPermissions();
    if (!perm) return;

    if ('workoutReminderEnabled' in partial || 'workoutReminderTime' in partial) {
      await scheduleWorkoutReminder(updated.workoutReminderEnabled, updated.workoutReminderTime);
    }
    if ('weighInReminderEnabled' in partial || 'weighInReminderTime' in partial) {
      await scheduleWeighInReminder(updated.weighInReminderEnabled, updated.weighInReminderTime);
    }

    if ('dailyCalorieGoal' in partial || 'dailyProteinGoal' in partial || 'dailyWaterGoal' in partial) {
      const sets: string[] = [];
      const vals: any[] = [];
      if (partial.dailyCalorieGoal !== undefined) { sets.push('dailyCalorieGoal = ?'); vals.push(partial.dailyCalorieGoal); }
      if (partial.dailyProteinGoal !== undefined) { sets.push('dailyProteinGoal = ?'); vals.push(partial.dailyProteinGoal); }
      if (partial.dailyWaterGoal !== undefined) { sets.push('dailyWaterGoal = ?'); vals.push(partial.dailyWaterGoal); }
      if (sets.length > 0) {
        vals.push(1);
        await db.runAsync(`UPDATE user_profile SET ${sets.join(', ')} WHERE id = ?`, ...vals);
      }
    }
  },

  updateTargetWeight: async (weight) => {
    const db = useDb();
    if (!db) return;
    await db.runAsync('UPDATE user_profile SET targetWeight = ? WHERE id = 1', weight);
    set(s => ({ settings: { ...s.settings, targetWeight: weight }, profile: s.profile ? { ...s.profile, targetWeight: weight } : null }));
  },

  updateProfile: async (data) => {
    const db = useDb();
    if (!db) return;
    const sets: string[] = [];
    const vals: any[] = [];
    if (data.startWeight !== undefined) { sets.push('startWeight = ?'); vals.push(data.startWeight); }
    if (data.targetWeight !== undefined) { sets.push('targetWeight = ?'); vals.push(data.targetWeight); }
    if (data.currentWeight !== undefined) { sets.push('currentWeight = ?'); vals.push(data.currentWeight); }
    if (sets.length > 0) {
      vals.push(1);
      await db.runAsync(`UPDATE user_profile SET ${sets.join(', ')} WHERE id = ?`, ...vals);
    }
    await get().hydrate();
  },

  requestBackup: async () => {
    const db = useDb();
    if (!db) return;
    try {
      const rows = await db.getAllAsync<any>('SELECT name, sql FROM sqlite_master WHERE type = ?', 'table');
      const backup: Record<string, any[]> = {};
      for (const row of rows) {
        if (row.name.startsWith('sqlite_')) continue;
        backup[row.name] = await db.getAllAsync<any>(`SELECT * FROM ${row.name}`);
      }
      const json = JSON.stringify(backup, null, 2);
      const path = `${FileSystem.documentDirectory}arise_backup_${today()}.json`;
      await FileSystem.writeAsStringAsync(path, json);
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(path, { mimeType: 'application/json' });
      }
    } catch (e) {
      console.error('Backup error:', e);
    }
  },

  requestRestore: async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'application/json' });
      if (result.canceled) return;
      const uri = result.assets[0].uri;
      const json = await FileSystem.readAsStringAsync(uri);
      const data = JSON.parse(json);
      const db = useDb();
      if (!db) return;
      const validTables = ['user_profile', 'daily_logs', 'workouts', 'exercise_logs', 'nutrition_logs', 'food_database', 'workout_plans', 'workout_plan_exercises', 'achievements', 'hunter_progression'];
      for (const [table, rows] of Object.entries(data)) {
        if (!validTables.includes(table)) continue;
        await db.runAsync(`DELETE FROM ${table}`);
        if (Array.isArray(rows) && rows.length > 0) {
          const keys = Object.keys(rows[0]);
          const cols = keys.join(', ');
          const placeholders = keys.map(() => '?').join(', ');
          for (const row of rows) {
            await db.runAsync(`INSERT INTO ${table} (${cols}) VALUES (${placeholders})`, ...keys.map(k => (row as any)[k]));
          }
        }
      }
      await get().hydrate();
    } catch (e) {
      console.error('Restore error:', e);
    }
  },

  resetAll: async () => {
    const db = useDb();
    if (!db) return;
    try {
      const tables = ['nutrition_logs', 'exercise_logs', 'workouts', 'daily_logs', 'hunter_progression', 'workout_plan_exercises', 'workout_plans', 'food_database', 'achievements', 'user_profile'];
      for (const t of tables) {
        await db.runAsync(`DELETE FROM ${t}`);
      }
      await db.execAsync(`
        INSERT INTO user_profile (startWeight, targetWeight, currentWeight, dailyCalorieGoal, dailyProteinGoal, dailyWaterGoal, onboarded) VALUES (52, 60, 52, 2500, 100, 8, 0);
        INSERT INTO hunter_progression (currentRank, totalXp, currentLevel) VALUES ('E', 0, 1);
      `);
      await get().hydrate();
    } catch (e) {
      console.error('Reset error:', e);
    }
  },
}));

async function calculateStreak(db: AriseDB): Promise<StreakInfo> {
  const allWorkouts = await db.getAllAsync<{ date: string; completed: number; isExcused: number; workoutType: string }>(
    'SELECT date, completed, isExcused, workoutType FROM workouts ORDER BY date DESC'
  );

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  let pausedDays = 0;

  const workoutMap = new Map<string, { completed: boolean; isExcused: boolean }>();
  for (const w of allWorkouts) {
    if (!workoutMap.has(w.date)) {
      workoutMap.set(w.date, { completed: !!w.completed, isExcused: !!w.isExcused });
    }
  }

  const todayStr = today();
  const startDate = new Date(todayStr + 'T12:00:00');
  const earliestWorkout = allWorkouts.length > 0 ? allWorkouts[allWorkouts.length - 1].date : todayStr;
  const earliest = new Date(earliestWorkout + 'T12:00:00');

  let cursor = new Date(startDate);
  while (cursor >= earliest) {
    const dateStr = cursor.toISOString().split('T')[0];
    const dow = getDayOfWeek(dateStr);
    const schedule = SCHEDULE[dow];

    if (schedule === 'Rest') {
      cursor.setDate(cursor.getDate() - 1);
      continue;
    }

    const record = workoutMap.get(dateStr);

    if (record?.isExcused) {
      pausedDays++;
      cursor.setDate(cursor.getDate() - 1);
      continue;
    }

    if (record?.completed) {
      tempStreak++;
      if (tempStreak > longestStreak) longestStreak = tempStreak;
    } else {
      if (currentStreak === 0 && tempStreak > 0) {
        currentStreak = tempStreak;
      }
      tempStreak = 0;
    }

    cursor.setDate(cursor.getDate() - 1);
  }

  if (currentStreak === 0) currentStreak = tempStreak;

  return { currentStreak, longestStreak, pausedDays };
}

async function updateXp(db: AriseDB, amount: number) {
  const hp = await db.getFirstAsync<{ totalXp: number; currentRank: string }>('SELECT * FROM hunter_progression WHERE id = 1');
  if (!hp) return;

  const newXp = hp.totalXp + amount;
  const newRank = getRank(newXp);

  await db.runAsync(
    'UPDATE hunter_progression SET totalXp = ?, currentRank = ? WHERE id = 1',
    newXp, newRank.rank
  );
}
