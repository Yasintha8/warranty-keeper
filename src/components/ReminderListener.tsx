import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { refreshReminders } from '../features/reminders/sync';

export function ReminderListener() {
  const db = useSQLiteContext();
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    refreshReminders(db);
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') refreshReminders(db); });
    return () => sub.remove();
  }, [db]);

  useEffect(() => {
    const productId = response?.notification.request.content.data?.productId;
    if (typeof productId !== 'number') return;
    router.push({ pathname: '/details', params: { id: String(productId) } });
    Notifications.clearLastNotificationResponse();
  }, [response]);

  return null;
}
