import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestPermissions(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;
  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') {
    return false;
  }
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Arise Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
    });
  }
  return true;
}

export async function scheduleWorkoutReminder(enabled: boolean, time: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync('workout-reminder');
  if (!enabled) return;

  const [h, m] = time.split(':').map(Number);
  const trigger: Notifications.NotificationTriggerInput = {
    type: Notifications.SchedulableTriggerInputTypes.DAILY,
    hour: h,
    minute: m,
  };

  await Notifications.scheduleNotificationAsync({
    identifier: 'workout-reminder',
    content: {
      title: '⚔️ Daily Quest',
      body: 'Time for your bodyweight workout, Hunter. Rise!',
      sound: true,
    },
    trigger,
  });
}

export async function scheduleWeighInReminder(enabled: boolean, time: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync('weighin-reminder');
  if (!enabled) return;

  const [h, m] = time.split(':').map(Number);
  const trigger: Notifications.NotificationTriggerInput = {
    type: Notifications.SchedulableTriggerInputTypes.DAILY,
    hour: h,
    minute: m,
  };

  await Notifications.scheduleNotificationAsync({
    identifier: 'weighin-reminder',
    content: {
      title: '⚖️ Weigh-In',
      body: 'Log your daily weight to track your transformation.',
      sound: true,
    },
    trigger,
  });
}

export async function cancelAllReminders(): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync('workout-reminder');
  await Notifications.cancelScheduledNotificationAsync('weighin-reminder');
}
