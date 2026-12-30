import type { Db } from './types';

export const getSetting = async (db: Db, key: string) =>
  (await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key=?', [key]))?.value;
export const setSetting = (db: Db, key: string, value: string) =>
  db.runAsync('INSERT INTO settings (key, value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', [key, value]);
export const clearTables = (db: Db) =>
  db.withTransactionAsync(async () => { await db.execAsync('DELETE FROM photos; DELETE FROM products; DELETE FROM settings;'); });
export const allPhotoNames = async (db: Db) =>
  (await db.getAllAsync<{ file_name: string }>('SELECT file_name FROM photos')).map((r) => r.file_name);
