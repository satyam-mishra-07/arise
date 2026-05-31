import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { useStore } from '../../src/store/useStore';
import { SectionHeader } from '../../src/components/SectionHeader';
import { ExerciseItem } from '../../src/components/ExerciseItem';
import { DAYS, SCHEDULE, WORKOUT_A, WORKOUT_B } from '../../src/data/workoutDefaults';

export default function WorkoutScreen() {
  const todayWorkout = useStore(s => s.todayWorkout);
  const todayExercises = useStore(s => s.todayExercises);
  const toggleExercise = useStore(s => s.toggleExercise);
  const completeWorkout = useStore(s => s.completeWorkout);
  const setExcused = useStore(s => s.setExcused);
  const today = new Date();
  const dow = (today.getDay() + 6) % 7;
  const todaySchedule = SCHEDULE[dow];
  const isRestDay = todaySchedule === 'Rest';

  const hasStarted = !!todayWorkout;
  const isCompleted = todayWorkout?.completed === 1;

  const displayExercises = isRestDay ? [] :
    todayExercises.length > 0
      ? todayExercises
      : (todaySchedule === 'Day A' ? WORKOUT_A : WORKOUT_B).map(ex => ({
          id: null as number | null,
          exerciseName: ex.name,
          sets: ex.sets,
          reps: ex.reps,
          completed: 0 as 0 | 1,
        }));

  const completedCount = displayExercises.filter(e => e.completed).length;
  const totalCount = displayExercises.length;
  const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleExerciseToggle = async (exId: number | null, exName: string) => {
    if (isCompleted) return;
    try {
      await toggleExercise(exId ?? 0, exName);
    } catch {
      Alert.alert('Error', 'Failed to update exercise. Please try again.');
    }
  };

  const handleCompleteAll = () => {
    if (isRestDay) {
      Alert.alert('Rest Day', 'Today is a scheduled rest day. No workout needed.');
      return;
    }
    Alert.alert(
      'Complete Workout',
      'Mark all exercises as complete?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          onPress: async () => {
            try {
              await completeWorkout();
            } catch {
              Alert.alert('Error', 'Failed to complete workout. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleExcuseDay = () => {
    Alert.alert(
      'Excuse Day',
      'Mark today as an excused day (illness, travel, etc.)? Streak will not break but won\'t increase.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Excuse', onPress: () => setExcused(true) },
      ]
    );
  };

  const getExerciseIcon = (name: string): string => {
    const all = [...WORKOUT_A, ...WORKOUT_B];
    const found = all.find(e => e.name === name);
    return found?.icon || '💪';
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>💪 WORKOUT</Text>
        <Text style={styles.sublogo}>DAILY QUEST</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <SectionHeader title="DAILY QUEST" sub="BODYWEIGHT TRAINING PROTOCOL" color={colors.accent} />

        <View style={styles.scheduleCard}>
          <Text style={styles.scheduleTitle}>WEEKLY SCHEDULE</Text>
          <View style={styles.scheduleGrid}>
            {DAYS.map((d, i) => {
              const s = SCHEDULE[i];
              const isActive = i === dow;
              const color = s === 'Rest' ? colors.muted : s === 'Day A' ? colors.accent : colors.purple;
              return (
                <View
                  key={d}
                  style={[
                    styles.scheduleItem,
                    {
                      backgroundColor: s === 'Rest' ? colors.dim : `${color}22`,
                      borderColor: isActive ? color : s === 'Rest' ? colors.dim : `${color}44`,
                      shadowColor: isActive ? color : 'transparent',
                    },
                  ]}
                >
                  <Text style={[styles.scheduleDay, { color: isActive ? color : colors.muted }]}>{d}</Text>
                  <Text style={[styles.scheduleType, { color }]}>{s}</Text>
                  <Text style={styles.scheduleDesc}>
                    {s === 'Day A' ? 'Push+Legs' : s === 'Day B' ? 'Core+Posture' : 'Recovery'}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {isRestDay ? (
          <View style={styles.restCard}>
            <Text style={styles.restIcon}>💤</Text>
            <Text style={styles.restText}>REST DAY</Text>
            <Text style={styles.restSubtext}>Recovery is part of the grind. Your body is rebuilding.</Text>
          </View>
        ) : (
          <>
            <View style={styles.dayHeader}>
              <View style={[styles.dayBadge, { borderColor: colors.accent }]}>
                <Text style={[styles.dayBadgeText, { color: colors.accent }]}>
                  {todaySchedule} — {todaySchedule === 'Day A' ? 'PUSH + LEGS' : 'CORE + POSTURE'}
                </Text>
              </View>
              <View style={[styles.badge, { backgroundColor: `${colors.accent}22`, borderColor: `${colors.accent}44` }]}>
                <Text style={[styles.badgeText, { color: colors.accent }]}>
                  {completionPct}%
                </Text>
              </View>
            </View>

            {!isRestDay && (
              <View style={styles.progressRow}>
                <View style={styles.progressBarBg}>
                  <View style={[styles.progressBarFill, { width: `${completionPct}%` }]} />
                </View>
                <Text style={styles.progressText}>
                  {completedCount}/{totalCount} · {completionPct}%
                </Text>
              </View>
            )}

            <View style={styles.exerciseList}>
              {displayExercises.map(ex => (
                <ExerciseItem
                  key={ex.exerciseName}
                  name={ex.exerciseName}
                  sets={ex.sets}
                  reps={ex.reps}
                  icon={getExerciseIcon(ex.exerciseName)}
                  completed={!!ex.completed}
                  onToggle={() => handleExerciseToggle(ex.id, ex.exerciseName)}
                />
              ))}
            </View>

            <View style={styles.actions}>
              {isCompleted ? (
                <TouchableOpacity style={[styles.completeBtn, styles.completedBtn]} activeOpacity={1}>
                  <Text style={styles.completeBtnText}>✓ WORKOUT COMPLETED</Text>
                </TouchableOpacity>
              ) : (
                <>
                  <TouchableOpacity style={styles.completeBtn} onPress={handleCompleteAll}>
                    <Text style={styles.completeBtnText}>COMPLETE WORKOUT</Text>
                  </TouchableOpacity>
                  {!isCompleted && (
                    <TouchableOpacity style={styles.excuseBtn} onPress={handleExcuseDay}>
                      <Text style={styles.excuseBtnText}>EXCUSE DAY</Text>
                    </TouchableOpacity>
                  )}
                </>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    padding: 16,
    paddingTop: 50,
  },
  logo: {
    fontFamily: typography.fontFamily.orbitronBlack,
    fontSize: 16,
    color: colors.accent,
    letterSpacing: 3,
  },
  sublogo: { color: colors.muted, fontSize: 10, letterSpacing: 2 },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 100 },
  scheduleCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  scheduleTitle: {
    color: colors.muted,
    fontSize: 10,
    fontFamily: typography.fontFamily.orbitron,
    letterSpacing: 2,
    marginBottom: 12,
  },
  scheduleGrid: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  scheduleItem: {
    flex: 1,
    minWidth: 80,
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
    borderWidth: 1,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 2,
  },
  scheduleDay: {
    fontSize: 10,
    fontFamily: typography.fontFamily.orbitron,
    marginBottom: 2,
  },
  scheduleType: {
    fontFamily: typography.fontFamily.rajdhaniBold,
    fontWeight: '700',
    fontSize: 13,
  },
  scheduleDesc: { color: colors.muted, fontSize: 9, marginTop: 2 },
  restCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
  },
  restIcon: { fontSize: 48, marginBottom: 12 },
  restText: {
    color: colors.muted,
    fontSize: 18,
    fontFamily: typography.fontFamily.orbitron,
    letterSpacing: 3,
    marginBottom: 8,
  },
  restSubtext: { color: colors.muted, fontSize: 12, textAlign: 'center' },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  dayBadge: {
    backgroundColor: `${colors.accent}22`,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  dayBadgeText: {
    fontFamily: typography.fontFamily.orbitron,
    fontSize: 14,
  },
  badge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
  },
  badgeText: { fontSize: 10, fontFamily: typography.fontFamily.orbitron, letterSpacing: 1 },
  exerciseList: { gap: 8, marginBottom: 24 },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 10,
  },
  progressBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: colors.dim,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: 4,
  },
  progressText: {
    color: colors.accent,
    fontSize: 11,
    fontFamily: typography.fontFamily.rajdhaniSemiBold,
    minWidth: 60,
    textAlign: 'right',
  },
  actions: { gap: 8 },
  completedBtn: {
    opacity: 0.5,
  },
  completeBtn: {
    backgroundColor: `${colors.accent}22`,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
  },
  completeBtnText: {
    color: colors.accent,
    fontFamily: typography.fontFamily.rajdhaniSemiBold,
    fontSize: 14,
    fontWeight: '600',
  },
  excuseBtn: {
    backgroundColor: `${colors.orange}22`,
    borderWidth: 1,
    borderColor: `${colors.orange}44`,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  excuseBtnText: {
    color: colors.orange,
    fontFamily: typography.fontFamily.rajdhaniSemiBold,
    fontSize: 12,
  },
});
