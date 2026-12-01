import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * Local reminders (no server). Everything is rescheduled whenever the app opens or a portion is sealed,
 * so a reminder only fires if you have not come back by then:
 *  - evening (20:00): today's portion is not read yet; skipped today once you have read
 *  - garden (10:00, 3 and 7 days out): you have been away for days and your garden is waiting
 */
const KEY = 'wird.reminders'; // 'on' | 'off'
const CHANNEL = 'reminders';
const EVENING_HOUR = 20;
const GARDEN_HOUR = 10;

export type ReminderTexts = {
  eveningTitle: string;
  eveningBody: string;
  gardenTitle: string;
  gardenBody: string;
  channel: string;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type T = (key: any, vars?: Record<string, string | number>) => string;
/** The notification texts in the current app language. */
export const reminderTexts = (t: T, streak: number): ReminderTexts => ({
  channel: t('notify.channel'),
  eveningTitle: t('notify.eveningTitle'),
  eveningBody: streak > 0 ? t('notify.eveningBody', { streak }) : t('notify.eveningBodyNew'),
  gardenTitle: t('notify.gardenTitle'),
  gardenBody: t('notify.gardenBody'),
});

export const remindersOn = async () => (await AsyncStorage.getItem(KEY).catch(() => null)) === 'on';

/** Asks for permission (the system dialog) and turns reminders on if granted. */
export async function enableReminders(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const current = await Notifications.getPermissionsAsync();
  const granted = current.granted || (await Notifications.requestPermissionsAsync()).granted;
  await AsyncStorage.setItem(KEY, granted ? 'on' : 'off').catch(() => {});
  return granted;
}

export async function disableReminders() {
  await AsyncStorage.setItem(KEY, 'off').catch(() => {});
  if (Platform.OS !== 'web') await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
}

const at = (daysAhead: number, hour: number) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  d.setHours(hour, 0, 0, 0);
  return d;
};

export async function scheduleReminders(readToday: boolean, texts: ReminderTexts) {
  if (Platform.OS === 'web' || !(await remindersOn())) return;
  if (!(await Notifications.getPermissionsAsync()).granted) return;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, { name: texts.channel, importance: Notifications.AndroidImportance.DEFAULT });
  }
  await Notifications.cancelAllScheduledNotificationsAsync();
  const now = Date.now();
  const plan: { date: Date; title: string; body: string }[] = [];
  for (let d = readToday ? 1 : 0; d < 7; d++) plan.push({ date: at(d, EVENING_HOUR), title: texts.eveningTitle, body: texts.eveningBody });
  for (const d of [3, 7]) plan.push({ date: at(d, GARDEN_HOUR), title: texts.gardenTitle, body: texts.gardenBody });
  for (const p of plan) {
    if (p.date.getTime() <= now) continue;
    await Notifications.scheduleNotificationAsync({
      content: { title: p.title, body: p.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: p.date, channelId: CHANNEL },
    });
  }
}
