import type { Db, ProductData, ProductRow } from './types';

const values = (p: ProductData) =>
  [p.name, p.brand, p.shop, p.price_cents, p.purchase_date, p.warranty_months, p.expiry_date, p.notes];

export async function insertProduct(db: Db, p: ProductData, now: string) {
  const r = await db.runAsync(
    `INSERT INTO products (name, brand, shop, price_cents, purchase_date, warranty_months, expiry_date, notes, created_at, updated_at)
     VALUES (?,?,?,?,?,?,?,?,?,?)`, [...values(p), now, now]);
  return r.lastInsertRowId;
}
export const updateProduct = (db: Db, id: number, p: ProductData, now: string) =>
  db.runAsync(
    `UPDATE products SET name=?, brand=?, shop=?, price_cents=?, purchase_date=?, warranty_months=?, expiry_date=?, notes=?, updated_at=? WHERE id=?`,
    [...values(p), now, id]);
export const deleteProduct = (db: Db, id: number) => db.runAsync('DELETE FROM products WHERE id=?', [id]);
export const listProducts = (db: Db) => db.getAllAsync<ProductRow>('SELECT * FROM products ORDER BY expiry_date');
export const getProduct = (db: Db, id: number) => db.getFirstAsync<ProductRow>('SELECT * FROM products WHERE id=?', [id]);
