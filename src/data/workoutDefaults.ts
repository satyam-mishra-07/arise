export interface DefaultExercise {
  name: string;
  sets: number;
  reps: string;
  icon: string;
}

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const SCHEDULE = ['Day A', 'Day B', 'Day A', 'Rest', 'Day A', 'Day B', 'Rest'];

export const WORKOUT_A: DefaultExercise[] = [
  { name: 'Pushups', sets: 3, reps: 'Max', icon: '💪' },
  { name: 'Squats', sets: 3, reps: '20', icon: '🦵' },
  { name: 'Pike Pushups', sets: 3, reps: '8', icon: '🔺' },
  { name: 'Lunges', sets: 3, reps: '10 each', icon: '⚡' },
  { name: 'Plank', sets: 3, reps: '40 sec', icon: '🛡️' },
  { name: 'Cardio (Light)', sets: 1, reps: '2km Running', icon: '🏃' },
];

export const WORKOUT_B: DefaultExercise[] = [
  { name: 'Glute Bridges', sets: 3, reps: '15', icon: '🏋️' },
  { name: 'Bicycle Crunches', sets: 3, reps: '20', icon: '🚴' },
  { name: 'Leg Raises', sets: 3, reps: '15', icon: '⬆️' },
  { name: 'Superman Hold', sets: 3, reps: '30 sec', icon: '🦸' },
  { name: 'Side Plank', sets: 3, reps: '30 sec each', icon: '🔷' },
  { name: 'Reverse Snow Angels', sets: 3, reps: '10', icon: '❄️' },
  { name: 'Mountain Climbers', sets: 3, reps: '20', icon: '⛰️' },
  { name: 'Cardio (Main)', sets: 1, reps: '4km Running', icon: '🏃' },
];

export const ALL_DEFAULT_EXERCISES = [
  ...WORKOUT_A.map(e => ({ ...e, plan: 'Day A' })),
  ...WORKOUT_B.map(e => ({ ...e, plan: 'Day B' })),
];
