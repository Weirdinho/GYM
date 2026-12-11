import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { api } from './api';
export async function enablePushNotifications(): Promise<string> {
  if (!Device.isDevice) throw new Error('Push notifications require a physical iPhone or Android device.');
  if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync('default', { name: 'REPWISE reminders', importance: Notifications.AndroidImportance.DEFAULT, vibrationPattern: [0, 250, 250, 250], lightColor: '#B8F36B' });
  const current = await Notifications.getPermissionsAsync(); const permission = current.granted ? current : await Notifications.requestPermissionsAsync();
  if (!permission.granted) throw new Error('Notification permission was not granted. Enable it in your device settings.');
  const projectId = Constants.easConfig?.projectId || Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId) throw new Error('Push setup needs an EAS project ID. Run eas init and set EAS_PROJECT_ID in the build environment.');
  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  await api('/api/mobile/push-token', { method: 'POST', body: JSON.stringify({ token, platform: Platform.OS }) }); return token;
}
export async function disablePushNotifications(token?: string) { if (token) await api('/api/mobile/push-token', { method: 'DELETE', body: JSON.stringify({ token }) }); }
export async function scheduleDailyWorkoutReminder(hour: number, minute: number) {
  await Notifications.cancelScheduledNotificationAsync('repwise-daily-workout-reminder').catch(() => undefined);
  return Notifications.scheduleNotificationAsync({ identifier: 'repwise-daily-workout-reminder', content: { title: 'Your REPWISE session is waiting', body: 'A little consistency goes a long way. Ready to train?', sound: true }, trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute } });
}
export async function cancelDailyWorkoutReminder() { await Notifications.cancelScheduledNotificationAsync('repwise-daily-workout-reminder').catch(() => undefined); }