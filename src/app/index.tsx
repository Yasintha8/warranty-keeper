import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { ProductCard } from '../components/ProductCard';
import { Button, Field, statusLabel, useColors } from '../components/ui';
import { countByStatus, homeList } from '../features/products/home';
import type { Status } from '../features/products/rules';
import { sendTestReminder } from '../features/reminders/sync';
import { loadProducts } from '../features/products/service';

export default function Home() {
  const db = useSQLiteContext();
  const c = useColors();
  const [items, setItems] = useState<Awaited<ReturnType<typeof loadProducts>> | null>(null);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Status | null>(null);
  const [today, setToday] = useState(() => new Date());

  useFocusEffect(useCallback(() => {
    loadProducts(db).then(
      (p) => { setItems(p); setToday(new Date()); setFailed(false); },
      () => setFailed(true));
  }, [db]));

  const counts = countByStatus(items ?? [], today);
  const shown = homeList(items ?? [], today, search, filter);
  const emptyText = failed ? 'Could not load products. Reopen the app.'
    : !items ? 'Loading…'
    : items.length === 0 ? 'No products yet. Add your first one.'
    : 'No products match.';

  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {(['active', 'endingSoon', 'expired'] as const).map((s) => (
          <Pressable key={s} accessibilityRole="button" accessibilityState={{ selected: filter === s }}
            onPress={() => setFilter(filter === s ? null : s)}
            style={{ flex: 1, minHeight: 64, alignItems: 'center', justifyContent: 'center', borderRadius: 8,
              borderWidth: filter === s ? 3 : 1, borderColor: c[s] }}>
            <Text style={{ color: c[s], fontSize: 22, fontWeight: '700' }}>{counts[s]}</Text>
            <Text style={{ color: c.text, textAlign: 'center' }}>{statusLabel[s]}</Text>
          </Pressable>
        ))}
      </View>
      <Field label="Search" placeholder="Name, brand or shop" value={search} onChangeText={setSearch} />
      <FlatList data={shown} keyExtractor={(p) => String(p.id)} keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text style={{ color: c.text }}>{emptyText}</Text>}
        renderItem={({ item }) => (
          <ProductCard item={item} onPress={() => router.push({ pathname: '/details', params: { id: String(item.id) } })} />
        )} />
      <Button title="Add product" onPress={() => router.push('/product')} />
      <Button title="Settings" onPress={() => router.push('/settings')} />
      {__DEV__ ? <Button title="Test reminder (10s)" onPress={() => sendTestReminder(db).catch(console.warn)} /> : null}
    </View>
  );
}
