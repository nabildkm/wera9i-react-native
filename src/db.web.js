// Browser-only visual QA adapter. Android always uses db.js and SQLite.
const key = 'wra9i-preview-only';
export async function listDocs() { return JSON.parse(localStorage.getItem(key) || '[]'); }
export async function saveDoc(doc) {
  const rows = await listDocs();
  const id = doc.id ?? Date.now();
  localStorage.setItem(key, JSON.stringify([...rows.filter(d => d.id !== id), { ...doc, id, created_at: rows.find(d=>d.id===id)?.created_at || new Date().toISOString() }].sort((a,b) => a.expires_on.localeCompare(b.expires_on))));
  return id;
}
export async function deleteDoc(id) { localStorage.setItem(key, JSON.stringify((await listDocs()).filter(d => d.id !== id))); }
export async function countDocs() { return (await listDocs()).length; }
export async function exportAll() { throw new Error('Disponible dans l’application Android.'); }
export async function replaceAll() { throw new Error('Disponible dans l’application Android.'); }
export async function getLanguage() { return localStorage.getItem('wra9i-preview-language'); }
export async function setLanguage(lang) { localStorage.setItem('wra9i-preview-language',lang); }
