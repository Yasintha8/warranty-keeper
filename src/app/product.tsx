import { router, Stack, useLocalSearchParams } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { DateField } from '../components/DateField';
import { Section } from '../components/Section';
import { Button, Field, useColors } from '../components/ui';
import { PhotoPicker } from '../components/PhotoPicker';
import { useBottomSpace } from '../components/useBottomSpace';
import type { Photo } from '../features/products/photos';
import type { ProductForm } from '../features/products/rules';
import { loadForm, loadPhotos, saveProduct } from '../features/products/service';
import { askAndRefresh } from '../features/reminders/sync';
import { FieldErrors, ValidationError } from '../lib/errors';

const empty: ProductForm = { name: '', brand: '', shop: '', price: '', purchaseDate: '', warrantyMonths: '', notes: '' };

export default function ProductScreen() {
  const db = useSQLiteContext();
  const c = useColors();
  const bottom = useBottomSpace();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : undefined;
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [state, setState] = useState<'loading' | 'ready' | 'missing' | 'saving' | 'saved'>(id ? 'loading' : 'ready');
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState('');
  const saving = useRef(false);
  const [photos, setPhotos] = useState<Photo[]>([]);

  useEffect(() => {
    if (id === undefined) return;
    Promise.all([loadForm(db, id), loadPhotos(db, id)]).then(
      ([f, saved]) => { if (f) { setForm(f); setPhotos(saved); setState('ready'); } else setState('missing'); },
      () => setState('missing'));
  }, [db, id]);

  usePreventRemove(dirty && state !== 'saved', ({ repeat }) => {
    Alert.alert('Discard changes?', 'Your changes are not saved.', [
      { text: 'Keep editing', style: 'cancel' },
      // The guard must be turned off first, or it blocks the same action again.
      { text: 'Discard', style: 'destructive', onPress: () => { setDirty(false); repeat(); } },
    ]);
  });

  // Leave only after the unsaved-changes guard is off.
  useEffect(() => { if (state === 'saved') router.back(); }, [state]);

  async function save() {
    if (saving.current) return;
    saving.current = true;
    setState('saving');
    setErrors({});
    setMessage('');
    try {
      await saveProduct(db, form, new Date(), id, photos);
      await askAndRefresh(db);
      setState('saved');
    } catch (e) {
      if (e instanceof ValidationError) setErrors(e.fields);
      else { console.error(e); setMessage('Could not save. Try again.'); }
      saving.current = false;
      setState('ready');
    }
  }

  const bind = (key: keyof ProductForm) => ({
    value: form[key],
    onChangeText: (v: string) => { setForm((f) => ({ ...f, [key]: v })); setDirty(true); },
  });
  const title = <Stack.Screen options={{ title: id ? 'Edit product' : 'Add product' }} />;

  if (state === 'loading') return <>{title}<ActivityIndicator accessibilityLabel="Loading" /></>;
  if (state === 'missing') return <>{title}<Text style={{ color: c.text, padding: 16 }}>Product not found. Go back and try again.</Text></>;

  return (
    <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={80} style={{ flex: 1 }}>
      {title}
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 16 }}>
        <Section title="PRODUCT">
          <Field label="Name" error={errors.name} {...bind('name')} />
          <Field label="Brand" {...bind('brand')} />
          <Field label="Shop" {...bind('shop')} />
          <Field label="Price (optional)" keyboardType="decimal-pad" error={errors.price} {...bind('price')} />
        </Section>
        <Section title="WARRANTY">
          <DateField label="Purchase date" error={errors.purchaseDate} value={form.purchaseDate} onChange={bind('purchaseDate').onChangeText} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {['6', '12', '24', '36'].map((m) => {
              const selected = form.warrantyMonths === m;
              return (
                <Pressable key={m} accessibilityRole="button" accessibilityLabel={`${m} months`} accessibilityState={{ selected }}
                  onPress={() => bind('warrantyMonths').onChangeText(m)}
                  style={{ flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 999,
                    borderWidth: 1.5, borderColor: c.main, backgroundColor: selected ? c.main : 'transparent' }}>
                  <Text style={{ color: selected ? c.onMain : c.active, fontWeight: '700' }}>{m} mo</Text>
                </Pressable>
              );
            })}
          </View>
          <Field label="Warranty (months)" keyboardType="number-pad" error={errors.warrantyMonths} {...bind('warrantyMonths')} />
          <Field label="Notes" multiline {...bind('notes')} />
        </Section>
        <Section title="BILL PHOTOS">
          <PhotoPicker photos={photos} onChange={(p) => { setPhotos(p); setDirty(true); }} />
        </Section>
      </ScrollView>
      <View style={{ padding: 16, paddingBottom: bottom, gap: 8, backgroundColor: c.card, elevation: 8 }}>
        {message ? <Text style={{ color: c.error }}>{message}</Text> : null}
        <Button title={state === 'saving' ? 'Saving…' : 'Save product'} onPress={save} disabled={state !== 'ready'} />
      </View>
    </KeyboardAvoidingView>
  );
}
