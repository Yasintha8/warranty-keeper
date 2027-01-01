import { useState } from 'react';
import { Image, Modal, Pressable, Text, View } from 'react-native';
import type { Photo } from '../features/products/photos';
import { Button, useColors } from './ui';

function Thumb({ uri, label, onPress }: { uri: string; label: string; onPress: () => void }) {
  const c = useColors();
  const [missing, setMissing] = useState(false);
  return (
    <Pressable accessibilityRole="imagebutton" accessibilityLabel={label} onPress={onPress} disabled={missing}>
      {missing ? <Text style={{ color: c.error, width: 96 }}>Photo missing</Text>
        : <Image source={{ uri }} onError={() => setMissing(true)} style={{ width: 96, height: 96, borderRadius: 8 }} />}
    </Pressable>
  );
}

export function PhotoStrip({ photos, onRemove }: { photos: Photo[]; onRemove?: (index: number) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {photos.map((p, i) => (
        <View key={p.uri} style={{ gap: 4 }}>
          <Thumb uri={p.uri} label={`Open photo ${i + 1}`} onPress={() => setOpen(p.uri)} />
          {onRemove ? <Button variant="outline" title="Remove" label={`Remove photo ${i + 1}`} onPress={() => onRemove(i)} /> : null}
        </View>
      ))}
      <Modal visible={open !== null} onRequestClose={() => setOpen(null)}>
        <View style={{ flex: 1, backgroundColor: '#000', padding: 16, paddingVertical: 48 }}>
          {open ? <Image accessible accessibilityLabel={`Photo ${photos.findIndex((p) => p.uri === open) + 1} of ${photos.length}`}
            source={{ uri: open }} resizeMode="contain" style={{ flex: 1 }} /> : null}
          <Button title="Close" onPress={() => setOpen(null)} />
        </View>
      </Modal>
    </View>
  );
}
