import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { ProductCard } from '../components/ProductCard';
import { radius, space } from '../components/theme';
import { Field, statusLabel, useColors } from '../components/ui';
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
    <View style={{ flex: 1 }}>
      <FlatList data={shown} keyExtractor={(p) => String(p.id)} keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: space.l, paddingBottom: 120 }}
        ListHeaderComponent={
          <View style={{ gap: space.m, marginBottom: space.l }}>
            <View style={{ flexDirection: 'row', gap: space.s }}>
              {(['active', 'endingSoon', 'expired'] as const).map((s) => (
                <Pressable key={s} accessibilityRole="button" accessibilityState={{ selected: filter === s }}
                  onPress={() => setFilter(filter === s ? null : s)}
                  style={{ flex: 1, padding: space.m, borderRadius: radius.l, backgroundColor: c[`${s}Soft`],
                    borderWidth: 2, borderColor: filter === s ? c[s] : 'transparent' }}>
                  <Text style={{ color: c[s], fontSize: 28, fontWeight: '800' }}>{counts[s]}</Text>
                  <Text style={{ color: c.text, fontSize: 13 }}>{statusLabel[s]}</Text>
                </Pressable>
              ))}
            </View>
            <Field label="Search" placeholder="Name, brand or shop" value={search} onChangeText={setSearch} />
          </View>
        }
        ListEmptyComponent={
          <View style={{ alignItems: 'center', gap: space.m, padding: space.xl }}>
            <Ionicons name="receipt-outline" size={56} color={c.muted} />
            <Text style={{ color: c.muted, textAlign: 'center', fontSize: 16 }}>{emptyText}</Text>
          </View>
        }
        renderItem={({ item }) => (
          <ProductCard item={item} onPress={() => router.push({ pathname: '/details', params: { id: String(item.id) } })} />
        )} />
      {__DEV__ ? (
        <Pressable accessibilityRole="button" onPress={() => sendTestReminder(db).catch(console.warn)}
          style={{ position: 'absolute', left: space.l, bottom: space.xl, minHeight: 48, justifyContent: 'center' }}>
          <Text style={{ color: c.muted }}>Test reminder (10s)</Text>
        </Pressable>
      ) : null}
      <Pressable accessibilityRole="button" accessibilityLabel="Add product" onPress={() => router.push('/product')}
        style={{ position: 'absolute', right: space.l, bottom: space.xl, flexDirection: 'row', alignItems: 'center', gap: space.s,
          minHeight: 56, paddingHorizontal: space.xl, borderRadius: radius.full, backgroundColor: c.main, elevation: 4 }}>
        <Ionicons name="add" size={24} color={c.onMain} />
        <Text style={{ color: c.onMain, fontWeight: '700', fontSize: 16 }}>Add product</Text>
      </Pressable>
    </View>
  );
}
