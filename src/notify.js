import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { dateLabel, docTitle, text } from './strings';
import { daysLeft } from './theme';
import { catchUpTime, reminderTimes } from './reminders';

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

// The permission prompt is only raised when the caller says it is a good moment (a save,
// i.e. a user action). On launch we read the current status and never prompt.
export async function ensurePermission(lang, ask = false) {
  await ensureChannel(lang);
  let status = (await Notifications.getPermissionsAsync()).status;
  if (status !== 'granted' && ask) status = (await Notifications.requestPermissionsAsync()).status;
  return status === 'granted';
}

// Cancel everything and rebuild the schedule from the current documents.
let scheduleQueue = Promise.resolve();
export function rescheduleAll(docs, lang, options = {}) {
  scheduleQueue = scheduleQueue.then(() => updateSchedule(docs, lang, options)).catch(() => {});
  return scheduleQueue;
}

// lead is days before expiry: 0 means the reminder for the day it expires.
function bodyFor(lang, doc, lead) {
  const date = dateLabel(lang, doc.expires_on);
  if (lead <= 0) return text(lang,'notificationLeadZero',{date});
  return text(lang, lead === 1 ? 'notificationLeadOne' : 'notificationLead', { n: lead, date });
}

async function updateSchedule(docs, lang, { ask = false, catchUp = false } = {}) {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (e) {
    return { scheduled: 0, permission: false, error: String(e && e.message ? e.message : e) };
  }
  if (!docs.length) return { scheduled: 0, permission: true, error: null };
  let granted = false;
  try {
    granted = await ensurePermission(lang, ask);
  } catch (e) {
    return { scheduled: 0, permission: false, error: String(e && e.message ? e.message : e) };
  }
  if (!granted) return { scheduled: 0, permission: false, error: null };
  let scheduled = 0;
  let error = null;
  const send = async (doc, lead, at, lastChance) => {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: text(lang,'notificationTitle',{title:docTitle(lang,doc)}),
          body: bodyFor(lang, doc, lead),
          sound: true,
          data: { docId: doc.id, lead, lastChance: !!lastChance },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: at,
          channelId: CHANNEL,
        },
      });
      scheduled += 1;
    } catch (e) {
      if (!error) error = String(e && e.message ? e.message : e);
    }
  };
  for (const doc of docs) {
    for (const { lead, at } of reminderTimes(doc)) await send(doc, lead, at, false);
    // A document that expires today but whose 09:00 reminder has already gone by would otherwise
    // schedule nothing at all, so the save itself earns one last-chance reminder.
    if (catchUp) {
      const at = catchUpTime(doc);
      if (at) await send(doc, daysLeft(doc.expires_on), at, true);
    }
  }
  return { scheduled, permission: true, error };
}
