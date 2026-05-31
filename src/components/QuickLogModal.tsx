import { View, Text, TouchableOpacity, TextInput, Modal, StyleSheet, Alert } from 'react-native';
import { useState } from 'react';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { useStore } from '../store/useStore';
import { SCHEDULE } from '../data/workoutDefaults';

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function QuickLogModal({ visible, onClose }: Props) {
  const logWeight = useStore(s => s.logWeight);
  const setWater = useStore(s => s.setWater);
  const completeWorkout = useStore(s => s.completeWorkout);
  const todayLog = useStore(s => s.todayLog);
  const todayWorkout = useStore(s => s.todayWorkout);

  const [weightInput, setWeightInput] = useState('');

  const today = new Date();
  const dow = (today.getDay() + 6) % 7;
  const isRest = SCHEDULE[dow] === 'Rest';

  const handleLogWeight = () => {
    const w = parseFloat(weightInput);
    if (!w || w < 20 || w > 300) {
      Alert.alert('Invalid', 'Enter a valid weight (20-300 kg)');
      return;
    }
    logWeight(w);
    setWeightInput('');
  };

  const handleCompleteWorkout = () => {
    if (isRest) {
      Alert.alert('Rest Day', 'Today is a scheduled rest day.');
      return;
    }
    if (todayWorkout?.completed) {
      Alert.alert('Done', 'Workout already completed today.');
      return;
    }
    completeWorkout();
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>⚡ QUICK LOG</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.close}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⚖️ Log Weight</Text>
            <View style={styles.row}>
              <TextInput
                style={styles.input}
                placeholder="kg"
                placeholderTextColor={colors.muted}
                keyboardType="decimal-pad"
                value={weightInput}
                onChangeText={setWeightInput}
              />
              <TouchableOpacity style={styles.btn} onPress={handleLogWeight}>
                <Text style={styles.btnText}>LOG</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💧 Water</Text>
            <View style={styles.waterRow}>
              {Array.from({ length: 8 }).map((_, i) => (
                <TouchableOpacity
                  key={i}
                  style={[
                    styles.waterDrop,
                    {
                      backgroundColor: i < (todayLog?.waterIntake ?? 0) ? `${colors.accent}33` : colors.surface,
                      borderColor: i < (todayLog?.waterIntake ?? 0) ? colors.accent : colors.border,
                    },
                  ]}
                  onPress={() => setWater(i + 1)}
                >
                  <Text>💧</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💪 Workout</Text>
            <TouchableOpacity
              style={[
                styles.workoutBtn,
                {
                  backgroundColor: isRest ? colors.dim : `${colors.accent}22`,
                  borderColor: isRest ? colors.dim : colors.accent,
                  opacity: isRest ? 0.5 : 1,
                },
              ]}
              onPress={handleCompleteWorkout}
              disabled={isRest}
            >
              <Text style={[styles.workoutBtnText, { color: isRest ? colors.muted : colors.accent }]}>
                {isRest ? 'REST DAY' : todayWorkout?.completed ? '✓ COMPLETED' : 'MARK WORKOUT DONE'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#00000088',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    color: colors.accent,
    fontSize: typography.sizes.lg,
    fontFamily: typography.fontFamily.orbitron,
    letterSpacing: 2,
  },
  close: { color: colors.muted, fontSize: 20 },
  section: { marginBottom: 20 },
  sectionTitle: {
    color: colors.text,
    fontSize: typography.sizes.md,
    fontFamily: typography.fontFamily.rajdhaniSemiBold,
    marginBottom: 8,
  },
  row: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 10,
    color: colors.text,
    fontSize: typography.sizes.md,
  },
  btn: {
    backgroundColor: colors.accent,
    borderRadius: 8,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  btnText: {
    color: colors.background,
    fontFamily: typography.fontFamily.rajdhaniBold,
    fontWeight: '700',
    fontSize: 13,
  },
  waterRow: { flexDirection: 'row', gap: 6 },
  waterDrop: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  workoutBtn: {
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
  },
  workoutBtnText: {
    fontFamily: typography.fontFamily.rajdhaniSemiBold,
    fontSize: typography.sizes.md,
    fontWeight: '600',
  },
});
