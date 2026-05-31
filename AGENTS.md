# ARISE SYSTEM — React Native App

## Architecture
- Expo SDK 56 + Expo Router (file-based routing)
- Expo SQLite (Provider pattern) with Drizzle ORM schema
- Zustand for state management
- react-native-svg for charts
- expo-notifications for reminders
- expo-file-system + expo-sharing for backup/restore

## Key Patterns
- Database is the source of truth; Zustand hydrates from SQLite on launch
- All mutations write to DB first, then update local state
- Streak is computed from workout history (no manual controls)
- XP and ranks are cosmetic only; they don't gate functionality
- Quick Log FAB is accessible from all screens via the tab layout

## Screens
1. Dashboard — stats, weight log, weekly grid, quote box
2. Workout — Day A/B exercises, schedule, complete/excuse
3. Nutrition — food log, water tracker, custom foods
4. Calendar — month view with activity dots, day detail modal
5. Analytics — stats, streaks, weight chart, weekly bars
6. Settings — goals, notifications, backup/restore, reset

## Build Commands
- `npx expo start` — start dev server
- `npx expo start --android` — start and open on Android
- `npx expo run:android` — build and run on device/emulator
