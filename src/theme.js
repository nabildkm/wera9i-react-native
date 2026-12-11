export const PALETTES = {
  light: {
    dark: false,
    ok: '#158557', soon: '#a5640a', expired: '#b42318',
    bg: '#f6f4ee', ink: '#14201c', mute: '#55645e',
    brand: '#0b5d4f', primary: '#0b5d4f', onPrimary: '#ffffff',
    soft: '#e3efea', card: '#ffffff', line: 'rgba(35,53,43,0.12)',
    hero: '#0b5d4f', heroText: '#ffffff', heroMuted: '#bcd8cd',
    dateOnHero: '#e8f5ef', date: '#45524c', dateField: '#243029',
    badge: '#ef8b1f', badgeText: '#ffffff',
    tabBar: '#ffffff', tabIdle: '#55645e', tabActive: '#e3efea',
    shadow: '#23352b',
  },
  dark: {
    dark: true,
    ok: '#4ecfa0', soon: '#f0b45c', expired: '#ff8f85',
    bg: '#0e1411', ink: '#f0f4f0', mute: '#9daba3',
    brand: '#63d6a8', primary: '#146b55', onPrimary: '#ffffff',
    soft: '#1c2722', card: '#17201b', line: 'rgba(255,255,255,0.14)',
    hero: '#12463a', heroText: '#ffffff', heroMuted: '#a9c9bb',
    dateOnHero: '#dcefe5', date: '#b0beb6', dateField: '#dbe8e0',
    badge: '#e2892f', badgeText: '#ffffff',
    tabBar: '#131b17', tabIdle: '#93a29a', tabActive: '#22322b',
    shadow: '#000000',
  },
};

export const COLORS = PALETTES.light;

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
