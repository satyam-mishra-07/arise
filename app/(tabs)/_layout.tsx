import { Tabs } from 'expo-router';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useState } from 'react';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { QuickLogModal } from '../../src/components/QuickLogModal';

const tabs = [
  { name: 'dashboard', title: 'Dashboard', icon: '⚔️' },
  { name: 'workout', title: 'Workout', icon: '💪' },
  { name: 'nutrition', title: 'Nutrition', icon: '🍱' },
  { name: 'calendar', title: 'Calendar', icon: '📅' },
  { name: 'analytics', title: 'Analytics', icon: '📊' },
  { name: 'settings', title: 'Settings', icon: '⚙️' },
];

export default function TabLayout() {
  const [quickLogVisible, setQuickLogVisible] = useState(false);

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            borderTopWidth: 1,
            height: 60,
            paddingBottom: 6,
            paddingTop: 6,
          },
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.muted,
          tabBarLabelStyle: {
            fontFamily: typography.fontFamily.rajdhaniSemiBold,
            fontSize: 10,
            letterSpacing: 0.5,
          },
        }}
      >
        {tabs.map(tab => (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={{
              title: tab.title,
              tabBarIcon: ({ focused }) => (
                <Text style={{ fontSize: 18, opacity: focused ? 1 : 0.5 }}>
                  {tab.icon}
                </Text>
              ),
            }}
          />
        ))}
      </Tabs>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setQuickLogVisible(true)}
        activeOpacity={0.8}
      >
        <Text style={styles.fabIcon}>⚡</Text>
      </TouchableOpacity>

      <QuickLogModal
        visible={quickLogVisible}
        onClose={() => setQuickLogVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: 68,
    right: 16,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 1000,
  },
  fabIcon: { fontSize: 22 },
});
