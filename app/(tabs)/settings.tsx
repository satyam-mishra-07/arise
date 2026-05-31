import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { useState } from 'react';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { useStore } from '../../src/store/useStore';
import { SectionHeader } from '../../src/components/SectionHeader';
import { RankBadge } from '../../src/components/RankBadge';

export default function SettingsScreen() {
  const profile = useStore(s => s.profile);
  const settings = useStore(s => s.settings);
  const totalXp = useStore(s => s.totalXp);
  const updateProfile = useStore(s => s.updateProfile);
  const updateSettings = useStore(s => s.updateSettings);
  const requestBackup = useStore(s => s.requestBackup);
  const requestRestore = useStore(s => s.requestRestore);
  const resetAll = useStore(s => s.resetAll);

  const [targetWeight, setTargetWeight] = useState(`${profile?.targetWeight ?? 60}`);
  const [targetProtein, setTargetProtein] = useState(`${settings?.dailyProteinGoal ?? 100}`);
  const [targetCalories, setTargetCalories] = useState(`${settings?.dailyCalorieGoal ?? 2500}`);

  const handleSaveGoals = () => {
    const tw = parseFloat(targetWeight);
    const tp = parseFloat(targetProtein);
    const tc = parseFloat(targetCalories);
    if (isNaN(tw) || isNaN(tp) || isNaN(tc)) {
      Alert.alert('Invalid', 'Enter valid numbers for all goals');
      return;
    }
    updateProfile({ targetWeight: tw });
    updateSettings({ dailyProteinGoal: tp, dailyCalorieGoal: tc });
    Alert.alert('Saved', 'Goals updated successfully');
  };

  const handleReset = () => {
    Alert.alert(
      'RESET ALL DATA',
      'This will permanently delete all your data including workout history, nutrition logs, and progress. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'DELETE EVERYTHING',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'ARE YOU ABSOLUTELY SURE?',
              'This cannot be undone. All progress will be lost.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Yes, Reset', style: 'destructive', onPress: resetAll },
              ]
            );
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>⚙️ SETTINGS</Text>
        <Text style={styles.sublogo}>SYSTEM CONFIGURATION</Text>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <SectionHeader title="HUNTER PROFILE" sub="YOUR IDENTITY" color={colors.gold} />
        <View style={styles.profileCard}>
          <RankBadge totalXp={totalXp} />
          <View style={styles.profileInfo}>
            <Text style={styles.profileLabel}>Arise ID</Text>
            <Text style={styles.profileValue}>HUNTER #{profile?.id?.toString().padStart(6, '0') ?? '000001'}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileLabel}>Total XP</Text>
            <Text style={[styles.profileValue, { color: colors.gold }]}>{totalXp.toLocaleString()} XP</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileLabel}>Member Since</Text>
            <Text style={styles.profileValue}>
              {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'Today'}
            </Text>
          </View>
        </View>

        <SectionHeader title="GOALS" sub="SET YOUR TARGETS" color={colors.accent} />
        <View style={styles.goalsCard}>
          <View style={styles.goalRow}>
            <Text style={styles.goalLabel}>Target Weight (kg)</Text>
            <TextInput
              style={styles.goalInput}
              value={targetWeight}
              onChangeText={setTargetWeight}
              keyboardType="decimal-pad"
            />
          </View>
          <View style={styles.goalRow}>
            <Text style={styles.goalLabel}>Daily Protein (g)</Text>
            <TextInput
              style={styles.goalInput}
              value={targetProtein}
              onChangeText={setTargetProtein}
              keyboardType="number-pad"
            />
          </View>
          <View style={styles.goalRow}>
            <Text style={styles.goalLabel}>Daily Calories</Text>
            <TextInput
              style={styles.goalInput}
              value={targetCalories}
              onChangeText={setTargetCalories}
              keyboardType="number-pad"
            />
          </View>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSaveGoals}>
            <Text style={styles.saveBtnText}>SAVE GOALS</Text>
          </TouchableOpacity>
        </View>

        <SectionHeader title="NOTIFICATIONS" sub="REMINDER SETTINGS" color={colors.purple} />
        <View style={styles.card}>
          <TouchableOpacity
            style={[styles.toggleRow, { opacity: settings.workoutReminderEnabled ? 1 : 0.5 }]}
            onPress={() => updateSettings({ workoutReminderEnabled: !settings.workoutReminderEnabled })}
          >
            <View>
              <Text style={styles.toggleLabel}>💪 Workout Reminder</Text>
              <Text style={styles.toggleTime}>{settings.workoutReminderTime}</Text>
            </View>
            <Text style={[styles.toggleStatus, { color: settings.workoutReminderEnabled ? colors.green : colors.muted }]}>
              {settings.workoutReminderEnabled ? 'ON' : 'OFF'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleRow, { opacity: settings.weighInReminderEnabled ? 1 : 0.5 }]}
            onPress={() => updateSettings({ weighInReminderEnabled: !settings.weighInReminderEnabled })}
          >
            <View>
              <Text style={styles.toggleLabel}>⚖️ Weigh-In Reminder</Text>
              <Text style={styles.toggleTime}>{settings.weighInReminderTime}</Text>
            </View>
            <Text style={[styles.toggleStatus, { color: settings.weighInReminderEnabled ? colors.green : colors.muted }]}>
              {settings.weighInReminderEnabled ? 'ON' : 'OFF'}
            </Text>
          </TouchableOpacity>
        </View>

        <SectionHeader title="DATA MANAGEMENT" sub="BACKUP & RESTORE" color={colors.green} />
        <View style={styles.card}>
          <TouchableOpacity style={styles.actionBtn} onPress={requestBackup}>
            <Text style={styles.actionBtnText}>📤 EXPORT BACKUP</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={requestRestore}>
            <Text style={styles.actionBtnText}>📥 IMPORT BACKUP</Text>
          </TouchableOpacity>
        </View>

        <SectionHeader title="ABOUT" sub="SYSTEM INFORMATION" color={colors.muted} />
        <View style={styles.card}>
          <Text style={styles.aboutText}>
            ARISE SYSTEM v1.0{'\n'}
            Hunter's Fitness Protocol{'\n\n'}
            Built with: Expo, React Native, SQLite, Drizzle ORM, Zustand{'\n\n'}
            Design inspired by Solo Leveling{'\n'}
            All training is bodyweight only{'\n'}
            Fully offline — no data leaves your device
          </Text>
        </View>

        <View style={styles.resetSection}>
          <SectionHeader title="DANGER ZONE" sub="IRREVERSIBLE ACTIONS" color={colors.red} />
          <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
            <Text style={styles.resetBtnText}>☠️ RESET ALL DATA</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    padding: 16,
    paddingTop: 50,
  },
  logo: {
    fontFamily: typography.fontFamily.orbitronBlack,
    fontSize: 16,
    color: colors.accent,
    letterSpacing: 3,
  },
  sublogo: { color: colors.muted, fontSize: 10, letterSpacing: 2 },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 100 },
  profileCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  profileInfo: { marginBottom: 8 },
  profileLabel: { color: colors.muted, fontSize: 10, letterSpacing: 1 },
  profileValue: {
    color: colors.text,
    fontSize: 14,
    fontFamily: typography.fontFamily.rajdhaniSemiBold,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    gap: 8,
  },
  goalsCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    gap: 8,
  },
  goalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  goalLabel: { color: colors.text, fontSize: 12 },
  goalInput: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 6,
    color: colors.text,
    width: 100,
    textAlign: 'right',
    fontSize: 12,
  },
  saveBtn: {
    backgroundColor: `${colors.green}22`,
    borderWidth: 1,
    borderColor: colors.green,
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnText: {
    color: colors.green,
    fontFamily: typography.fontFamily.rajdhaniSemiBold,
    fontWeight: '600',
    fontSize: 13,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  toggleLabel: { color: colors.text, fontSize: 13 },
  toggleTime: { color: colors.muted, fontSize: 11, marginTop: 2 },
  toggleStatus: { fontSize: 13, fontWeight: '700' },
  actionBtn: {
    backgroundColor: `${colors.accent}22`,
    borderWidth: 1,
    borderColor: colors.accent,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  actionBtnText: {
    color: colors.accent,
    fontFamily: typography.fontFamily.rajdhaniSemiBold,
    fontWeight: '600',
    fontSize: 13,
  },
  aboutText: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 20,
    textAlign: 'center',
  },
  resetSection: { marginTop: 16, marginBottom: 40 },
  resetBtn: {
    backgroundColor: `${colors.red}22`,
    borderWidth: 1,
    borderColor: colors.red,
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
  },
  resetBtnText: {
    color: colors.red,
    fontFamily: typography.fontFamily.rajdhaniSemiBold,
    fontWeight: '600',
    fontSize: 14,
  },
});
