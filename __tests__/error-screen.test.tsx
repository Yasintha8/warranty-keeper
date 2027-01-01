import { render, screen } from '@testing-library/react-native';
import { ErrorBoundary } from '../src/app/_layout';

jest.setTimeout(30000);
jest.mock('expo-router', () => ({}));
jest.mock('expo-sqlite', () => ({}));
jest.mock('../src/components/ReminderListener', () => ({}));
jest.mock('../src/features/products/service', () => ({}));
jest.mock('../src/components/ui', () => ({ Button: () => null, useColors: () => ({ bg: '#0E1514', text: '#EEF3F2' }) }));

test('the error screen paints the theme background, so its text can be read in dark mode', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  await render(<ErrorBoundary error={new Error('x')} retry={() => {}} />);
  expect((screen.toJSON() as any).props.style.backgroundColor).toBe('#0E1514');
});
