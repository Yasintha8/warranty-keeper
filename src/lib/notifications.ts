import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL = 'reminders';
export type Message = { title: string; body: string; productId: number };

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

// The linter cannot see this enum export; the type check does.
async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  // eslint-disable-next-line import/namespace
  await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Warranty reminders', importance: Notifications.AndroidImportance.DEFAULT });
}

export const hasPermission = async () => (await Notifications.getPermissionsAsync()).granted;

export async function requestPermission() {
  await ensureChannel(); // Android shows the prompt only after a channel exists
  const current = await Notifications.getPermissionsAsync();
  if (current.granted || !current.canAskAgain) return current.granted;
  return (await Notifications.requestPermissionsAsync()).granted;
}

export const cancelAll = () => Notifications.cancelAllScheduledNotificationsAsync();

export async function schedule({ title, body, productId }: Message, when: Date | number) {
  await ensureChannel();
  await Notifications.scheduleNotificationAsync({
    content: { title, body, data: { productId } },
    trigger: typeof when === 'number'
      ? { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: when, channelId: CHANNEL }
      : { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: CHANNEL },
  });
}
