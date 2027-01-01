import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Home from '../src/app/index';
import ProductScreen from '../src/app/product';
import Settings from '../src/app/settings';

jest.setTimeout(30000);
jest.mock('expo-router', () => ({ router: {}, Stack: { Screen: () => null }, useFocusEffect: () => {},
  useLocalSearchParams: () => ({}), useNavigation: () => ({}) }));
jest.mock('expo-router/react-navigation', () => ({ usePreventRemove: jest.fn() }));
jest.mock('expo-sqlite', () => { const db = {}; return { useSQLiteContext: () => db }; });
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('@react-native-community/datetimepicker', () => () => null);
jest.mock('../src/features/products/service', () => ({}));
jest.mock('../src/features/reminders/sync', () => ({ notificationsAllowed: jest.fn(async () => true) }));
jest.mock('../src/features/settings/service', () => ({ remindersOn: jest.fn(async () => true), remindersBlocked: jest.fn(async () => false) }));

// A phone with a 3-button navigation bar.
const withNavBar = (ui: React.ReactElement) => render(
  <SafeAreaInsetsContext.Provider value={{ top: 0, left: 0, right: 0, bottom: 48 }}>{ui}</SafeAreaInsetsContext.Provider>);
const styleOf = (node: any) => StyleSheet.flatten(node.props.style) ?? {};
const findUp = (node: any, key: string) => { while (node && styleOf(node)[key] === undefined) node = node.parent; return styleOf(node)[key]; };

test('the Add product button sits above the navigation bar', async () => {
  await withNavBar(<Home />);
  expect(findUp(screen.getByRole('button', { name: 'Add product' }), 'bottom')).toBeGreaterThan(48);
});

test('the Save bar keeps its button above the navigation bar', async () => {
  await withNavBar(<ProductScreen />);
  expect(findUp(screen.getByText('Save product'), 'paddingBottom')).toBeGreaterThan(48);
});

test('the reminder label can wrap, so large text does not push the switch away', async () => {
  await withNavBar(<Settings />);
  expect(styleOf(screen.getByText('30 and 7 days before expiry')).flex).toBe(1);
});
