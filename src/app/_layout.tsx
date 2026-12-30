import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { Text, useColorScheme, View } from 'react-native';
import { ReminderListener } from '../components/ReminderListener';
import { Button, useColors } from '../components/ui';
import { initDatabase } from '../features/products/service';

export function ErrorBoundary({ error, retry }: { error: Error; retry: () => void }) {
  const c = useColors();
  console.error(error);
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 12 }}>
      <Text style={{ color: c.text, fontSize: 18 }}>Something went wrong. Your saved data is not deleted.</Text>
      <Button title="Try again" onPress={retry} />
    </View>
  );
}

export default function RootLayout() {
  const dark = useColorScheme() === 'dark';
  return (
    <ThemeProvider value={dark ? DarkTheme : DefaultTheme}>
      <SQLiteProvider databaseName="warranty.db" onInit={initDatabase}>
        <Stack>
          <Stack.Screen name="index" options={{ title: 'Warranty Keeper' }} />
        </Stack>
        <ReminderListener />
      </SQLiteProvider>
    </ThemeProvider>
  );
}
