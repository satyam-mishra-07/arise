import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { useState } from 'react';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { useStore } from '../../src/store/useStore';
import { QuoteBox } from '../../src/components/QuoteBox';
import { SectionHeader } from '../../src/components/SectionHeader';
import { StatCard } from '../../src/components/StatCard';
import { GlowBar } from '../../src/components/GlowBar';
import { WeekGrid } from '../../src/components/WeekGrid';
import { RankBadge } from '../../src/components/RankBadge';
import { WORKOUT_A, WORKOUT_B } from '../../src/data/workoutDefaults';

export default function DashboardScreen() {
  const profile = useStore(s => s.profile);
  const streak = useStore(s => s.streak);
  const totalXp = useStore(s => s.totalXp);
  const todayLog = useStore(s => s.todayLog);
  const logWeight = useStore(s => s.logWeight);
  const workoutDays = useStore(s => s.workoutDays);

  const [weightInput, setWeightInput] = useState('');

  const startWeight = profile?.startWeight ?? 52;
  const currentWeight = profile?.currentWeight ?? startWeight;
  const targetWeight = profile?.targetWeight ?? 60;
  const gained = (currentWeight - startWeight);
  const progress = targetWeight > startWeight
    ? Math.min(100, Math.round(((currentWeight - startWeight) / (targetWeight - startWeight)) * 100))
    : 0;

  const weekStatus = (() => {
    const today = new Date();
    const dayOfWeek = (today.getDay() + 6) % 7;
    const monday = new Date(today);
    monday.setDate(today.getDate() - dayOfWeek);
    const status: boolean[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const key = d.toISOString().split('T')[0];
      const wk = workoutDays[key];
      status.push(wk?.completed || wk?.excused || false);
    }
    return status;
  })();

  const handleLogWeight = () => {
    const w = parseFloat(weightInput);
    if (!w || w < 20 || w > 300) {
      Alert.alert('Invalid', 'Enter a valid weight (20-300 kg)');
      return;
    }
    logWeight(w);
    setWeightInput('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>⚡ ARISE SYSTEM</Text>
          <Text style={styles.sublogo}>HUNTER'S FITNESS PROTOCOL v1.0</Text>
        </View>
        <View style={styles.headerStats}>
          <View style={styles.headerStat}>
            <Text style={[styles.headerValue, { color: colors.gold }]}>{streak.currentStreak}</Text>
            <Text style={styles.headerLabel}>STREAK</Text>
          </View>
          <View style={styles.headerStat}>
            <Text style={[styles.headerValue, { color: colors.green }]}>{currentWeight}kg</Text>
            <Text style={styles.headerLabel}>CURRENT</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <QuoteBox />

        <View style={styles.rankRow}>
          <RankBadge totalXp={totalXp} compact />
          <View style={styles.streakBadge}>
            <Text style={styles.streakIcon}>🔥</Text>
            <Text style={[styles.streakText, { color: colors.gold }]}>
              {streak.currentStreak} day{streak.currentStreak !== 1 ? 's' : ''}
            </Text>
          </View>
        </View>

        <SectionHeader title="SYSTEM STATUS" sub="MAIN GOAL DASHBOARD" color={colors.accent} />

        <View style={styles.statsGrid}>
          <StatCard label="Start Weight" value={`${startWeight} kg`} color={colors.muted} icon="📌" />
          <StatCard label="Current Weight" value={`${currentWeight} kg`} color={colors.accent} icon="⚖️" />
          <StatCard label="Goal Weight" value={`${targetWeight} kg`} color={colors.gold} icon="🎯" />
          <StatCard label="Gained" value={`+${gained.toFixed(1)} kg`} color={colors.green} icon="📈" />
        </View>

        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>TRANSFORMATION PROGRESS</Text>
            <Text style={styles.progressPct}>{progress}%</Text>
          </View>
          <GlowBar value={currentWeight - startWeight} max={targetWeight - startWeight} color={colors.accent} height={12} showLabel={false} />
          <View style={styles.progressMarkers}>
            <Text style={styles.markerText}>{startWeight} kg</Text>
            <Text style={[styles.markerText, { color: colors.gold }]}>⭐ {targetWeight} kg GOAL</Text>
          </View>
        </View>

        <WeekGrid workoutStatus={weekStatus} onToggle={() => {}} readonly />

        <SectionHeader title="TRAINING PROTOCOL" sub="BODYWEIGHT WORKOUT PLANS" color={colors.accent} />

        <View style={styles.routinesContainer}>
          <View style={[styles.routineCard, { borderColor: colors.accent }]}>
            <Text style={[styles.routineCardTitle, { color: colors.accent }]}>DAY A — PUSH + LEGS</Text>
            <View style={styles.routineDivider} />
            {WORKOUT_A.map((ex, i) => (
              <View key={i} style={styles.routineExerciseRow}>
                <Text style={styles.routineExerciseIcon}>{ex.icon}</Text>
                <Text style={styles.routineExerciseName}>{ex.name}</Text>
                <Text style={styles.routineExerciseDetail}>{ex.sets}×{ex.reps}</Text>
              </View>
            ))}
          </View>

          <View style={{ height: 12 }} />

          <View style={[styles.routineCard, { borderColor: colors.purple }]}>
            <Text style={[styles.routineCardTitle, { color: colors.purple }]}>DAY B — CORE + POSTURE</Text>
            <View style={styles.routineDivider} />
            {WORKOUT_B.map((ex, i) => (
              <View key={i} style={styles.routineExerciseRow}>
                <Text style={styles.routineExerciseIcon}>{ex.icon}</Text>
                <Text style={styles.routineExerciseName}>{ex.name}</Text>
                <Text style={styles.routineExerciseDetail}>{ex.sets}×{ex.reps}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <SectionHeader title="BODYWEIGHT TRACKER" sub="LOG DAILY WEIGHT" color={colors.green} />
          <View style={styles.weightLogCard}>
            <Text style={styles.weightLogTitle}>BODYWEIGHT (kg)</Text>
            <View style={styles.weightLogRow}>
              <TextInput
                style={styles.weightInput}
                placeholder="Log weight (kg)"
                placeholderTextColor={colors.muted}
                keyboardType="decimal-pad"
                value={weightInput}
                onChangeText={setWeightInput}
              />
              <TouchableOpacity style={styles.logBtn} onPress={handleLogWeight}>
                <Text style={styles.logBtnText}>LOG</Text>
              </TouchableOpacity>
            </View>
            {todayLog?.weight ? (
              <Text style={styles.loggedText}>Today: {todayLog.weight} kg</Text>
            ) : null}
          </View>
        </View>

        <View style={styles.goalCard}>
          <Text style={styles.goalTitle}>🏆 TARGET PHYSIQUE</Text>
          <Text style={styles.goalText}>
            <Text style={{ color: colors.accent }}>Anime Style</Text>
            {' — '}Lean athletic build with visible muscle definition, improved posture, and functional strength.
            Natural transformation through{'\n'}
            <Text style={{ color: colors.green }}>bodyweight training</Text>,
            {' '}<Text style={{ color: colors.gold }}>balanced nutrition</Text>,
            {' '}and{' '}
            <Text style={{ color: colors.purple }}>consistent recovery</Text>.
          </Text>
        </View>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  logo: {
    fontFamily: typography.fontFamily.orbitronBlack,
    fontSize: 16,
    color: colors.accent,
    letterSpacing: 3,
  },
  sublogo: { color: colors.muted, fontSize: 10, letterSpacing: 2 },
  headerStats: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  headerStat: { alignItems: 'center' },
  headerValue: {
    fontFamily: typography.fontFamily.orbitronBlack,
    fontSize: 20,
    fontWeight: '900',
  },
  headerLabel: { color: colors.muted, fontSize: 9, letterSpacing: 1 },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 100 },
  rankRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: `${colors.gold}44`,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  streakIcon: { fontSize: 16 },
  streakText: {
    fontSize: 11,
    fontFamily: typography.fontFamily.rajdhaniSemiBold,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  progressCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    color: colors.muted,
    fontSize: 11,
    fontFamily: typography.fontFamily.orbitron,
    letterSpacing: 1,
  },
  progressPct: {
    color: colors.accent,
    fontFamily: typography.fontFamily.orbitron,
    fontSize: 13,
  },
  progressMarkers: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  markerText: { color: colors.muted, fontSize: 10 },
  section: { marginBottom: 16 },
  weightLogCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
  },
  weightLogTitle: {
    color: colors.muted,
    fontSize: 10,
    fontFamily: typography.fontFamily.orbitron,
    letterSpacing: 2,
    marginBottom: 8,
  },
  weightLogRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  weightInput: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 8,
    color: colors.text,
    fontSize: 13,
  },
  logBtn: {
    backgroundColor: colors.accent,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  logBtnText: {
    color: colors.background,
    fontFamily: typography.fontFamily.rajdhaniBold,
    fontWeight: '700',
    fontSize: 13,
  },
  loggedText: {
    color: colors.green,
    fontSize: 11,
    marginTop: 6,
    fontFamily: typography.fontFamily.rajdhani,
  },
  routinesContainer: {
    marginBottom: 24,
  },
  routineCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
  },
  routineCardTitle: {
    fontSize: 12,
    fontFamily: typography.fontFamily.orbitron,
    letterSpacing: 2,
    marginBottom: 4,
  },
  routineDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: 8,
  },
  routineExerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  routineExerciseIcon: { fontSize: 14 },
  routineExerciseName: {
    flex: 1,
    color: colors.text,
    fontSize: 12,
  },
  routineExerciseDetail: {
    color: colors.muted,
    fontSize: 11,
    fontFamily: typography.fontFamily.rajdhaniSemiBold,
  },
  goalCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: '#9B59FF33',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  goalTitle: {
    color: colors.muted,
    fontSize: 10,
    fontFamily: typography.fontFamily.orbitron,
    letterSpacing: 2,
    marginBottom: 8,
  },
  goalText: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 22,
  },
});
