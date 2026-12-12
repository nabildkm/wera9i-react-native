import { parseDay } from './theme';

// Reminder maths, kept free of React Native so it can be checked on its own.
// Reminders are fixed at three points before expiry, plus the lead chosen in the form.
export const REMIND_DAYS = [30, 7, 1];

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
