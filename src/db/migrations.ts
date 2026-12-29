import type { Db } from './types';

// Never edit an old entry. Append a new one.
export const migrations = [
  `CREATE TABLE products (
     id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, brand TEXT, shop TEXT,
     price_cents INTEGER, purchase_date TEXT NOT NULL,
     warranty_months INTEGER NOT NULL CHECK (warranty_months BETWEEN 1 AND 120),
     expiry_date TEXT NOT NULL, notes TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
   CREATE TABLE photos (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
     file_name TEXT NOT NULL, created_at TEXT NOT NULL);
   CREATE INDEX products_expiry ON products(expiry_date);
   CREATE INDEX photos_product ON photos(product_id);
   CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);`,
];

export async function migrate(db: Db) {
  await db.execAsync('PRAGMA foreign_keys = ON');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  for (let v = row?.user_version ?? 0; v < migrations.length; v++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(migrations[v]);
      await db.execAsync(`PRAGMA user_version = ${v + 1}`);
    });
  }
}
