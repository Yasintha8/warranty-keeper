import { useContext } from 'react';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

/** Space to leave under a bottom button, so the phone's navigation bar never covers it. */
export function useBottomSpace() {
  const insets = useContext(SafeAreaInsetsContext);
  return Math.max(24, (insets?.bottom ?? 0) + 8);
}
