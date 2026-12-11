import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { parseDay, remindOn } from './theme';

import { dateLabel, docTitle, text } from './strings';

const CHANNEL = 'wra9i-reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function ensureChannel(lang) {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: text(lang,'channel'),
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#0f766e',
  });
}

export async function ensurePermission(lang) {
  await ensureChannel(lang);
  const cur = await Notifications.getPermissionsAsync();
  let status = cur.status;
  if (status !== 'granted') {
    const ask = await Notifications.requestPermissionsAsync();
    status = ask.status;
  }
  return status === 'granted';
}

function triggerDate(doc) {
  const day = remindOn(doc);
  if (!day) return null;
  const d = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 9, 0, 0, 0);
  const now = Date.now();
  if (d.getTime() <= now) {
    // reminder day already passed today: only fire if the expiry is still ahead
    const exp = parseDay(doc.expires_on);
    if (!exp || exp.getTime() < now) return null;
    return new Date(now + 60000);
  }
  return d;
}

// Cancel everything and rebuild the schedule from the current documents.
let scheduleQueue = Promise.resolve();
export function rescheduleAll(docs,lang) {
  scheduleQueue = scheduleQueue.then(() => updateSchedule(docs,lang));
  return scheduleQueue;
}
async function updateSchedule(docs,lang) {
  try {
    if (!docs.length) { await Notifications.cancelAllScheduledNotificationsAsync(); return {scheduled:0,permission:true}; }
    const granted = await ensurePermission(lang);
    if (!granted) return { scheduled: 0, permission: false };
    await Notifications.cancelAllScheduledNotificationsAsync();
    let n = 0;
    for (const doc of docs) {
      const when = triggerDate(doc);
      if (!when) continue;
      await Notifications.scheduleNotificationAsync({
        content: {
          title: text(lang,'notificationTitle',{title:docTitle(lang,doc)}),
          body: text(lang,'notificationBody',{date:dateLabel(lang,doc.expires_on)}),
          sound: true,
          data: { docId: doc.id },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: when,
          channelId: CHANNEL,
        },
      });
      n += 1;
    }
    return { scheduled: n, permission: true };
  } catch (e) {
    return { scheduled: 0, permission: false, error: String(e && e.message ? e.message : e) };
  }
}

export async function scheduledCount() {
  try {
    const list = await Notifications.getAllScheduledNotificationsAsync();
    return list.length;
  } catch (e) {
    return 0;
  }
}

export async function sendTest(lang) {
  const granted = await ensurePermission(lang);
  if (!granted) return false;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: text(lang,'testTitle'),
      body: text(lang,'testBody'),
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 10,
      channelId: CHANNEL,
    },
  });
  return true;
}
