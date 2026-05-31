import { View, Text, ScrollView, StyleSheet, Dimensions } from 'react-native';
import Svg, { Polyline, Circle, Line, Rect, Text as SvgText } from 'react-native-svg';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { useStore } from '../../src/store/useStore';
import { SectionHeader } from '../../src/components/SectionHeader';
import { StatCard } from '../../src/components/StatCard';
import { RankBadge } from '../../src/components/RankBadge';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CHART_W = SCREEN_WIDTH - 64;
const CHART_H = 180;
const PAD = 30;

export default function AnalyticsScreen() {
  const profile = useStore(s => s.profile);
  const days = useStore(s => s.days);
  const workoutDays = useStore(s => s.workoutDays);
  const streak = useStore(s => s.streak);
  const totalXp = useStore(s => s.totalXp);
  const targetWeight = profile?.targetWeight ?? 60;
  const startWeight = profile?.startWeight ?? 52;
  const currentWeight = profile?.currentWeight ?? startWeight;

  const weightEntries = Object.entries(days)
    .filter(([, v]) => v.weight && v.weight > 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-30);

  const weights = weightEntries.map(([, v]) => v.weight!);
  const minW = Math.min(...weights, startWeight) - 1;
  const maxW = Math.max(...weights, targetWeight) + 1;
  const range = maxW - minW || 1;

  const toX = (i: number) => PAD + (i / Math.max(weights.length - 1, 1)) * (CHART_W - 2 * PAD);
  const toY = (w: number) => CHART_H - PAD - ((w - minW) / range) * (CHART_H - 2 * PAD);

  const points = weights.map((w, i) => `${toX(i)},${toY(w)}`).join(' ');

  const totalWorkouts = Object.values(workoutDays).filter(d => d.completed).length;
  const totalExcused = Object.values(workoutDays).filter(d => d.excused).length;
  const totalProtein = Object.values(days).reduce((s, d) => s + (d.protein || 0), 0);
  const avgProtein = Object.values(days).length > 0
    ? Math.round(totalProtein / Object.values(days).length)
    : 0;

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const weeklyData = weekDays.map((_, i) => {
    const count = Object.entries(workoutDays)
      .filter(([k]) => new Date(k).getDay() === ((i + 1) % 7))
      .filter(([, v]) => v.completed).length;
    return count;
  });
  const maxWeekly = Math.max(...weeklyData, 1);
  const barW = (CHART_W - 2 * PAD) / 7 - 4;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>📊 ANALYTICS</Text>
        <Text style={styles.sublogo}>PERFORMANCE DATA</Text>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <SectionHeader title="HUNTER PROFILE" sub="RANK & PROGRESSION" color={colors.gold} />
        <RankBadge totalXp={totalXp} />

        <SectionHeader title="CORE METRICS" sub="OVERALL STATISTICS" color={colors.accent} />
        <View style={styles.statsGrid}>
          <StatCard label="Total Workouts" value={`${totalWorkouts}`} color={colors.accent} icon="💪" />
          <StatCard label="Excused Days" value={`${totalExcused}`} color={colors.orange} icon="🛡️" />
          <StatCard label="Avg Protein" value={`${avgProtein}g`} color={colors.green} icon="🥩" />
        </View>

        <SectionHeader title="STREAK ANALYSIS" sub="CONSISTENCY TRACKER" color={colors.gold} />
        <View style={styles.streakCard}>
          <View style={styles.streakRow}>
            <View style={styles.streakItem}>
              <Text style={[styles.streakValue, { color: colors.green }]}>{streak.currentStreak}</Text>
              <Text style={styles.streakLabel}>Current</Text>
            </View>
            <View style={styles.streakDivider} />
            <View style={styles.streakItem}>
              <Text style={[styles.streakValue, { color: colors.gold }]}>{streak.longestStreak}</Text>
              <Text style={styles.streakLabel}>Longest</Text>
            </View>
            <View style={styles.streakDivider} />
            <View style={styles.streakItem}>
              <Text style={[styles.streakValue, { color: colors.accent }]}>{streak.pausedDays}</Text>
              <Text style={styles.streakLabel}>Paused</Text>
            </View>
          </View>
        </View>

        <SectionHeader title="WEIGHT TREND" sub="BODYWEIGHT TRACKING" color={colors.green} />
        {weights.length > 1 ? (
          <View style={styles.chartCard}>
            <View style={styles.chartLabels}>
              <Text style={styles.chartLabel}>{maxW.toFixed(1)}</Text>
              <Text style={styles.chartLabel}>{((minW + maxW) / 2).toFixed(1)}</Text>
              <Text style={styles.chartLabel}>{minW.toFixed(1)}</Text>
            </View>
            <Svg width={CHART_W} height={CHART_H}>
              <Line x1={PAD} y1={toY(targetWeight)} x2={CHART_W - PAD} y2={toY(targetWeight)} stroke={colors.gold} strokeWidth={1} strokeDasharray="4,4" />
              <SvgText x={CHART_W - PAD - 20} y={toY(targetWeight) - 4} fill={colors.gold} fontSize={8} fontWeight="bold">GOAL</SvgText>
              <Polyline points={points} fill="none" stroke={colors.accent} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              {weights.map((w, i) => (
                <Circle key={i} cx={toX(i)} cy={toY(w)} r={2.5} fill={colors.accent} />
              ))}
              <SvgText x={PAD} y={CHART_H - 4} fill={colors.muted} fontSize={8}>
                {weightEntries[0]?.[0]?.split('-')?.[2] || ''}
              </SvgText>
              <SvgText x={CHART_W - PAD - 16} y={CHART_H - 4} fill={colors.muted} fontSize={8}>
                {weightEntries[weightEntries.length - 1]?.[0]?.split('-')?.[2] || ''}
              </SvgText>
            </Svg>
            <View style={styles.goalMarker}>
              <Text style={styles.goalMarkerText}>🎯 Goal: {targetWeight} kg</Text>
              <Text style={[styles.goalMarkerText, { color: colors.green }]}>
                Current: {currentWeight.toFixed(1)} kg
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.chartCard}>
            <Text style={{ color: colors.muted, textAlign: 'center', padding: 40 }}>
              Log your weight daily to see trends.
            </Text>
          </View>
        )}

        <SectionHeader title="WEEKLY FREQUENCY" sub="WORKOUTS PER DAY" color={colors.accent} />
        <View style={styles.chartCard}>
          <Svg width={CHART_W} height={120}>
            {weeklyData.map((count, i) => {
              const h = (count / maxWeekly) * 80;
              const x = PAD + i * ((CHART_W - 2 * PAD) / 7) + 2;
              const w = barW;
              const y = 90 - h;
              return (
                <Rect
                  key={i}
                  x={x}
                  y={y}
                  width={w}
                  height={h || 1}
                  fill={colors.accent}
                  rx={3}
                  ry={3}
                />
              );
            })}
            {weeklyData.map((count, i) => {
              const h = (count / maxWeekly) * 80;
              const x = PAD + i * ((CHART_W - 2 * PAD) / 7) + 2;
              const w = barW;
              return (
                <SvgText
                  key={`label-${i}`}
                  x={x + w / 2}
                  y={90 - h - 4}
                  fill={colors.text}
                  fontSize={9}
                  textAnchor="middle"
                >
                  {count}
                </SvgText>
              );
            })}
            {weekDays.map((d, i) => (
              <SvgText
                key={d}
                x={PAD + i * ((CHART_W - 2 * PAD) / 7) + barW / 2}
                y={110}
                fill={colors.muted}
                fontSize={7}
                textAnchor="middle"
              >
                {d.substring(0, 3)}
              </SvgText>
            ))}
          </Svg>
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
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 16 },
  streakCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  streakRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  streakItem: { alignItems: 'center' },
  streakValue: { fontSize: 28, fontFamily: typography.fontFamily.orbitronBlack, fontWeight: '900' },
  streakLabel: { color: colors.muted, fontSize: 10, letterSpacing: 1, marginTop: 2 },
  streakDivider: { width: 1, height: 40, backgroundColor: colors.border },
  chartCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  chartLabels: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'space-between',
    paddingVertical: PAD + 4,
    paddingLeft: 4,
  },
  chartLabel: { color: colors.muted, fontSize: 8 },
  goalMarker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: PAD,
    marginTop: 8,
  },
  goalMarkerText: { color: colors.muted, fontSize: 9 },
});
