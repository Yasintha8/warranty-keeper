import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { useColors } from './theme';

export const statusLabel = { active: 'Active', endingSoon: 'Ending Soon', expired: 'Expired' } as const;

export { useColors };

export function Field({ label, error, ...input }: TextInputProps & { label: string; error?: string }) {
  const c = useColors();
  return (
    <View style={styles.field}>
      <Text style={{ color: c.text }}>{label}</Text>
      <TextInput accessibilityLabel={label} placeholderTextColor={c.muted}
        style={[styles.input, { color: c.text, backgroundColor: c.card, borderColor: error ? c.error : c.inputBorder }]} {...input} />
      {error ? <Text accessibilityLiveRegion="polite" style={{ color: c.error }}>{error}</Text> : null}
    </View>
  );
}

type ButtonProps = { title: string; label?: string; onPress: () => void; disabled?: boolean; variant?: 'primary' | 'outline' | 'danger' };

export function Button({ title, label, onPress, disabled, variant = 'primary' }: ButtonProps) {
  const c = useColors();
  const color = variant === 'danger' ? c.error : c.active;
  const filled = variant === 'primary';
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} disabled={disabled}
      style={({ pressed }) => [styles.button, { backgroundColor: filled ? c.main : 'transparent', borderWidth: 1.5,
        borderColor: filled ? c.main : color, opacity: disabled ? 0.5 : pressed ? 0.7 : 1 }]}>
      <Text style={[styles.buttonText, { color: filled ? c.onMain : color }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: { gap: 4 },
  input: { borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 48, fontSize: 16 },
  button: { minHeight: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center', padding: 12 },
  buttonText: { fontSize: 16, fontWeight: '600' },
});
