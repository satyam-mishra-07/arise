import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

interface Props {
  label: string;
  value: string | number;
  sub?: string;
  color?: string;
  icon?: string;
}

export function StatCard({ label, value, sub, color = colors.accent, icon }: Props) {
  return (
    <View style={styles.card}>
      <View style={[styles.bar, { backgroundColor: color }]} />
      <Text style={styles.label}>{icon} {label}</Text>
      <Text style={[styles.value, { color }]}>{value}</Text>
      {sub ? <Text style={styles.sub}>{sub}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  bar: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 3,
    height: '100%',
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
  label: {
    color: colors.muted,
    fontSize: typography.sizes.xs,
    letterSpacing: 2,
    marginBottom: 4,
    fontFamily: typography.fontFamily.orbitron,
    textTransform: 'uppercase',
  },
  value: {
    fontSize: typography.sizes.xxl,
    fontFamily: typography.fontFamily.orbitronBlack,
    fontWeight: '900',
    lineHeight: 32,
  },
  sub: {
    color: colors.muted,
    fontSize: typography.sizes.sm,
    marginTop: 4,
  },
});
