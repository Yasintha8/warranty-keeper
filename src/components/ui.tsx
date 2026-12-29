import { Pressable, StyleSheet, Text, TextInput, TextInputProps, useColorScheme, View } from 'react-native';

export const statusLabel = { active: 'Active', endingSoon: 'Ending Soon', expired: 'Expired' } as const;

export function useColors() {
  const dark = useColorScheme() === 'dark';
  return {
    main: '#0F766E', error: dark ? '#F2887F' : '#B3261E',
    active: dark ? '#4FD1C5' : '#0F766E', endingSoon: dark ? '#F6A85B' : '#B45309', expired: dark ? '#F2887F' : '#B3261E',
    text: dark ? '#F2F2F2' : '#1A1A1A', border: dark ? '#666' : '#999',
  };
}

export function Field({ label, error, ...input }: TextInputProps & { label: string; error?: string }) {
  const c = useColors();
  return (
    <View style={styles.field}>
      <Text style={{ color: c.text }}>{label}</Text>
      <TextInput accessibilityLabel={label} placeholderTextColor={c.border}
        style={[styles.input, { color: c.text, borderColor: error ? c.error : c.border }]} {...input} />
      {error ? <Text accessibilityLiveRegion="polite" style={{ color: c.error }}>{error}</Text> : null}
    </View>
  );
}

export function Button({ title, onPress, disabled }: { title: string; onPress: () => void; disabled?: boolean }) {
  const c = useColors();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled}
      style={[styles.button, { backgroundColor: c.main, opacity: disabled ? 0.5 : 1 }]}>
      <Text style={styles.buttonText}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: { gap: 4 },
  input: { borderWidth: 1, borderRadius: 8, padding: 12, minHeight: 48, fontSize: 16 },
  button: { minHeight: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center', padding: 12 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
