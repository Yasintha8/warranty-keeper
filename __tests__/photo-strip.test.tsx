import { fireEvent, render, screen } from '@testing-library/react-native';
import { PhotoStrip } from '../src/components/PhotoStrip';

jest.setTimeout(30000);

const photos = [{ uri: 'file:///a.jpg' }, { uri: 'file:///b.jpg' }];

test('each remove button and the full-size photo say which photo they are', async () => {
  const onRemove = jest.fn();
  await render(<PhotoStrip photos={photos} onRemove={onRemove} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Remove photo 2' }));
  expect(onRemove).toHaveBeenCalledWith(1);
  await fireEvent.press(screen.getByLabelText('Open photo 2'));
  expect(screen.getByLabelText('Photo 2 of 2')).toBeTruthy();
});
