import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { DAYS, SCHEDULE } from '../data/workoutDefaults';

interface Props {
  workoutStatus: boolean[];
  onToggle: (index: number) => void;
  readonly?: boolean;
}

export function WeekGrid({ workoutStatus, onToggle, readonly = false }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>WEEKLY WORKOUT LOG</Text>
      <View style={styles.grid}>
        {DAYS.map((d, i) => {
          const isRest = SCHEDULE[i] === 'Rest';
          const done = workoutStatus[i];
          return (
            <TouchableOpacity
              key={d}
              style={styles.col}
              onPress={() => !isRest && !readonly && onToggle(i)}
              activeOpacity={isRest || readonly ? 1 : 0.6}
              disabled={isRest || readonly}
            >
              <Text style={styles.dayTop}>{d}</Text>
              <View
                style={[
                  styles.box,
                  {
                    backgroundColor: isRest ? colors.dim : done ? `${colors.accent}33` : colors.surface,
                    borderColor: isRest ? colors.dim : done ? colors.accent : colors.border,
                    shadowColor: done ? colors.accent : 'transparent',
                  },
                ]}
              >
                <Text style={styles.boxText}>
                  {isRest ? '💤' : done ? '✓' : ''}
                </Text>
              </View>
              <Text style={styles.dayBottom}>{SCHEDULE[i]}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
  },
  title: {
    color: colors.muted,
    fontSize: 11,
    fontFamily: typography.fontFamily.orbitron,
    letterSpacing: 1,
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    gap: 8,
  },
  col: { flex: 1, alignItems: 'center' },
  dayTop: {
    color: colors.muted,
    fontSize: 9,
    marginBottom: 4,
    fontFamily: typography.fontFamily.orbitron,
  },
  box: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  boxText: { fontSize: 14, fontWeight: '900' },
  dayBottom: {
    color: colors.muted,
    fontSize: 8,
    marginTop: 2,
  },
});
