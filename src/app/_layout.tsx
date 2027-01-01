import { Ionicons } from '@expo/vector-icons';
import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { Pressable, Text, useColorScheme, View } from 'react-native';
import { ReminderListener } from '../components/ReminderListener';
import { Button, useColors } from '../components/ui';
import { initDatabase } from '../features/products/service';

export function ErrorBoundary({ error, retry }: { error: Error; retry: () => void }) {
  const c = useColors();
  console.error(error);
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 12, backgroundColor: c.bg }}>
      <Text style={{ color: c.text, fontSize: 18 }}>Something went wrong. Your saved data is not deleted.</Text>
      <Button title="Try again" onPress={retry} />
    </View>
  );
}

export default function RootLayout() {
  const dark = useColorScheme() === 'dark';
  const c = useColors();
  const base = dark ? DarkTheme : DefaultTheme;
  const theme = { ...base, colors: { ...base.colors, primary: c.active, background: c.bg, card: c.card, text: c.text, border: c.border } };
  return (
    <ThemeProvider value={theme}>
      <SQLiteProvider databaseName="warranty.db" onInit={initDatabase}>
        <Stack screenOptions={{ headerStyle: { backgroundColor: c.hero }, headerTintColor: c.onHero, headerShadowVisible: false }}>
          <Stack.Screen name="index" options={{
            title: 'Warranty Keeper',
            headerRight: () => (
              <Pressable accessibilityRole="button" accessibilityLabel="Settings" onPress={() => router.push('/settings')}
                style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="settings-outline" size={24} color={c.gold} />
              </Pressable>
            ),
          }} />
        </Stack>
        <ReminderListener />
      </SQLiteProvider>
      <StatusBar style="light" />
    </ThemeProvider>
  );
}
