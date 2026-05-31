import { View, Text, StyleSheet } from 'react-native';
import { useEffect, useState, useRef } from 'react';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { QUOTES } from '../data/quotes';

export function QuoteBox() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIdx(prev => (prev + 1) % QUOTES.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.box}>
      <View style={styles.bg} pointerEvents="none">
        <Text style={styles.bgIcon}>⚔️</Text>
      </View>
      <Text style={styles.top}>◆ DAILY HUNTER'S MANDATE</Text>
      <Text style={styles.text}>"{QUOTES[idx]}"</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: '#0D1220',
    borderWidth: 1,
    borderColor: '#00D4FF33',
    borderRadius: 16,
    padding: 20,
    marginBottom: 28,
    position: 'relative',
    overflow: 'hidden',
  },
  bg: { position: 'absolute', top: -20, right: -20 },
  bgIcon: { fontSize: 80, opacity: 0.05 },
  top: {
    color: colors.muted,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily.orbitron,
    letterSpacing: 2,
    marginBottom: 8,
  },
  text: {
    color: colors.accent,
    fontSize: typography.sizes.lg,
    fontFamily: typography.fontFamily.rajdhaniSemiBold,
    letterSpacing: 0.5,
  },
});
