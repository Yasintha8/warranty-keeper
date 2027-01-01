/** A fake file system: a set of file paths. */
import { writeWithPhotos } from '../src/features/products/photos';
import { deleteAll } from '../src/features/settings/service';

const mockFiles = new Set<string>();
jest.mock('expo-file-system', () => {
  const join = (parts: any[]) => parts.map((p) => (typeof p === 'string' ? p : p.uri)).join('/');
  class File {
    uri: string;
    constructor(...parts: any[]) { this.uri = join(parts); }
    get exists() { return mockFiles.has(this.uri); }
    delete() { mockFiles.delete(this.uri); }
    async copy(to: File) { mockFiles.add(to.uri); }
  }
  class Directory {
    uri: string;
    constructor(...parts: any[]) { this.uri = join(parts); }
    create() {}
    list() { return [...mockFiles].filter((f) => f.startsWith(this.uri + '/')).map((f) => new File(f)); }
  }
  return { File, Directory, Paths: { cache: new Directory('file:///cache'), document: new Directory('file:///docs') } };
});
jest.mock('expo-image-manipulator', () => ({
  SaveFormat: { JPEG: 'jpeg' },
  ImageManipulator: { manipulate: () => ({ renderAsync: async () => ({
    width: 800,
    saveAsync: async () => { mockFiles.add('file:///cache/small.jpg'); return { uri: 'file:///cache/small.jpg' }; },
  }) }) },
}));
jest.mock('../src/db/photos', () => ({ listPhotoNames: jest.fn(async () => []), insertPhoto: jest.fn(), deletePhoto: jest.fn() }));
jest.mock('../src/db/settings', () => ({ allPhotoNames: jest.fn(async () => []), clearTables: jest.fn() }));
jest.mock('../src/lib/backupFiles', () => ({}));
jest.mock('../src/features/reminders/sync', () => ({ refreshReminders: jest.fn() }));

const db = { withTransactionAsync: (task: () => Promise<void>) => task() } as any;
beforeEach(() => mockFiles.clear());

test('a saved photo leaves no copy in the cache, and gallery originals are kept', async () => {
  mockFiles.add('file:///cache/picked.jpg').add('file:///gallery/original.jpg');
  await writeWithPhotos(db, [{ uri: 'file:///cache/picked.jpg' }, { uri: 'file:///gallery/original.jpg' }], 'now', async () => 1);
  expect([...mockFiles].filter((f) => f.startsWith('file:///cache/'))).toEqual([]);
  expect(mockFiles.has('file:///gallery/original.jpg')).toBe(true);
});

test('a failed save keeps the picked photo, so saving can be tried again', async () => {
  mockFiles.add('file:///cache/picked.jpg');
  await expect(writeWithPhotos(db, [{ uri: 'file:///cache/picked.jpg' }], 'now', async () => { throw new Error('db'); })).rejects.toThrow('db');
  expect(mockFiles.has('file:///cache/picked.jpg')).toBe(true);
});

test('delete all data empties the cache', async () => {
  mockFiles.add('file:///cache/warranty-keeper-export.json').add('file:///cache/old-photo.jpg');
  await deleteAll(db);
  expect([...mockFiles]).toEqual([]);
});
