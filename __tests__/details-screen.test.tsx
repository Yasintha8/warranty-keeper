import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import Details from '../src/app/details';
import { loadDetails, removeProduct } from '../src/features/products/service';

jest.setTimeout(30000);
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn() }, Stack: { Screen: () => null },
  useLocalSearchParams: () => ({ id: '1' }),
  useFocusEffect: (effect: () => void) => require('react').useEffect(effect, [effect]),
}));
jest.mock('../src/features/reminders/sync', () => ({ askAndRefresh: jest.fn(), refreshReminders: jest.fn(), sendTestReminder: jest.fn() }));
jest.mock('expo-sqlite', () => {
  const db = {};
  return { useSQLiteContext: () => db };
});
jest.mock('../src/features/products/service', () => ({ loadPhotos: jest.fn(async () => []), loadDetails: jest.fn(), removeProduct: jest.fn(async () => {}) }));

const product = {
  id: 1, name: 'Fan', brand: '', shop: 'Singer', price_cents: 125050, purchase_date: '2027-01-01',
  warranty_months: 12, expiry_date: '2028-01-01', notes: '', created_at: '', updated_at: '',
};

test('shows the details and hides empty fields', async () => {
  jest.mocked(loadDetails).mockResolvedValue(product);
  await render(<Details />);
  expect(await screen.findByText('1250.50')).toBeTruthy();
  expect(screen.queryByText('Brand')).toBeNull();
});

test('says when the product is missing', async () => {
  jest.mocked(loadDetails).mockResolvedValue(null);
  await render(<Details />);
  expect(await screen.findByText('Product not found.')).toBeTruthy();
});

test('deletes only after confirming', async () => {
  jest.mocked(loadDetails).mockResolvedValue(product);
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await render(<Details />);
  await fireEvent.press(await screen.findByRole('button', { name: 'Delete' }));
  expect(removeProduct).not.toHaveBeenCalled();
  await act(async () => { alert.mock.calls[0][2]?.[1].onPress?.(); });
  expect(removeProduct).toHaveBeenCalledWith(expect.anything(), 1);
});
