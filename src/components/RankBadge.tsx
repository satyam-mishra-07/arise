import { View, Text, StyleSheet } from 'react-native';
import { getRank, xpToNextRank } from '../data/ranks';
import { typography } from '../theme/typography';
import { colors } from '../theme/colors';

interface Props {
  totalXp: number;
  compact?: boolean;
}

export function RankBadge({ totalXp, compact = false }: Props) {
  const rank = getRank(totalXp);
  const xpNeeded = xpToNextRank(totalXp);

  if (compact) {
    return (
      <View style={[styles.compactBadge, { borderColor: rank.color }]}>
        <Text style={styles.compactIcon}>{rank.icon}</Text>
        <Text style={[styles.compactRank, { color: rank.color }]}>{rank.rank}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { borderColor: `${rank.color}44` }]}>
      <View style={styles.header}>
        <Text style={styles.icon}>{rank.icon}</Text>
        <View>
          <Text style={[styles.rankLabel, { color: rank.color }]}>{rank.rank}</Text>
          <Text style={styles.rankTitle}>HUNTER RANK</Text>
        </View>
      </View>
      <View style={styles.xpRow}>
        <Text style={styles.xpLabel}>XP: {totalXp}</Text>
        {xpNeeded > 0 ? (
          <Text style={styles.xpNext}>{xpNeeded} XP to next rank</Text>
        ) : (
          <Text style={styles.xpNext}>MAX RANK</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  icon: { fontSize: 32 },
  rankLabel: {
    fontSize: typography.sizes.xxl,
    fontFamily: typography.fontFamily.orbitronBlack,
    fontWeight: '900',
    lineHeight: 32,
  },
  rankTitle: {
    color: colors.muted,
    fontSize: 9,
    fontFamily: typography.fontFamily.orbitron,
    letterSpacing: 2,
  },
  xpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  xpLabel: {
    color: colors.text,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily.rajdhaniSemiBold,
  },
  xpNext: {
    color: colors.muted,
    fontSize: 10,
    fontFamily: typography.fontFamily.orbitron,
    letterSpacing: 1,
  },
  compactBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  compactIcon: { fontSize: 14 },
  compactRank: {
    fontSize: 11,
    fontFamily: typography.fontFamily.orbitronBold,
    fontWeight: '700',
  },
});
