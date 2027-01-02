import { status, validate } from '../src/features/products/rules';
import { planReminders } from '../src/features/reminders/plan';
import { daysLeft, expiryDate, toISO } from '../src/lib/dates';
import { toCents } from '../src/lib/money';

test.each([['2027-01-15', 12, '2028-01-15'], ['2027-01-31', 1, '2027-02-28'], ['2028-02-29', 12, '2029-02-28']])(
  'expiry %s + %i', (d, m, out) => expect(expiryDate(d, m)).toBe(out));

test.each([['2027-03-01', 'expired'], ['2027-03-02', 'endingSoon'], ['2027-04-01', 'endingSoon'], ['2027-04-02', 'active']])(
  'status of %s', (expiry, s) => expect(status(expiry, new Date(2027, 2, 2, 23, 59))).toBe(s));

test('days left', () => expect(daysLeft('2027-04-01', new Date(2027, 2, 2))).toBe(30));

test('reminders: 30 and 7 days before, past ones skipped, capped at 60', () => {
  const p = [{ id: 1, expiry_date: '2028-01-15' }];
  expect(planReminders(p, new Date(2027, 0, 1)).map((r) => toISO(r.at))).toEqual(['2027-12-16', '2028-01-08']);
  expect(planReminders(p, new Date(2027, 11, 16, 9))).toHaveLength(1);
  const many = Array.from({ length: 40 }, (_, id) => ({ id, expiry_date: '2028-01-15' }));
  expect(planReminders(many, new Date(2027, 0, 1))).toHaveLength(60);
});

test('money', () => {
  expect(toCents('1250.5')).toBe(125050);
  expect(toCents('0.29')).toBe(29);
  expect(toCents('1.234')).toBeNull();
  expect(toCents('-1')).toBeNull();
});

test('validation', () => {
  const base = { name: 'TV', brand: '', shop: '', price: '', purchaseDate: '2027-01-01', warrantyMonths: '12', notes: '' };
  const today = new Date(2027, 0, 1);
  expect(validate(base, today)).toEqual({});
  const bad = validate({ ...base, name: ' ', price: 'x', purchaseDate: '2027-01-02', warrantyMonths: '121' }, today);
  expect(Object.keys(bad)).toHaveLength(4);
  expect(validate({ ...base, purchaseDate: '2027-02-30' }, today).purchaseDate).toBeDefined();
});

test.each(['0x10', '1e1', '12.0', '+12', ''])('months %j is rejected', (warrantyMonths) =>
  expect(validate({ name: 'TV', brand: '', shop: '', price: '', purchaseDate: '2027-01-01', warrantyMonths, notes: '' }, new Date(2027, 0, 2)).warrantyMonths).toBeDefined());
