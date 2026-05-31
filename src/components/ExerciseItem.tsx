import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

interface Props {
  name: string;
  sets: number;
  reps: string;
  icon: string;
  completed: boolean;
  onToggle: () => void;
}

export function ExerciseItem({ name, sets, reps, icon, completed, onToggle }: Props) {
  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: completed ? `${colors.accent}11` : colors.surface,
          borderColor: completed ? colors.accent : colors.border,
        },
      ]}
      onPress={onToggle}
      activeOpacity={0.6}
    >
      <View
        style={[
          styles.checkbox,
          {
            borderColor: completed ? colors.accent : colors.dim,
            backgroundColor: completed ? `${colors.accent}22` : 'transparent',
            shadowColor: completed ? colors.accent : 'transparent',
          },
        ]}
      >
        <Text style={[styles.checkText, { color: colors.accent }]}>
          {completed ? '✓' : ''}
        </Text>
      </View>
      <Text style={styles.icon}>{icon}</Text>
      <View style={styles.info}>
        <Text style={[styles.name, { color: completed ? colors.accent : colors.text }]}>
          {name}
        </Text>
        <Text style={styles.detail}>
          {sets} sets × {reps} reps
        </Text>
      </View>
      <View
        style={[
          styles.badge,
          {
            backgroundColor: completed ? `${colors.green}22` : `${colors.muted}22`,
            borderColor: completed ? `${colors.green}44` : `${colors.muted}44`,
          },
        ]}
      >
        <Text
          style={[
            styles.badgeText,
            { color: completed ? colors.green : colors.muted },
          ]}
        >
          {completed ? 'DONE' : 'TODO'}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 3,
  },
  checkText: { fontSize: 12, fontWeight: '900' },
  icon: { fontSize: 18 },
  info: { flex: 1 },
  name: { fontSize: 13, fontWeight: '600' },
  detail: { color: colors.muted, fontSize: 11 },
  badge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
  },
  badgeText: { fontSize: 10,     fontFamily: 'sans-serif', letterSpacing: 1 },
});
