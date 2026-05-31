import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

interface Props {
  value: number;
  max: number;
  color?: string;
  height?: number;
  showLabel?: boolean;
}

export function GlowBar({ value, max, color = colors.accent, height = 10, showLabel = true }: Props) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

  return (
    <View>
      <View style={[styles.track, { height }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${pct}%`,
              height,
              backgroundColor: color,
              shadowColor: color,
            },
          ]}
        />
      </View>
      {showLabel ? (
        <Text style={[styles.label, { color }]}>{pct}%</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    backgroundColor: colors.dim,
    borderRadius: 99,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: 99,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 4,
  },
  label: {
    fontSize: 10,
    fontFamily: typography.fontFamily.orbitron,
    letterSpacing: 1,
    marginTop: 2,
    textAlign: 'right',
  },
});
