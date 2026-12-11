import * as SQLite from 'expo-sqlite';

let opening = null;

export function initDb() {
  if (!opening) opening = open().catch(error=>{ opening=null; throw error; });
  return opening;
}

async function open() {
  const db = await SQLite.openDatabaseAsync('wra9i.db');
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS app_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL DEFAULT 'other',
      title TEXT NOT NULL,
      holder_name TEXT,
      number TEXT,
      expires_on TEXT NOT NULL,
      remind_days_before INTEGER NOT NULL DEFAULT 30,
      notes TEXT,
      created_at TEXT NOT NULL
    );
  `);
  return db;
}

function rowToDoc(r) {
  return {
    id: r.id,
    type: r.type,
    title: r.title,
    holder_name: r.holder_name,
    number: r.number,
    expires_on: r.expires_on,
    remind_days_before: r.remind_days_before,
    notes: r.notes,
    created_at: r.created_at,
  };
}

export async function listDocs() {
  const d = await initDb();
  const rows = await d.getAllAsync('SELECT * FROM documents ORDER BY expires_on ASC, id ASC');
  return rows.map(rowToDoc);
}

export async function saveDoc(doc) {
  const d = await initDb();
  const fields = [
    doc.type || 'other',
    doc.title || '',
    doc.holder_name || null,
    doc.number || null,
    doc.expires_on,
    Number.isFinite(Number(doc.remind_days_before)) ? Number(doc.remind_days_before) : 30,
    doc.notes || null,
  ];
  if (doc.id) {
    await d.runAsync(
      'UPDATE documents SET type=?, title=?, holder_name=?, number=?, expires_on=?, remind_days_before=?, notes=? WHERE id=?',
      [...fields, doc.id]
    );
    return doc.id;
  }
  const res = await d.runAsync(
    'INSERT INTO documents (type, title, holder_name, number, expires_on, remind_days_before, notes, created_at) VALUES (?,?,?,?,?,?,?,?)',
    [...fields, new Date().toISOString()]
  );
  return res.lastInsertRowId;
}

export async function deleteDoc(id) {
  const d = await initDb();
  await d.runAsync('DELETE FROM documents WHERE id=?', [id]);
}

export async function countDocs() {
  const d = await initDb();
  const r = await d.getFirstAsync('SELECT COUNT(*) AS n FROM documents');
  return r ? r.n : 0;
}

export async function exportAll() {
  const docs = await listDocs();
  return {
    app: 'Wra9i',
    format: 1,
    exported_at: new Date().toISOString(),
    documents: docs,
  };
}

// Replace everything with the backup contents. Returns how many were imported.
export async function replaceAll(documents) {
  const d = await initDb();
  await d.withTransactionAsync(async () => {
    await d.runAsync('DELETE FROM documents');
    for (const doc of documents) {
      await d.runAsync(
        'INSERT INTO documents (type, title, holder_name, number, expires_on, remind_days_before, notes, created_at) VALUES (?,?,?,?,?,?,?,?)',
        [
          doc.type || 'other',
          doc.title || '',
          doc.holder_name || null,
          doc.number || null,
          doc.expires_on,
          Number.isFinite(Number(doc.remind_days_before)) ? Number(doc.remind_days_before) : 30,
          doc.notes || null,
          doc.created_at || new Date().toISOString(),
        ]
      );
    }
  });
  return documents.length;
}

export async function getLanguage() {
  const d = await initDb();
  return (await d.getFirstAsync('SELECT value FROM app_settings WHERE key = ?', ['language']))?.value;
}
export async function setLanguage(language) {
  const d = await initDb();
  await d.runAsync('INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)', ['language', language]);
}
