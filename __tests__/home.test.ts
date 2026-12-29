import type { ProductRow } from '../src/db/types';
import { countByStatus, homeList } from '../src/features/products/home';

const today = new Date(2027, 2, 2);
const row = (id: number, expiry_date: string, name = `P${id}`, shop = '') =>
  ({ id, name, brand: '', shop, expiry_date }) as ProductRow;
const rows = [row(1, '2027-01-01'), row(2, '2027-04-02', 'TV', 'Singer'), row(3, '2027-03-02'), row(4, '2027-04-01'), row(5, '2027-03-01')];
const ids = (search = '', filter: Parameters<typeof homeList>[3] = null) =>
  homeList(rows, today, search, filter).map((p) => p.id);

test('counts use the 0, 30 and 31 day edges', () =>
  expect(countByStatus(rows, today)).toEqual({ active: 1, endingSoon: 2, expired: 2 }));
test('valid ones first by nearest expiry, then expired, newest first', () => expect(ids()).toEqual([3, 4, 2, 5, 1]));
test('search by name or shop, ignoring case', () => {
  expect(ids(' tv ')).toEqual([2]);
  expect(ids('SING')).toEqual([2]);
});
test('filter and search together', () => {
  expect(ids('', 'expired')).toEqual([5, 1]);
  expect(ids('tv', 'expired')).toEqual([]);
});
