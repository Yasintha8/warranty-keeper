import { useColorScheme } from 'react-native';

const shared = {
  main: '#0F766E', onMain: '#FFFFFF', hero: '#0B3B36', onHero: '#FFFFFF', onHeroMuted: '#A9CFC9',
  heroTile: '#14524B', gold: '#E8B94E', onGold: '#2B1D00',
};
const light = {
  ...shared, bg: '#F4F7F6', card: '#FFFFFF', text: '#14201E', muted: '#5C6B68', border: '#D5DEDC', inputBorder: '#7E8E8A',
  error: '#B3261E', active: '#0F766E', endingSoon: '#A34A07', expired: '#B3261E',
  activeSoft: '#DDF1EE', endingSoonSoft: '#FCEBD8', expiredSoft: '#FBE3E1',
};
const dark: typeof light = {
  ...shared, bg: '#0E1514', card: '#18211F', text: '#EEF3F2', muted: '#A3B1AE', border: '#2E3B38', inputBorder: '#687975',
  error: '#F2887F', active: '#4FD1C5', endingSoon: '#F6A85B', expired: '#F2887F',
  activeSoft: '#12332F', endingSoonSoft: '#3A2A17', expiredSoft: '#3B1D1B',
};

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 24 };
export const radius = { m: 12, l: 16, full: 999 };
export const useColors = () => (useColorScheme() === 'dark' ? dark : light);
