export const COLORS = { ok: '#158557', soon: '#a5640a', expired: '#b42318', bg: '#f6f4ee', ink: '#14201c', mute: '#55645e', brand: '#0b5d4f', soft: '#e3efea' };

export const TYPES = [
  ['cin', 'CIN'], ['passport', 'Passeport'], ['vignette', 'Vignette'], ['visite_technique', 'Visite technique'],
  ['insurance', 'Assurance'], ['permis', 'Permis'], ['carte_grise', 'Carte grise'], ['other', 'Autre'],
];

export const typeLabel = (t) => (TYPES.find((x) => x[0] === t) || [0, t])[1];

// "YYYY-MM-DD" -> local midnight Date
export function parseDay(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) || toISO(d) !== s ? null : d;
}

export function today() {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
}

const DAY = 86400000;

export function daysLeft(expires_on) {
  const d = parseDay(expires_on);
  if (!d) return 0;
  return Math.round((d.getTime() - today().getTime()) / DAY);
}

export function statusOf(doc) {
  const left = daysLeft(doc.expires_on);
  if (left < 0) return 'expired';
  if (left <= (doc.remind_days_before ?? 30)) return 'soon';
  return 'ok';
}

export function statusText(doc) {
  const left = daysLeft(doc.expires_on);
  if (left < 0) return `Expiré depuis ${-left} j`;
  if (left === 0) return "Expire aujourd'hui";
  return `Expire dans ${left} j`;
}

// day the reminder fires: expiry minus lead, never in the past
export function remindOn(doc) {
  const d = parseDay(doc.expires_on);
  if (!d) return null;
  const r = new Date(d);
  r.setDate(r.getDate() - (doc.remind_days_before ?? 30));
  return r;
}

export function remindOnLabel(doc) {
  const r = remindOn(doc);
  if (!r) return '';
  return toISO(r);
}

export function toISO(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function frDate(iso) {
  const d = parseDay(iso);
  if (!d) return String(iso || '');
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}
