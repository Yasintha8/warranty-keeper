import { allPhotoNames, clearTables, getSetting, setSetting } from '../../db/settings';
import type { Db } from '../../db/types';
import { pickText, shareJson } from '../../lib/backupFiles';
import { clearCache, removeFiles } from '../../lib/photoFiles';
import { askAndRefresh, notificationsAllowed, refreshReminders } from '../reminders/sync';
import { exportJson, importProducts, prepareImport } from './backup';

export const remindersOn = async (db: Db) => (await getSetting(db, 'reminders')) !== 'off';
/** True when reminders are switched on but the phone will not show them. */
export const remindersBlocked = async (db: Db) => (await remindersOn(db)) && !(await notificationsAllowed());

export async function setRemindersOn(db: Db, on: boolean) {
  await setSetting(db, 'reminders', on ? 'on' : 'off');
  await (on ? askAndRefresh(db) : refreshReminders(db));
}

export const exportData = async (db: Db) => shareJson(await exportJson(db));

export async function pickImport(db: Db) {
  const text = await pickText();
  return text === null ? null : prepareImport(db, text, new Date());
}

export async function runImport(db: Db, products: Parameters<typeof importProducts>[1]) {
  await importProducts(db, products, new Date());
  await refreshReminders(db);
}

export async function deleteAll(db: Db) {
  const names = await allPhotoNames(db);
  await clearTables(db);
  removeFiles(names);
  clearCache();
  await refreshReminders(db);
}
