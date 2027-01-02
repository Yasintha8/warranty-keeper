import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { parseISODate, toISO } from '../lib/dates';
import { radius, space, useColors } from './theme';

export function DateField({ label, value, error, onChange }: { label: string; value: string; error?: string; onChange: (v: string) => void }) {
  const c = useColors();
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: space.xs }}>
      <Text style={{ color: c.text }}>{label}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label}, ${value || 'not set'}`} onPress={() => setOpen(true)}
        style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, minHeight: 48, paddingHorizontal: space.m,
          borderWidth: 1, borderRadius: radius.m, borderColor: error ? c.error : c.inputBorder }}>
        <Ionicons name="calendar-outline" size={20} color={c.active} />
        <Text style={{ color: value ? c.text : c.muted, fontSize: 16 }}>{value || 'Choose a date'}</Text>
      </Pressable>
      {error ? <Text accessibilityLiveRegion="polite" style={{ color: c.error }}>{error}</Text> : null}
      {open ? (
        <DateTimePicker mode="date" value={parseISODate(value) ?? new Date()} maximumDate={new Date()}
          onValueChange={(_, date) => { setOpen(false); onChange(toISO(date)); }}
          onDismiss={() => setOpen(false)} />
      ) : null}
    </View>
  );
}
