import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

interface Props {
  name: string;
  emoji: string;
  kcal: number;
  protein: number;
  servings: number;
  onPlus: () => void;
  onMinus: () => void;
}

export function FoodItem({ name, emoji, kcal, protein, servings, onPlus, onMinus }: Props) {
  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: servings > 0 ? `${colors.gold}11` : colors.card,
          borderColor: servings > 0 ? colors.gold : colors.border,
        },
      ]}
    >
      <Text style={styles.emoji}>{emoji}</Text>
      <View style={styles.info}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.detail}>
          {kcal} kcal · {protein}g protein
        </Text>
      </View>
      <View style={styles.controls}>
        <TouchableOpacity style={styles.btn} onPress={onMinus}>
          <Text style={styles.btnText}>-</Text>
        </TouchableOpacity>
        <Text style={styles.count}>{servings}</Text>
        <TouchableOpacity style={[styles.btn, styles.btnPlus]} onPress={onPlus}>
          <Text style={[styles.btnText, { color: colors.gold }]}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  emoji: { fontSize: 20 },
  info: { flex: 1 },
  name: { color: colors.text, fontSize: 12, fontWeight: '600' },
  detail: { color: colors.muted, fontSize: 10 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btn: {
    backgroundColor: colors.dim,
    borderRadius: 4,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPlus: {
    backgroundColor: `${colors.gold}33`,
    borderWidth: 1,
    borderColor: `${colors.gold}44`,
  },
  btnText: { color: colors.text, fontWeight: '700', fontSize: 14 },
  count: {
    color: colors.gold,
    fontFamily: typography.fontFamily.orbitron,
    fontSize: 13,
    minWidth: 16,
    textAlign: 'center',
  },
});
