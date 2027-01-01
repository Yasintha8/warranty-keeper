import { deletePhoto, insertPhoto, listPhotoNames } from '../../db/photos';
import type { Db } from '../../db/types';
import { photoUri, removeCached, removeFiles, storePhoto } from '../../lib/photoFiles';

export const MAX_PHOTOS = 5;
/** `name` is set only for photos that are already saved. */
export type Photo = { uri: string; name?: string };

export const loadPhotos = async (db: Db, productId: number): Promise<Photo[]> =>
  (await listPhotoNames(db, productId)).map((name) => ({ name, uri: photoUri(name) }));

/** Runs `write` and the photo changes together. New files are cleaned up if anything fails. */
export async function writeWithPhotos(db: Db, photos: Photo[], now: string, write: () => Promise<number>) {
  if (photos.length > MAX_PHOTOS) throw new Error('Too many photos');
  const added: string[] = [];
  let removed: string[] = [];
  let id = 0;
  try {
    for (const p of photos) if (!p.name) added.push(await storePhoto(p.uri));
    await db.withTransactionAsync(async () => {
      id = await write();
      removed = (await listPhotoNames(db, id)).filter((n) => !photos.some((p) => p.name === n));
      for (const n of removed) await deletePhoto(db, id, n);
      for (const n of added) await insertPhoto(db, id, n, now);
    });
  } catch (e) {
    removeFiles(added);
    throw e;
  }
  removeFiles(removed);
  removeCached(photos.filter((p) => !p.name).map((p) => p.uri));
  return id;
}
