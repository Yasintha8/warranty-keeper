/** Runs the real SQL against Node's built-in SQLite. */
import { migrate } from '../src/db/migrations';
import { deleteProduct, listProducts } from '../src/db/products';
import type { Db } from '../src/db/types';
import { saveProduct } from '../src/features/products/service';

jest.mock('../src/lib/photoFiles', () => ({ removeFiles: jest.fn(), removeCached: jest.fn(), clearCache: jest.fn() }));

const { DatabaseSync } = require('node:sqlite');

function memoryDb(): Db {
  const s = new DatabaseSync(':memory:');
  return {
    execAsync: async (sql: string) => s.exec(sql),
    runAsync: async (sql: string, p: any[] = []) => {
      const r = s.prepare(sql).run(...p);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    getAllAsync: async (sql: string, p: any[] = []) => s.prepare(sql).all(...p),
    getFirstAsync: async (sql: string, p: any[] = []) => s.prepare(sql).get(...p) ?? null,
    withTransactionAsync: async (task: () => Promise<void>) => {
      s.exec('BEGIN');
      try { await task(); s.exec('COMMIT'); } catch (e) { s.exec('ROLLBACK'); throw e; }
    },
  } as unknown as Db;
}

test('migrate twice, save, edit, delete with photos', async () => {
  const db = memoryDb();
  await migrate(db);
  await migrate(db);
  const today = new Date(2027, 1, 1);
  const form = { name: 'Fan', brand: '', shop: '', price: '10', purchaseDate: '2027-01-31', warrantyMonths: '1', notes: '' };
  const id = await saveProduct(db, form, today);
  await saveProduct(db, { ...form, warrantyMonths: '2' }, today, id);
  expect(await listProducts(db)).toMatchObject([{ price_cents: 1000, expiry_date: '2027-03-31' }]);
  await db.runAsync('INSERT INTO photos (product_id, file_name, created_at) VALUES (?,?,?)', [id, 'a.jpg', 'now']);
  await deleteProduct(db, id);
  expect(await db.getAllAsync('SELECT * FROM photos')).toEqual([]);
});
