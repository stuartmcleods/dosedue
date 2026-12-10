import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { scheduleLabel, upcomingDueTimes, formatDose } from './schedule';
import { AppData } from './types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/** Cancel and re-create local reminders for the next few doses of every med. */
export async function rescheduleReminders(data: AppData): Promise<void> {
  const active = data.meds.filter((m) => m.reminders && !m.archived);
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!active.length) return;
  const granted = (await Notifications.getPermissionsAsync()).granted;
  if (!granted) return;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('doses', {
      name: 'Dose reminders',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  for (const med of active) {
    for (const at of upcomingDueTimes(med, data.logs, 3)) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `${med.name} is due`,
          body: `${formatDose(med.dose)} ${med.unit} · ${scheduleLabel(med.schedule)}`,
          data: { medId: med.id },
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: 'doses' },
      });
    }
  }
}
