import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, View } from 'react-native';
import { PhotoStrip } from '../components/PhotoStrip';
import type { Photo } from '../features/products/photos';
import { Section } from '../components/Section';
import { Button, statusLabel, useColors } from '../components/ui';
import { homeList } from '../features/products/home';
import { loadDetails, loadPhotos, removeProduct } from '../features/products/service';
import { refreshReminders } from '../features/reminders/sync';
import { formatCents } from '../lib/money';

export default function Details() {
  const db = useSQLiteContext();
  const c = useColors();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [product, setProduct] = useState<Awaited<ReturnType<typeof loadDetails>> | undefined>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const deleting = useRef(false);
  const [photos, setPhotos] = useState<Photo[]>([]);

  useFocusEffect(useCallback(() => {
    Promise.all([loadDetails(db, id), loadPhotos(db, id)]).then(
      ([p, saved]) => { setProduct(p); setPhotos(saved); setError(''); },
      () => setError('Could not load the product. Go back and try again.'));
  }, [db, id]));

  async function remove() {
    if (deleting.current) return;
    deleting.current = true;
    setBusy(true);
    try {
      await removeProduct(db, id);
      await refreshReminders(db);
      router.back();
    } catch (e) {
      console.error(e);
      setError('Could not delete. Try again.');
      deleting.current = false;
      setBusy(false);
    }
  }

  const confirmDelete = () =>
    Alert.alert('Delete this product?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: remove },
    ]);

  const title = <Stack.Screen options={{ title: 'Product details' }} />;
  if (!product) {
    return (
      <View style={{ padding: 16 }}>
        {title}
        {error || product === null
          ? <Text style={{ color: c.text }}>{error || 'Product not found.'}</Text>
          : <ActivityIndicator accessibilityLabel="Loading" />}
      </View>
    );
  }

  const [item] = homeList([product], new Date(), '', null);
  const rows: [string, string][] = [
    ['Brand', product.brand], ['Shop', product.shop],
    ['Price', product.price_cents === null ? '' : formatCents(product.price_cents)],
    ['Purchase date', product.purchase_date], ['Warranty (months)', String(product.warranty_months)],
    ['Expiry date', product.expiry_date], 
    ['Notes', product.notes],
  ];

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 48 }}>
      {title}
      <View style={{ backgroundColor: c.hero, borderRadius: 24, padding: 24, gap: 8 }}>
        <Text accessibilityRole="header" style={{ color: c.onHero, fontSize: 26, fontWeight: '800' }}>{product.name}</Text>
        <Text style={{ alignSelf: 'flex-start', color: c[item.status], backgroundColor: c[`${item.status}Soft`],
          borderRadius: 999, overflow: 'hidden', paddingHorizontal: 12, paddingVertical: 4, fontWeight: '700' }}>{statusLabel[item.status]}</Text>
        {item.daysLeft >= 0 ? <Text style={{ color: c.gold, fontSize: 18, fontWeight: '700' }}>Days left: {item.daysLeft}</Text> : null}
      </View>
      <Section title="DETAILS">
        {rows.filter(([, value]) => value !== '').map(([label, value]) => (
          <View key={label} accessible>
            <Text style={{ color: c.muted, fontSize: 13 }}>{label}</Text>
            <Text style={{ color: c.text, fontSize: 17 }}>{value}</Text>
          </View>
        ))}
      </Section>
      {photos.length ? <Section title="BILL PHOTOS"><PhotoStrip photos={photos} /></Section> : null}
      {error ? <Text style={{ color: c.error }}>{error}</Text> : null}
      <Button title="Edit" disabled={busy} onPress={() => router.push({ pathname: '/product', params: { id: String(id) } })} />
      <Button variant="danger" title="Delete" disabled={busy} onPress={confirmDelete} />
    </ScrollView>
  );
}
