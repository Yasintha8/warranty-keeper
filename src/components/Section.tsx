import { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { radius, space, useColors } from './theme';

export function Section({ title, children }: { title?: string; children: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ gap: space.s }}>
      {title ? <Text accessibilityRole="header" style={{ color: c.muted, fontWeight: '700', fontSize: 13 }}>{title}</Text> : null}
      <View style={{ backgroundColor: c.card, borderRadius: radius.l, padding: space.l, gap: space.m, elevation: 2 }}>{children}</View>
    </View>
  );
}
