import { parseDay } from './theme';

// Reminder maths, kept free of React Native so it can be checked on its own.
// Reminders are fixed at four points: 30, 7 and 1 day before expiry, and on the expiry day itself,
// plus the lead chosen in the form.
export const REMIND_DAYS = [30, 7, 1, 0];

// A document that expires today earns one last-chance reminder this long after it is saved, on top
// of the 09:00 reminder for the expiry day itself: the user has just been told this document is
// running out, and one nudge in the minute after the save is the moment they can still act on it.
// One minute: the user has left the form by then, so it does not read as a reaction to the tap, and
// it still lands in the same sitting rather than hours later.
export const CATCH_UP_DELAY_MS = 60 * 1000;

export function leadsFor(doc) {
  const chosen = Number(doc && doc.remind_days_before);
  const leads = REMIND_DAYS.slice();
  if (Number.isFinite(chosen) && chosen > 0 && !leads.includes(chosen)) leads.push(chosen);
  return leads.sort((a, b) => b - a);
}

// One entry per reminder that is still ahead, at 09:00 local time on (expiry - lead) days.
export function reminderTimes(doc, now = Date.now()) {
  const exp = parseDay(doc && doc.expires_on);
  if (!exp) return [];
  const out = [];
  for (const lead of leadsFor(doc)) {
    const day = new Date(exp.getFullYear(), exp.getMonth(), exp.getDate() - lead);
    const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 9, 0, 0, 0);
    if (at.getTime() > now) out.push({ lead, at });
  }
  return out;
}

// The last-chance reminder: for a document whose expiry date is today, and only that day. Anything
// already expired schedules nothing, and anything expiring later is covered by the ladder.
export function catchUpTime(doc, now = Date.now()) {
  const exp = parseDay(doc && doc.expires_on);
  if (!exp) return null;
  const d = new Date(now);
  const todayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  if (exp.getTime() !== todayStart.getTime()) return null;
  return new Date(now + CATCH_UP_DELAY_MS);
}
