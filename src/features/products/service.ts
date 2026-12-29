import { deleteProduct, getProduct, insertProduct, listProducts, updateProduct } from '../../db/products';
import type { Db } from '../../db/types';
import { expiryDate } from '../../lib/dates';
import { ValidationError } from '../../lib/errors';
import { toCents } from '../../lib/money';
import { listPhotoNames } from '../../db/photos';
import { removeFiles } from '../../lib/photoFiles';
import { loadPhotos, Photo, writeWithPhotos } from './photos';
import { ProductForm, validate } from './rules';

export async function saveProduct(db: Db, form: ProductForm, today: Date, id?: number, photos: Photo[] = []) {
  const errors = validate(form, today);
  if (Object.keys(errors).length) throw new ValidationError(errors);
  const months = Number(form.warrantyMonths);
  const data = {
    name: form.name.trim(), brand: form.brand.trim(), shop: form.shop.trim(), notes: form.notes.trim(),
    price_cents: form.price.trim() ? toCents(form.price) : null,
    purchase_date: form.purchaseDate, warranty_months: months,
    expiry_date: expiryDate(form.purchaseDate, months),
  };
  const now = today.toISOString();
  return writeWithPhotos(db, photos, now, async () => {
    if (id === undefined) return insertProduct(db, data, now);
    await updateProduct(db, id, data, now);
    return id;
  });
}

export { migrate as initDatabase } from '../../db/migrations';
export const loadProducts = listProducts;

export async function loadForm(db: Db, id: number): Promise<ProductForm | null> {
  const p = await getProduct(db, id);
  if (!p) return null;
  return {
    name: p.name, brand: p.brand, shop: p.shop, notes: p.notes,
    price: p.price_cents === null ? '' : (p.price_cents / 100).toFixed(2),
    purchaseDate: p.purchase_date, warrantyMonths: String(p.warranty_months),
  };
}

export const loadDetails = getProduct;
export async function removeProduct(db: Db, id: number) {
  const names = await listPhotoNames(db, id);
  await deleteProduct(db, id);
  removeFiles(names);
}
export { loadPhotos };
