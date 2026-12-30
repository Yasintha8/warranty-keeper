import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { useColors } from './theme';

export const statusLabel = { active: 'Active', endingSoon: 'Ending Soon', expired: 'Expired' } as const;

export { useColors };

export function Field({ label, error, ...input }: TextInputProps & { label: string; error?: string }) {
  const c = useColors();
  return (
    <View style={styles.field}>
      <Text style={{ color: c.text }}>{label}</Text>
      <TextInput accessibilityLabel={label} placeholderTextColor={c.border}
        style={[styles.input, { color: c.text, backgroundColor: c.card, borderColor: error ? c.error : c.border }]} {...input} />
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
  input: { borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 48, fontSize: 16 },
  button: { minHeight: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center', padding: 12 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
