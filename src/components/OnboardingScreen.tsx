import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { useStore } from '../store/useStore';

interface Props {
  onComplete: () => void;
}

export function OnboardingScreen({ onComplete }: Props) {
  const completeOnboarding = useStore(s => s.completeOnboarding);
  const [step, setStep] = useState(0);
  const [startWeight, setStartWeight] = useState('');
  const [targetWeight, setTargetWeight] = useState('');
  const [dailyCalorieGoal, setDailyCalorieGoal] = useState('2500');
  const [dailyProteinGoal, setDailyProteinGoal] = useState('100');
  const [dailyWaterGoal, setDailyWaterGoal] = useState('8');

  const steps = [
    {
      title: 'WELCOME, HUNTER',
      subtitle: 'Your fitness journey begins now. Set your foundation.',
      content: (
        <View style={styles.stepContent}>
          <Text style={styles.emoji}>⚔️</Text>
          <Text style={styles.desc}>
            The ARISE SYSTEM will guide your daily training,{'\n'}
            track your nutrition, and monitor your progress.{'\n\n'}
            Let's set up your profile.
          </Text>
        </View>
      ),
    },
    {
      title: 'YOUR WEIGHT',
      subtitle: 'STARTING POINT & TARGET',
      content: (
        <View style={styles.stepContent}>
          <View style={styles.field}>
            <Text style={styles.label}>Current Weight (kg)</Text>
            <TextInput
              style={styles.input}
              value={startWeight}
              onChangeText={setStartWeight}
              keyboardType="decimal-pad"
              placeholder="e.g. 70"
              placeholderTextColor={colors.muted}
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Target Weight (kg)</Text>
            <TextInput
              style={styles.input}
              value={targetWeight}
              onChangeText={setTargetWeight}
              keyboardType="decimal-pad"
              placeholder="e.g. 65"
              placeholderTextColor={colors.muted}
            />
          </View>
        </View>
      ),
    },
    {
      title: 'DAILY GOALS',
      subtitle: 'CALORIES, PROTEIN & WATER',
      content: (
        <View style={styles.stepContent}>
          <View style={styles.field}>
            <Text style={styles.label}>Daily Calorie Goal</Text>
            <TextInput
              style={styles.input}
              value={dailyCalorieGoal}
              onChangeText={setDailyCalorieGoal}
              keyboardType="number-pad"
              placeholderTextColor={colors.muted}
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Daily Protein Goal (g)</Text>
            <TextInput
              style={styles.input}
              value={dailyProteinGoal}
              onChangeText={setDailyProteinGoal}
              keyboardType="number-pad"
              placeholderTextColor={colors.muted}
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Daily Water Goal (glasses)</Text>
            <TextInput
              style={styles.input}
              value={dailyWaterGoal}
              onChangeText={setDailyWaterGoal}
              keyboardType="number-pad"
              placeholderTextColor={colors.muted}
            />
          </View>
        </View>
      ),
    },
  ];

  const handleNext = () => {
    if (step === 1) {
      const sw = parseFloat(startWeight);
      const tw = parseFloat(targetWeight);
      if (isNaN(sw) || isNaN(tw) || sw <= 0 || tw <= 0) return;
    }
    if (step === 2) {
      const cals = parseFloat(dailyCalorieGoal);
      const pro = parseFloat(dailyProteinGoal);
      const water = parseInt(dailyWaterGoal, 10);
      if (isNaN(cals) || isNaN(pro) || isNaN(water) || cals <= 0 || pro <= 0 || water <= 0) return;
    }
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      handleFinish();
    }
  };

  const handleFinish = async () => {
    await completeOnboarding({
      startWeight: parseFloat(startWeight),
      targetWeight: parseFloat(targetWeight),
      dailyCalorieGoal: parseFloat(dailyCalorieGoal),
      dailyProteinGoal: parseFloat(dailyProteinGoal),
      dailyWaterGoal: parseInt(dailyWaterGoal, 10),
    });
    onComplete();
  };

  const isLast = step === steps.length - 1;
  const canProceed = (() => {
    if (step === 0) return true;
    if (step === 1) return parseFloat(startWeight) > 0 && parseFloat(targetWeight) > 0;
    if (step === 2) return parseFloat(dailyCalorieGoal) > 0 && parseFloat(dailyProteinGoal) > 0 && parseInt(dailyWaterGoal, 10) > 0;
    return true;
  })();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.stepIndicator}>
          STEP {step + 1} OF {steps.length}
        </Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${((step + 1) / steps.length) * 100}%` }]} />
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>{steps[step].title}</Text>
        <Text style={styles.subtitle}>{steps[step].subtitle}</Text>
        {steps[step].content}
      </ScrollView>

      <View style={styles.footer}>
        {step > 0 && (
          <TouchableOpacity style={styles.backBtn} onPress={() => setStep(step - 1)}>
            <Text style={styles.backBtnText}>BACK</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.nextBtn, !canProceed && styles.nextBtnDisabled]}
          onPress={handleNext}
          disabled={!canProceed}
        >
          <Text style={[styles.nextBtnText, !canProceed && styles.nextBtnTextDisabled]}>
            {isLast ? 'ACTIVATE' : 'NEXT'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: 16,
    paddingTop: 50,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  stepIndicator: {
    color: colors.muted,
    fontSize: 10,
    fontFamily: typography.fontFamily.orbitron,
    letterSpacing: 2,
    marginBottom: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: colors.dim,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: 2,
  },
  scroll: { flex: 1 },
  scrollContent: { padding: 24, paddingBottom: 100 },
  title: {
    color: colors.accent,
    fontSize: 24,
    fontFamily: typography.fontFamily.orbitron,
    letterSpacing: 3,
    marginBottom: 4,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: 32,
  },
  stepContent: { gap: 16 },
  emoji: { fontSize: 64, textAlign: 'center', marginVertical: 20 },
  desc: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
  },
  field: { gap: 6 },
  label: {
    color: colors.text,
    fontSize: 12,
    fontFamily: typography.fontFamily.rajdhaniSemiBold,
    letterSpacing: 1,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    color: colors.text,
    fontSize: 16,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    paddingBottom: 32,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  backBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
  },
  backBtnText: {
    color: colors.muted,
    fontFamily: typography.fontFamily.rajdhaniSemiBold,
    fontSize: 13,
    letterSpacing: 2,
  },
  nextBtn: {
    flex: 2,
    backgroundColor: `${colors.accent}22`,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
  },
  nextBtnDisabled: {
    opacity: 0.3,
  },
  nextBtnText: {
    color: colors.accent,
    fontFamily: typography.fontFamily.rajdhaniSemiBold,
    fontSize: 13,
    letterSpacing: 2,
  },
  nextBtnTextDisabled: {
    color: colors.muted,
  },
});
