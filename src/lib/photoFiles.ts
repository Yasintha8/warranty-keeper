import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

const folder = () => new Directory(Paths.document, 'photos');
const file = (name: string) => new File(folder(), name);
export const photoUri = (name: string) => file(name).uri;

/** Makes the photo smaller and copies it into the app's folder. Returns the file name. */
export async function storePhoto(uri: string): Promise<string> {
  let context = ImageManipulator.manipulate(uri);
  let image = await context.renderAsync();
  if (image.width > 1600) image = await context.resize({ width: 1600 }).renderAsync();
  const small = await image.saveAsync({ compress: 0.7, format: SaveFormat.JPEG });
  folder().create({ intermediates: true, idempotent: true });
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  await new File(small.uri).copy(file(name));
  return name;
}

/** A file that can't be removed must not break saving or deleting. */
export function removeFiles(names: string[]) {
  for (const name of names) {
    try { if (file(name).exists) file(name).delete(); } catch (e) { console.warn(e); }
  }
}

/** Removes temporary cached image files after they have been copied. */
export function removeCached(uris: string[]) {
  for (const uri of uris) {
    try {
      const cachedFile = new File(uri);
      if (cachedFile.exists) cachedFile.delete();
    } catch (e) {
      console.warn('Could not remove cached photo:', e);
    }
  }
}