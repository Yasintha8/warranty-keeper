import type { Db } from './types';

export const listPhotoNames = async (db: Db, productId: number) =>
  (await db.getAllAsync<{ file_name: string }>('SELECT file_name FROM photos WHERE product_id=? ORDER BY id', [productId]))
    .map((r) => r.file_name);
export const insertPhoto = (db: Db, productId: number, name: string, now: string) =>
  db.runAsync('INSERT INTO photos (product_id, file_name, created_at) VALUES (?,?,?)', [productId, name, now]);
export const deletePhoto = (db: Db, productId: number, name: string) =>
  db.runAsync('DELETE FROM photos WHERE product_id=? AND file_name=?', [productId, name]);
