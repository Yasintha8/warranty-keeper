// Uses the real router, so that leaving the screen behaves as it does on a phone.
import { act, fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter } from 'expo-router/testing-library';
import { Alert, Text } from 'react-native';
import ProductScreen from '../src/app/product';

jest.setTimeout(30000);
jest.mock('expo-sqlite', () => { const db = {}; return { useSQLiteContext: () => db }; });
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('@react-native-community/datetimepicker', () => () => null);
jest.mock('../src/features/products/service', () => ({}));
jest.mock('../src/features/reminders/sync', () => ({}));

test('Discard leaves the screen, and Keep editing stays', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await renderRouter({ index: () => <Text>Home</Text>, product: ProductScreen });
  await act(async () => router.push('/product'));
  await fireEvent.changeText(screen.getByLabelText('Name'), 'TV');

  await act(async () => router.back());
  expect(alert).toHaveBeenCalledTimes(1);
  expect(screen).toHavePathname('/product');

  const discard = alert.mock.calls[0][2]!.find((b) => b.text === 'Discard')!;
  await act(async () => discard.onPress!());
  expect(screen).toHavePathname('/');
  expect(alert).toHaveBeenCalledTimes(1);
});
