import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import type { HomeItem } from '../features/products/home';
import { radius, space, useColors } from './theme';
import { statusLabel } from './ui';

const icons = { active: 'shield-checkmark', endingSoon: 'time', expired: 'alert-circle' } as const;

export function ProductCard({ item, onPress }: { item: HomeItem; onPress: () => void }) {
  const c = useColors();
  const soft = c[`${item.status}Soft`];
  const left = item.daysLeft < 0 ? '' : item.daysLeft === 0 ? 'Ends today' : `${item.daysLeft} ${item.daysLeft === 1 ? 'day' : 'days'} left`;
  const remaining = Math.min(1, item.daysLeft / (item.warranty_months * 30.44));
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => ({ flexDirection: 'row', gap: space.m, padding: space.l, marginBottom: space.m, marginHorizontal: space.l, elevation: 2,
        backgroundColor: c.card, borderRadius: radius.l,  opacity: pressed ? 0.7 : 1 })}>
      <View style={{ width: 44, height: 44, borderRadius: radius.m, backgroundColor: soft, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icons[item.status]} size={24} color={c[item.status]} />
      </View>
      <View style={{ flex: 1, gap: space.xs }}>
        <Text style={{ color: c.text, fontSize: 17, fontWeight: '700' }}>{item.name}</Text>
        <Text style={{ color: c.muted }}>{[item.brand, `Expires ${item.expiry_date}`].filter(Boolean).join(' · ')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.s }}>
          <Text style={{ color: c[item.status], backgroundColor: soft, borderRadius: radius.full, overflow: 'hidden',
            paddingHorizontal: space.s, paddingVertical: 2, fontWeight: '600', fontSize: 12 }}>{statusLabel[item.status]}</Text>
          {left ? <Text style={{ color: c.muted, fontSize: 12 }}>{left}</Text> : null}
        </View>
        {remaining > 0 ? (
          <View style={{ height: 5, borderRadius: radius.full, backgroundColor: soft, marginTop: space.xs }}>
            <View style={{ height: 5, borderRadius: radius.full, backgroundColor: c[item.status], width: `${remaining * 100}%` }} />
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}
