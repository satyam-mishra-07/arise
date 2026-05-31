import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Modal } from 'react-native';
import { useState } from 'react';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { useStore } from '../../src/store/useStore';
import { SectionHeader } from '../../src/components/SectionHeader';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['M','T','W','T','F','S','S'];

export default function CalendarScreen() {
  const days = useStore(s => s.days);
  const workoutDays = useStore(s => s.workoutDays);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDayDetail, setSelectedDayDetail] = useState<any>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const startDow = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prev = () => setCurrentDate(new Date(year, month - 1, 1));
  const next = () => setCurrentDate(new Date(year, month + 1, 1));

  const dateKey = (d: number) => {
    const m = `${month + 1}`.padStart(2, '0');
    const dd = `${d}`.padStart(2, '0');
    return `${year}-${m}-${dd}`;
  };

  const getDayActivity = (d: number) => {
    const dayLog = days[dateKey(d)];
    if (!dayLog) return { workout: false, water: false, nutrition: false, weight: false, level: 0 };
    const wk = workoutDays[dateKey(d)];
    const work = wk?.completed || wk?.excused || false;
    const wat = dayLog.waterIntake ? dayLog.waterIntake > 0 : false;
    const nut = dayLog.protein ? dayLog.protein > 0 : false;
    const wgt = dayLog.weight ? dayLog.weight > 0 : false;
    const level = (work ? 1 : 0) + (wat ? 1 : 0) + (nut ? 1 : 0) + (wgt ? 1 : 0);
    return { workout: work, water: wat, nutrition: nut, weight: wgt, level };
  };

  const handleDayPress = (d: number) => {
    const key = dateKey(d);
    const dayLog = days[key];
    const wk = workoutDays[key];
    if (dayLog) {
      setSelectedDayDetail({
        ...dayLog,
        date: `${d} ${MONTHS[month]} ${year}`,
        workoutCompleted: wk?.completed || false,
        workoutExcused: wk?.excused || false,
      });
    } else {
      setSelectedDayDetail({
        date: `${d} ${MONTHS[month]} ${year}`,
        workoutCompleted: false,
        workoutExcused: false,
        waterIntake: 0,
        calories: 0,
        protein: 0,
        weight: 0,
        notes: '',
        xpEarned: 0,
      });
    }
  };

  const dots = (level: number) => {
    if (level === 0) return null;
    return (
      <View style={styles.dotsRow}>
        {[colors.accent, colors.green, colors.gold, colors.purple].slice(0, level).map((c, i) => (
          <View key={i} style={[styles.dot, { backgroundColor: c }]} />
        ))}
      </View>
    );
  };

  const weeks: any[] = [];
  const totalDays = startDow + daysInMonth;
  const numWeeks = Math.ceil(totalDays / 7);
  let dayNum = 1;

  for (let w = 0; w < numWeeks; w++) {
    const cells: any[] = [];
    for (let d = 0; d < 7; d++) {
      if ((w === 0 && d < startDow) || dayNum > daysInMonth) {
        cells.push(<View key={`e-${d}`} style={styles.dayCell} />);
      } else {
        const currentDayNum = dayNum;
        const activity = getDayActivity(currentDayNum);
        const isToday = (() => {
          const t = new Date();
          return t.getFullYear() === year && t.getMonth() === month && t.getDate() === currentDayNum;
        })();
        cells.push(
          <TouchableOpacity
            key={currentDayNum}
            style={[styles.dayCell, isToday && styles.todayCell]}
            onPress={() => handleDayPress(currentDayNum)}
          >
            <Text style={[styles.dayNum, isToday && { color: colors.accent }]}>{currentDayNum}</Text>
            {dots(activity.level)}
          </TouchableOpacity>
        );
        dayNum++;
      }
    }
    weeks.push(
      <View key={w} style={styles.weekRow}>
        {cells}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>📅 CALENDAR</Text>
        <Text style={styles.sublogo}>ACTIVITY HISTORY</Text>
      </View>
      <ScrollView style={styles.scroll}>
        <SectionHeader title="MONTH VIEW" sub="TRACK YOUR CONSISTENCY" color={colors.accent} />

        <View style={styles.calCard}>
          <View style={styles.monthNav}>
            <TouchableOpacity onPress={prev}>
              <Text style={styles.navBtn}>◀</Text>
            </TouchableOpacity>
            <Text style={styles.monthTitle}>{MONTHS[month]} {year}</Text>
            <TouchableOpacity onPress={next}>
              <Text style={styles.navBtn}>▶</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.weekHeader}>
            {DAYS.map(d => (
              <Text key={d} style={styles.weekHeaderText}>{d}</Text>
            ))}
          </View>
          {weeks}
        </View>

        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.accent }]} />
            <Text style={styles.legendText}>Workout</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.green }]} />
            <Text style={styles.legendText}>Water</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.gold }]} />
            <Text style={styles.legendText}>Nutrition</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.purple }]} />
            <Text style={styles.legendText}>Weight</Text>
          </View>
        </View>
      </ScrollView>

      <Modal visible={!!selectedDayDetail} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{selectedDayDetail?.date}</Text>
            <View style={styles.detailGrid}>
              <View style={[styles.detailItem, selectedDayDetail?.workoutCompleted ? styles.detailActive : styles.detailInactive]}>
                <Text style={styles.detailIcon}>💪</Text>
                <Text style={styles.detailLabel}>Workout</Text>
                <Text style={[styles.detailValue, { color: selectedDayDetail?.workoutCompleted ? colors.green : colors.muted }]}>
                  {selectedDayDetail?.workoutCompleted ? '✓ Done' : selectedDayDetail?.workoutExcused ? 'Excused' : '—'}
                </Text>
              </View>
              <View style={[styles.detailItem, selectedDayDetail?.waterIntake ? styles.detailActive : styles.detailInactive]}>
                <Text style={styles.detailIcon}>💧</Text>
                <Text style={styles.detailLabel}>Water</Text>
                <Text style={[styles.detailValue, { color: selectedDayDetail?.waterIntake ? colors.accent : colors.muted }]}>
                  {selectedDayDetail?.waterIntake ? `${selectedDayDetail.waterIntake} glasses` : '—'}
                </Text>
              </View>
              <View style={[styles.detailItem, selectedDayDetail?.protein ? styles.detailActive : styles.detailInactive]}>
                <Text style={styles.detailIcon}>🍱</Text>
                <Text style={styles.detailLabel}>Protein</Text>
                <Text style={[styles.detailValue, { color: selectedDayDetail?.protein ? colors.gold : colors.muted }]}>
                  {selectedDayDetail?.protein ? `${selectedDayDetail.protein.toFixed(0)}g` : '—'}
                </Text>
              </View>
              <View style={[styles.detailItem, selectedDayDetail?.weight ? styles.detailActive : styles.detailInactive]}>
                <Text style={styles.detailIcon}>⚖️</Text>
                <Text style={styles.detailLabel}>Weight</Text>
                <Text style={[styles.detailValue, { color: selectedDayDetail?.weight ? colors.green : colors.muted }]}>
                  {selectedDayDetail?.weight ? `${selectedDayDetail.weight}kg` : '—'}
                </Text>
              </View>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setSelectedDayDetail(null)}>
              <Text style={styles.closeBtnText}>CLOSE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  calCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    margin: 16,
    marginTop: 0,
  },
  monthNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  navBtn: { color: colors.accent, fontSize: 16, padding: 8 },
  monthTitle: {
    color: colors.text,
    fontSize: 16,
    fontFamily: typography.fontFamily.rajdhaniSemiBold,
    fontWeight: '600',
  },
  weekHeader: { flexDirection: 'row', marginBottom: 4 },
  weekHeaderText: {
    flex: 1,
    textAlign: 'center',
    color: colors.muted,
    fontSize: 10,
    fontFamily: typography.fontFamily.orbitron,
    letterSpacing: 1,
  },
  weekRow: { flexDirection: 'row' },
  dayCell: {
    flex: 1,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  todayCell: {
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: 6,
  },
  dayNum: { color: colors.text, fontSize: 12 },
  dotsRow: { flexDirection: 'row', gap: 2, marginTop: 2 },
  dot: { width: 4, height: 4, borderRadius: 2 },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 12,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { color: colors.muted, fontSize: 10 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 340,
  },
  modalTitle: {
    color: colors.accent,
    fontSize: 14,
    fontFamily: typography.fontFamily.orbitron,
    letterSpacing: 2,
    marginBottom: 16,
    textAlign: 'center',
  },
  detailGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  detailItem: {
    flex: 1,
    minWidth: '45%',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  detailActive: {
    backgroundColor: `${colors.accent}11`,
    borderWidth: 1,
    borderColor: `${colors.accent}33`,
  },
  detailInactive: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  detailIcon: { fontSize: 20, marginBottom: 4 },
  detailLabel: { color: colors.muted, fontSize: 9, letterSpacing: 1 },
  detailValue: { fontSize: 13, fontFamily: typography.fontFamily.rajdhaniBold },
  closeBtn: { padding: 12, alignItems: 'center', marginTop: 8 },
  closeBtnText: { color: colors.muted, fontSize: 12 },
});
