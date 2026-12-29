import { Pressable, Text } from 'react-native';
import type { HomeItem } from '../features/products/home';
import { statusLabel, useColors } from './ui';

export function ProductCard({ item, onPress }: { item: HomeItem; onPress: () => void }) {
  const c = useColors();
  const left = item.daysLeft < 0 ? '' : item.daysLeft === 0 ? ', ends today' : `, ${item.daysLeft} ${item.daysLeft === 1 ? 'day' : 'days'} left`;
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={{ borderWidth: 1, borderColor: c.border, borderRadius: 8, padding: 12, marginBottom: 8, gap: 2 }}>
      <Text style={{ color: c.text, fontSize: 17, fontWeight: '600' }}>{item.name}</Text>
      {item.brand ? <Text style={{ color: c.text }}>{item.brand}</Text> : null}
      <Text style={{ color: c.text }}>Expires {item.expiry_date}{left}</Text>
      <Text style={{ color: c[item.status], fontWeight: '600' }}>{statusLabel[item.status]}</Text>
    </Pressable>
  );
}
