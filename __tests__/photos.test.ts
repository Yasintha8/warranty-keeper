import { writeWithPhotos } from '../src/features/products/photos';
import { listPhotoNames } from '../src/db/photos';
import { removeFiles, storePhoto } from '../src/lib/photoFiles';

jest.mock('../src/lib/photoFiles', () => ({ storePhoto: jest.fn(async () => 'new.jpg'), removeFiles: jest.fn(), removeCached: jest.fn(), photoUri: jest.fn() }));
jest.mock('../src/db/photos', () => ({ listPhotoNames: jest.fn(async () => ['old.jpg']), insertPhoto: jest.fn(), deletePhoto: jest.fn() }));
const db = { withTransactionAsync: (task: () => Promise<void>) => task() } as any;

beforeEach(() => jest.clearAllMocks());

test('rejects a sixth photo before copying anything', async () => {
  await expect(writeWithPhotos(db, Array(6).fill({ uri: 'a' }), 'now', async () => 1)).rejects.toThrow();
  expect(storePhoto).not.toHaveBeenCalled();
});
test('a failed save removes the new file and keeps the old one', async () => {
  await expect(writeWithPhotos(db, [{ uri: 'a' }], 'now', async () => { throw new Error('db'); })).rejects.toThrow('db');
  expect(removeFiles).toHaveBeenCalledTimes(1);
  expect(removeFiles).toHaveBeenCalledWith(['new.jpg']);
});
test('a removed photo file is deleted after saving', async () => {
  await writeWithPhotos(db, [], 'now', async () => 1);
  expect(listPhotoNames).toHaveBeenCalledWith(db, 1);
  expect(removeFiles).toHaveBeenCalledWith(['old.jpg']);
});
