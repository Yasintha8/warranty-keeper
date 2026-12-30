import { insertProduct, listProducts } from '../../db/products';
import type { Db, ProductData } from '../../db/types';
import { expiryDate } from '../../lib/dates';
import { formatCents } from '../../lib/money';
import { validate } from '../products/rules';

const VERSION = 1;
const key = (p: { name: string; brand: string; purchase_date: string }) =>
  JSON.stringify([p.name.toLowerCase(), p.brand.toLowerCase(), p.purchase_date]);

export async function exportJson(db: Db) {
  const products = (await listProducts(db)).map(({ name, brand, shop, price_cents, purchase_date, warranty_months, notes }) =>
    ({ name, brand, shop, price_cents, purchase_date, warranty_months, notes }));
  return JSON.stringify({ app: 'warranty-keeper', version: VERSION, products }, null, 2);
}

/** Checks the whole file. Throws a message that can be shown to the user. */
function parse(text: string, today: Date): ProductData[] {
  let data: any;
  try { data = JSON.parse(text); } catch { throw new Error('This is not a JSON file.'); }
  if (data?.app !== 'warranty-keeper' || !Array.isArray(data.products)) throw new Error('This is not a Warranty Keeper export.');
  if (data.version !== VERSION) throw new Error('This export version is not supported.');
  return data.products.map((p: any, i: number) => {
    const price = p?.price_cents;
    const ok = [p?.name, p?.brand, p?.shop, p?.notes, p?.purchase_date].every((v) => typeof v === 'string')
      && typeof p.warranty_months === 'number'
      && (price === null || (Number.isSafeInteger(price) && price >= 0))
      && Object.keys(validate({
        name: p.name, brand: p.brand, shop: p.shop, notes: p.notes, price: price === null ? '' : formatCents(price),
        purchaseDate: p.purchase_date, warrantyMonths: String(p.warranty_months),
      }, today)).length === 0;
    if (!ok) throw new Error(`Product ${i + 1} in the file is not valid. Nothing was imported.`);
    return {
      name: p.name.trim(), brand: p.brand.trim(), shop: p.shop.trim(), notes: p.notes.trim(), price_cents: price,
      purchase_date: p.purchase_date, warranty_months: p.warranty_months,
      expiry_date: expiryDate(p.purchase_date, p.warranty_months),
    };
  });
}

/** Products in the file that are not saved yet. */
export async function prepareImport(db: Db, text: string, today: Date) {
  const seen = new Set((await listProducts(db)).map(key));
  return parse(text, today).filter((p) => !seen.has(key(p)) && !!seen.add(key(p)));
}

export async function importProducts(db: Db, products: ProductData[], now: Date) {
  await db.withTransactionAsync(async () => {
    for (const p of products) await insertProduct(db, p, now.toISOString());
  });
}
