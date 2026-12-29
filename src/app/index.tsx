import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { Button, useColors } from '../components/ui';
import { loadProducts } from '../features/products/service';

// Temporary list. The full Home screen is the next task.
export default function Index() {
  const db = useSQLiteContext();
  const c = useColors();
  const [items, setItems] = useState<Awaited<ReturnType<typeof loadProducts>> | null>(null);
  const [failed, setFailed] = useState(false);

  useFocusEffect(useCallback(() => {
    loadProducts(db).then((p) => { setItems(p); setFailed(false); }, () => setFailed(true));
  }, [db]));

  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <Button title="Add product" onPress={() => router.push('/product')} />
      <FlatList data={items ?? []} keyExtractor={(p) => String(p.id)}
        ListEmptyComponent={<Text style={{ color: c.text }}>
          {failed ? 'Could not load products. Reopen the app.' : items ? 'No products yet. Add your first one.' : 'Loading…'}
        </Text>}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center' }}
            onPress={() => router.push({ pathname: '/product', params: { id: String(item.id) } })}>
            <Text style={{ color: c.text, fontSize: 16 }}>{item.name} (expires {item.expiry_date})</Text>
          </Pressable>
        )} />
    </View>
  );
}
