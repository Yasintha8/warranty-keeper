import { render, screen } from '@testing-library/react-native';
import Settings from '../src/app/settings';
import { getSetting } from '../src/db/settings';
import { hasPermission } from '../src/lib/notifications';

jest.setTimeout(30000);
jest.mock('expo-router', () => ({ Stack: { Screen: () => null } }));
jest.mock('expo-sqlite', () => {
  const db = {};
  return { useSQLiteContext: () => db };
});
jest.mock('../src/db/settings', () => ({ getSetting: jest.fn(), setSetting: jest.fn() }));
jest.mock('../src/lib/notifications', () => ({ hasPermission: jest.fn() }));
jest.mock('../src/lib/backupFiles', () => ({}));
jest.mock('../src/lib/photoFiles', () => ({}));

const warning = /reminders will not arrive/;

test('warns when reminders are on but notifications are not allowed', async () => {
  jest.mocked(getSetting).mockResolvedValue('on');
  jest.mocked(hasPermission).mockResolvedValue(false);
  await render(<Settings />);
  expect(await screen.findByText(warning)).toBeTruthy();
});

test.each([['on', true], ['off', false]])('no warning when setting is %s and permission is %s', async (setting, granted) => {
  jest.mocked(getSetting).mockResolvedValue(setting);
  jest.mocked(hasPermission).mockResolvedValue(granted);
  await render(<Settings />);
  expect(screen.queryByText(warning)).toBeNull();
});
