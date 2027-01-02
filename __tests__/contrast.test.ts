import * as RN from 'react-native';
import { useColors } from '../src/components/theme';

const light = (hex: string) => [1, 3, 5]
  .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a: string, b: string) => {
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe.each(['light', 'dark'] as const)('%s colours', (scheme) => {
  let c: ReturnType<typeof useColors>;
  beforeEach(() => {
    jest.spyOn(RN, 'useColorScheme').mockReturnValue(scheme);
    c = useColors();
  });

  test.each(['active', 'endingSoon', 'expired'] as const)('%s badge text reaches 4.5:1', (s) => {
    expect(contrast(c[s], c[`${s}Soft`])).toBeGreaterThanOrEqual(4.5);
  });

  test('input border reaches 3:1 against the card', () => {
    expect(contrast((c as any).inputBorder ?? c.border, c.card)).toBeGreaterThanOrEqual(3);
  });
});
