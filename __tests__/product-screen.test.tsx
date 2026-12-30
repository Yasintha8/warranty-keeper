import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import ProductScreen from '../src/app/product';
import { saveProduct } from '../src/features/products/service';
import { ValidationError } from '../src/lib/errors';

jest.mock('expo-router', () => ({
  router: { back: jest.fn() }, Stack: { Screen: () => null },
  useLocalSearchParams: () => ({}), useNavigation: () => ({ dispatch: jest.fn() }),
}));
jest.mock('expo-router/react-navigation', () => ({ usePreventRemove: jest.fn() }));
jest.mock('../src/features/reminders/sync', () => ({ askAndRefresh: jest.fn(), refreshReminders: jest.fn(), sendTestReminder: jest.fn() }));
jest.mock('@react-native-community/datetimepicker', () => () => null);
jest.mock('expo-sqlite', () => ({ useSQLiteContext: () => ({}) }));
jest.mock('../src/features/products/service', () => ({ saveProduct: jest.fn(), loadForm: jest.fn() }));

jest.setTimeout(30000);

test('shows the field error and keeps what was typed', async () => {
  jest.mocked(saveProduct).mockRejectedValue(new ValidationError({ name: 'Enter a product name' }));
  await render(<ProductScreen />);
  await fireEvent.changeText(screen.getByLabelText('Brand'), 'Sony');
  await fireEvent.press(screen.getByRole('button', { name: 'Save product' }));
  await waitFor(() => expect(screen.getByText('Enter a product name')).toBeTruthy());
  expect(screen.getByDisplayValue('Sony')).toBeTruthy();
});
