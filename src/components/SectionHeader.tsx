import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

interface Props {
  title: string;
  sub?: string;
  color?: string;
}

export function SectionHeader({ title, sub, color = colors.accent }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={[styles.line, { backgroundColor: color, shadowColor: color }]} />
        <Text style={[styles.title, { color }]}>{title}</Text>
      </View>
      {sub ? <Text style={styles.sub}>{sub}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  line: {
    width: 4,
    height: 28,
    borderRadius: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 12,
    elevation: 6,
  },
  title: {
    margin: 0,
    fontFamily: typography.fontFamily.orbitron,
    fontSize: typography.sizes.lg,
    letterSpacing: 2,
  },
  sub: {
    marginLeft: 16,
    color: colors.muted,
    fontSize: typography.sizes.sm,
    letterSpacing: 1,
  },
});
