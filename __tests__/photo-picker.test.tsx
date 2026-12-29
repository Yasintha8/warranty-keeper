import { fireEvent, render, screen } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';
import { PhotoPicker } from '../src/components/PhotoPicker';

jest.setTimeout(30000);
jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(), launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(async () => ({ canceled: true })),
}));
jest.mock('../src/features/products/photos', () => ({ MAX_PHOTOS: 5 }));

test('refused permission and cancelled gallery add nothing', async () => {
  jest.mocked(ImagePicker.requestCameraPermissionsAsync).mockResolvedValue({ granted: false } as any);
  const onChange = jest.fn();
  await render(<PhotoPicker photos={[]} onChange={onChange} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Choose from gallery' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Take photo' }));
  expect(await screen.findByText(/Camera access is off/)).toBeTruthy();
  expect(onChange).not.toHaveBeenCalled();
});
