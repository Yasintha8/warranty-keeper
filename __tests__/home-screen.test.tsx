import { fireEvent, render, screen } from '@testing-library/react-native';
import Home from '../src/app/index';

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
