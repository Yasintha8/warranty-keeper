import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AppState } from 'react-native';
import Home from '../src/app/index';
import { loadProducts } from '../src/features/products/service';

jest.setTimeout(30000);
jest.mock('expo-router', () => ({
  router: { push: jest.fn() },
  useFocusEffect: (effect: () => void) => require('react').useEffect(effect, [effect]),
}));
jest.mock('../src/features/reminders/sync', () => ({ askAndRefresh: jest.fn(), refreshReminders: jest.fn(), sendTestReminder: jest.fn() }));
jest.mock('expo-sqlite', () => {
  const db = {};
  return { useSQLiteContext: () => db };
});
jest.mock('../src/features/products/service', () => ({
  loadProducts: jest.fn(async () => [{ id: 1, name: 'Fan', brand: '', shop: '', expiry_date: '2000-01-01' }]),
}));

test('lists products and explains an empty search', async () => {
  await render(<Home />);
  expect(await screen.findByText('Fan')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Search'), 'zzz');
  expect(screen.getByText('No products match.')).toBeTruthy();
});

test('updates the status when the app comes back on a later day', async () => {
  jest.useFakeTimers({ now: new Date(2027, 0, 1, 12) });
  const listen = jest.spyOn(AppState, 'addEventListener');
  jest.mocked(loadProducts).mockResolvedValue([
    { id: 1, name: 'Fan', brand: '', shop: '', expiry_date: '2027-01-01', warranty_months: 12 } as any,
  ]);
  await render(<Home />);
  expect(await screen.findByText('Ends today')).toBeTruthy();

  jest.setSystemTime(new Date(2027, 0, 2, 12));
  await act(async () => { listen.mock.calls.forEach(([, handler]) => handler('active')); });
  expect(screen.queryByText('Ends today')).toBeNull();
  jest.useRealTimers();
});

