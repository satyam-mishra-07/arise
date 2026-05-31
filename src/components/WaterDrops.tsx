import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { GlowBar } from './GlowBar';

interface Props {
  current: number;
  goal: number;
  onSet: (glasses: number) => void;
}

export function WaterDrops({ current, goal, onSet }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>💧 WATER INTAKE</Text>
      <View style={styles.drops}>
        {Array.from({ length: goal }).map((_, i) => (
          <TouchableOpacity
            key={i}
            style={[
              styles.drop,
              {
                backgroundColor: i < current ? `${colors.accent}33` : colors.surface,
                borderColor: i < current ? colors.accent : colors.border,
              },
            ]}
            onPress={() => onSet(i + 1)}
          >
            <Text style={styles.dropEmoji}>💧</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.label}>
        {current}/{goal} glasses today
      </Text>
      <View style={styles.bar}>
        <GlowBar value={current} max={goal} color={colors.accent} height={6} showLabel={false} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: `${colors.accent}33`,
    borderRadius: 12,
    padding: 16,
  },
  title: {
    color: colors.accent,
    fontSize: 12,
    fontFamily: 'sans-serif',
    letterSpacing: 2,
    marginBottom: 12,
  },
  drops: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  drop: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  dropEmoji: { fontSize: 16 },
  label: { color: colors.muted, fontSize: 11 },
  bar: { marginTop: 8 },
});
