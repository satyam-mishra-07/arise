import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useFonts } from 'expo-font';
import { colors } from '../src/theme/colors';
import { useStore } from '../src/store/useStore';
import { runMigrations } from '../src/database/migrations';
import { seedDatabase } from '../src/database/seed';
import { OnboardingScreen } from '../src/components/OnboardingScreen';

function DatabaseInitializer({ children }: { children: React.ReactNode }) {
  const db = useSQLiteContext();
  const setDb = useStore(s => s.setDb);
  const hydrate = useStore(s => s.hydrate);
  const loaded = useStore(s => s.loaded);
  const profile = useStore(s => s.profile);
  const [onboardingDone, setOnboardingDone] = useState(false);

  useEffect(() => {
    async function init() {
      await runMigrations(db);
      await seedDatabase(db);
      setDb(db);
      await hydrate();
    }
    init();
  }, [db]);

  if (!loaded) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingIcon}>⚡</Text>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.loadingText}>INITIALIZING SYSTEM...</Text>
      </View>
    );
  }

  if (profile && !profile.onboarded && !onboardingDone) {
    return <OnboardingScreen onComplete={() => setOnboardingDone(true)} />;
  }

  return <>{children}</>;
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Orbitron: require('../assets/fonts/Orbitron.ttf'),
    Rajdhani: require('../assets/fonts/Rajdhani-Regular.ttf'),
    RajdhaniSemiBold: require('../assets/fonts/Rajdhani-SemiBold.ttf'),
    RajdhaniBold: require('../assets/fonts/Rajdhani-Bold.ttf'),
    NotoSans: require('../assets/fonts/NotoSans.ttf'),
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingIcon}>⚡</Text>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.loadingText}>LOADING FONTS...</Text>
      </View>
    );
  }

  return (
    <SQLiteProvider databaseName="arise.db" useSuspense={false}>
      <DatabaseInitializer>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
        </Stack>
      </DatabaseInitializer>
    </SQLiteProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  loadingIcon: { fontSize: 48 },
  loadingText: {
    color: colors.accent,
    fontSize: 14,
    letterSpacing: 3,
  },
});
