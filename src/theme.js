import { useColorScheme } from 'react-native';

const light = {
  bg: '#F6F4EE',
  surface: '#FFFFFF',
  ink: '#1C1B1A',
  muted: '#5F5B53',
  outline: '#DAD5C9',
  outlineStrong: '#CFC9BA',
  track: '#E3DFD3',
  accent: '#0F766E',
  accentSoft: '#D7ECE8',
  accentInk: '#0B4F49',
  fab: '#CDE7E2',
  accentTint: '#EAF4F2',
  danger: '#B3261E',
};

const dark = {
  bg: '#141311',
  surface: '#1F1D1A',
  ink: '#F2EFE8',
  muted: '#A8A399',
  outline: '#3A3631',
  outlineStrong: '#4A453E',
  track: '#3A3631',
  accent: '#5FC4B8',
  accentSoft: '#1E4A45',
  accentInk: '#CDEFEA',
  fab: '#1E4A45',
  accentTint: '#1B3A36',
  danger: '#F2B8B5',
};

// Kept so existing imports keep working (light palette)
export const colors = light;

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
};

// Returns the palette for the phone's current light or dark setting
export function useColors() {
  const scheme = useColorScheme();
  return scheme === 'dark' ? dark : light;
}