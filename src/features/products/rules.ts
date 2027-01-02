import { daysLeft, parseISODate, toISO } from '../../lib/dates';
import type { FieldErrors } from '../../lib/errors';
import { toCents } from '../../lib/money';

export type Status = 'active' | 'endingSoon' | 'expired';

export function status(expiry: string, today: Date): Status {
  const left = daysLeft(expiry, today);
  return left < 0 ? 'expired' : left <= 30 ? 'endingSoon' : 'active';
}

export type ProductForm = {
  name: string; brand: string; shop: string; price: string;
  purchaseDate: string; warrantyMonths: string; notes: string;
};

export function validate(form: ProductForm, today: Date): FieldErrors {
  const errors: FieldErrors = {};
  if (!form.name.trim()) errors.name = 'Enter a product name';
  if (form.price.trim() && toCents(form.price) === null) errors.price = 'Enter a price like 1250.50';
  if (!parseISODate(form.purchaseDate)) errors.purchaseDate = 'Enter a date as YYYY-MM-DD';
  else if (form.purchaseDate > toISO(today)) errors.purchaseDate = 'Purchase date cannot be in the future';
  const text = form.warrantyMonths.trim();
  const months = Number(text);
  // Digits only: Number() alone also accepts "0x10", "1e1" and "12.0".
  if (!/^\d+$/.test(text) || months < 1 || months > 120) errors.warrantyMonths = 'Enter 1 to 120 months';
  return errors;
}
