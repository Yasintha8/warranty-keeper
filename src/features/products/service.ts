import { insertProduct, updateProduct } from '../../db/products';
import type { Db } from '../../db/types';
import { expiryDate } from '../../lib/dates';
import { ValidationError } from '../../lib/errors';
import { toCents } from '../../lib/money';
import { ProductForm, validate } from './rules';

export async function saveProduct(db: Db, form: ProductForm, today: Date, id?: number) {
  const errors = validate(form, today);
  if (Object.keys(errors).length) throw new ValidationError(errors);
  const months = Number(form.warrantyMonths);
  const data = {
    name: form.name.trim(), brand: form.brand.trim(), shop: form.shop.trim(), notes: form.notes.trim(),
    price_cents: form.price.trim() ? toCents(form.price) : null,
    purchase_date: form.purchaseDate, warranty_months: months,
    expiry_date: expiryDate(form.purchaseDate, months),
  };
  if (id === undefined) return insertProduct(db, data, today.toISOString());
  await updateProduct(db, id, data, today.toISOString());
  return id;
}
