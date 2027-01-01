import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { AppState, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { ProductCard } from '../components/ProductCard';
import { radius, space } from '../components/theme';
import { statusLabel, useColors } from '../components/ui';
import { useBottomSpace } from '../components/useBottomSpace';
import { countByStatus, homeList } from '../features/products/home';
import type { Status } from '../features/products/rules';
import { sendTestReminder } from '../features/reminders/sync';
import { loadProducts } from '../features/products/service';

// Light shades that stay readable on the dark green header.
const dots = { active: '#4FD1C5', endingSoon: '#F6A85B', expired: '#F2887F' };

export default function Home() {
  const db = useSQLiteContext();
  const c = useColors();
  const bottom = useBottomSpace();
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

  // Resuming the app doesn't change focus, so the date is refreshed here too.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') setToday(new Date()); });
    return () => sub.remove();
  }, []);

  const counts = countByStatus(items ?? [], today);
  const shown = homeList(items ?? [], today, search, filter);
  const emptyText = failed ? 'Could not load products. Reopen the app.'
    : !items ? 'Loading…'
    : items.length === 0 ? 'No products yet. Add your first one.'
    : 'No products match.';

  return (
    <View style={{ flex: 1 }}>
      <FlatList data={shown} keyExtractor={(p) => String(p.id)} keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: bottom + 96 }}
        ListHeaderComponent={
          <View style={{ marginBottom: space.l }}>
            <View style={{ backgroundColor: c.hero, padding: space.l, paddingBottom: 44, gap: space.l,
              borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
              <View>
                <Text style={{ color: c.onHeroMuted, fontSize: 14 }}>Your warranties</Text>
                <Text style={{ color: c.onHero, fontSize: 30, fontWeight: '800' }}>
                  {items ? `${items.length} ${items.length === 1 ? 'product' : 'products'}` : '…'}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', gap: space.s }}>
                {(['active', 'endingSoon', 'expired'] as const).map((s) => (
                  <Pressable key={s} accessibilityRole="button" accessibilityState={{ selected: filter === s }}
                    onPress={() => setFilter(filter === s ? null : s)}
                    style={{ flex: 1, padding: space.m, borderRadius: radius.l, backgroundColor: c.heroTile,
                      borderWidth: 2, borderColor: filter === s ? c.gold : 'transparent' }}>
                    <View style={{ width: 22, height: 4, borderRadius: radius.full, backgroundColor: dots[s] }} />
                    <Text style={{ color: c.onHero, fontSize: 28, fontWeight: '800' }}>{counts[s]}</Text>
                    <Text style={{ color: c.onHeroMuted, fontSize: 12 }}>{statusLabel[s]}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, marginTop: -26, marginHorizontal: space.l,
              paddingHorizontal: space.l, minHeight: 52, borderRadius: radius.full, backgroundColor: c.card, elevation: 6 }}>
              <Ionicons name="search" size={20} color={c.muted} />
              <TextInput accessibilityLabel="Search" placeholder="Search name, brand or shop" placeholderTextColor={c.muted}
                value={search} onChangeText={setSearch} style={{ flex: 1, color: c.text, fontSize: 16 }} />
            </View>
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
          style={{ position: 'absolute', left: space.l, bottom, minHeight: 48, justifyContent: 'center' }}>
          <Text style={{ color: c.muted }}>Test reminder (10s)</Text>
        </Pressable>
      ) : null}
      <Pressable accessibilityRole="button" accessibilityLabel="Add product" onPress={() => router.push('/product')}
        style={{ position: 'absolute', right: space.l, bottom, flexDirection: 'row', alignItems: 'center', gap: space.s,
          minHeight: 56, paddingHorizontal: space.xl, borderRadius: radius.full, backgroundColor: c.gold, elevation: 6 }}>
        <Ionicons name="add" size={24} color={c.onGold} />
        <Text style={{ color: c.onGold, fontWeight: '700', fontSize: 16 }}>Add product</Text>
      </Pressable>
    </View>
  );
}
