import * as ImagePicker from 'expo-image-picker';
import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { MAX_PHOTOS, Photo } from '../features/products/photos';
import { PhotoStrip } from './PhotoStrip';
import { Button, useColors } from './ui';

export function PhotoPicker({ photos, onChange }: { photos: Photo[]; onChange: (p: Photo[]) => void }) {
  const c = useColors();
  const [message, setMessage] = useState('');
  const busy = useRef(false);

  async function add(camera: boolean) {
    if (busy.current) return;
    busy.current = true;
    setMessage('');
    try {
      if (camera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
        setMessage('Camera access is off. Allow it in phone settings, or choose from the gallery.');
        return;
      }
      const result = camera
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'] })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });
      if (!result.canceled) onChange([...photos, { uri: result.assets[0].uri }]);
    } catch (e) {
      console.error(e);
      setMessage('Could not add the photo. Try again.');
    } finally {
      busy.current = false;
    }
  }

  const full = photos.length >= MAX_PHOTOS;
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: c.text }}>Photos ({photos.length} of {MAX_PHOTOS})</Text>
      <PhotoStrip photos={photos} onRemove={(i) => onChange(photos.filter((_, n) => n !== i))} />
      <Button variant="outline" title="Take photo" disabled={full} onPress={() => add(true)} />
      <Button variant="outline" title="Choose from gallery" disabled={full} onPress={() => add(false)} />
      {message ? <Text accessibilityLiveRegion="polite" style={{ color: c.error }}>{message}</Text> : null}
    </View>
  );
}
