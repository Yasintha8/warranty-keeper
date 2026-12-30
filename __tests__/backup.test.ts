import { listProducts } from '../src/db/products';
import { exportJson, importProducts, prepareImport } from '../src/features/settings/backup';
import { deleteAll } from '../src/features/settings/service';

const { DatabaseSync } = require('node:sqlite');
jest.mock('../src/lib/backupFiles', () => ({}));
jest.mock('../src/lib/photoFiles', () => ({ removeFiles: jest.fn() }));
jest.mock('../src/features/reminders/sync', () => ({ refreshReminders: jest.fn() }));

const today = new Date(2027, 0, 10);
const item = { name: 'TV', brand: 'LG', shop: '', price_cents: 1050, purchase_date: '2027-01-01', warranty_months: 12, notes: '' };
const file = (products: object[], version = 1) => JSON.stringify({ app: 'warranty-keeper', version, products });

async function memoryDb() {
  const s = new DatabaseSync(':memory:');
  const db: any = {
    execAsync: async (sql: string) => s.exec(sql),
    runAsync: async (sql: string, p: any[] = []) => ({ lastInsertRowId: Number(s.prepare(sql).run(...p).lastInsertRowid) }),
    getAllAsync: async (sql: string, p: any[] = []) => s.prepare(sql).all(...p),
    getFirstAsync: async (sql: string, p: any[] = []) => s.prepare(sql).get(...p) ?? null,
    withTransactionAsync: async (task: () => Promise<void>) => {
      s.exec('BEGIN');
      try { await task(); s.exec('COMMIT'); } catch (e) { s.exec('ROLLBACK'); throw e; }
    },
  };
  await require('../src/db/migrations').migrate(db);
  return db;
}

test('import, export, delete all, import again', async () => {
  const db = await memoryDb();
  await importProducts(db, await prepareImport(db, file([item, item]), today), today);
  expect(await listProducts(db)).toHaveLength(1);
  const exported = await exportJson(db);
  expect(await prepareImport(db, exported, today)).toEqual([]);
  await deleteAll(db);
  await importProducts(db, await prepareImport(db, exported, today), today);
  expect(await listProducts(db)).toMatchObject([{ name: 'TV', price_cents: 1050, expiry_date: '2028-01-01' }]);
});

test.each(['{', '{}', file([item], 2), file([item, { ...item, warranty_months: 0 }])])('rejects %s', async (text) => {
  await expect(prepareImport(await memoryDb(), text, today)).rejects.toThrow();
});

test('a failure part way saves nothing', async () => {
  const db = await memoryDb();
  const good = (await prepareImport(db, file([item]), today))[0];
  await expect(importProducts(db, [good, { ...good, warranty_months: 999 }], today)).rejects.toThrow();
  expect(await listProducts(db)).toEqual([]);
});
