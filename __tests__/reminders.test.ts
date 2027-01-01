import { listProducts } from '../src/db/products';
import { askAndRefresh, refreshReminders } from '../src/features/reminders/sync';
import { cancelAll, hasPermission, requestPermission, schedule } from '../src/lib/notifications';

jest.mock('../src/db/settings', () => ({ getSetting: jest.fn() }));
jest.mock('../src/db/products', () => ({ listProducts: jest.fn() }));
jest.mock('../src/lib/notifications', () => ({
  cancelAll: jest.fn(), hasPermission: jest.fn(), requestPermission: jest.fn(), schedule: jest.fn(),
}));
const db = {} as any;
const now = () => new Date(2027, 0, 1);
const tv = { id: 1, name: 'TV', expiry_date: '2028-01-15' } as any;

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(hasPermission).mockResolvedValue(true);
  jest.mocked(listProducts).mockResolvedValue([tv]);
});

test('cancels old reminders, then schedules both', async () => {
  await refreshReminders(db, now);
  expect(cancelAll).toHaveBeenCalled();
  expect(schedule).toHaveBeenCalledTimes(2);
});
test('a deleted product is not scheduled again', async () => {
  jest.mocked(listProducts).mockResolvedValue([]);
  await refreshReminders(db, now);
  expect(cancelAll).toHaveBeenCalled();
  expect(schedule).not.toHaveBeenCalled();
});
test('no permission means nothing is scheduled', async () => {
  jest.mocked(hasPermission).mockResolvedValue(false);
  await refreshReminders(db, now);
  expect(schedule).not.toHaveBeenCalled();
});
test('notification errors never reach the save', async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.mocked(requestPermission).mockRejectedValue(new Error('x'));
  jest.mocked(cancelAll).mockRejectedValue(new Error('y'));
  await expect(askAndRefresh(db)).resolves.toBeUndefined();
});
test('one failed reminder does not stop the others', async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.mocked(cancelAll).mockResolvedValue(undefined);
  jest.mocked(schedule).mockRejectedValueOnce(new Error('z'));
  await refreshReminders(db, now);
  expect(schedule).toHaveBeenCalledTimes(2);
});
