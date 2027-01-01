import { insertProduct, listProducts } from '../../db/products';
import type { Db, ProductData } from '../../db/types';
import { expiryDate } from '../../lib/dates';
import { formatCents } from '../../lib/money';
import { validate } from '../products/rules';

const VERSION = 1;
const key = (p: Omit<ProductData, 'expiry_date'>) => JSON.stringify(
  [p.name.toLowerCase(), p.brand.toLowerCase(), p.purchase_date, p.shop, p.price_cents, p.warranty_months, p.notes]);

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

/** Products in the file that are not saved yet. Identical products are counted, not merged. */
export async function prepareImport(db: Db, text: string, today: Date) {
  const saved = new Map<string, number>();
  for (const p of await listProducts(db)) saved.set(key(p), (saved.get(key(p)) ?? 0) + 1);
  return parse(text, today).filter((p) => {
    const left = saved.get(key(p)) ?? 0;
    if (left) saved.set(key(p), left - 1);
    return !left;
  });
}

export async function importProducts(db: Db, products: ProductData[], now: Date) {
  await db.withTransactionAsync(async () => {
    for (const p of products) await insertProduct(db, p, now.toISOString());
  });
}
