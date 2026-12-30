import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export async function shareJson(text: string) {
  const file = new File(Paths.cache, 'warranty-keeper-export.json');
  file.create({ overwrite: true });
  file.write(text);
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json' });
}

/** Returns null when the user cancels. */
export async function pickText(): Promise<string | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
  return result.canceled ? null : new File(result.assets[0].uri).text();
}
