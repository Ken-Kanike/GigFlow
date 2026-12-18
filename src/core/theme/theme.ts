import {
  configureFonts,
  MD3DarkTheme,
  MD3LightTheme,
  type MD3Theme,
  useTheme,
} from 'react-native-paper';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  card: 20,
  input: 16,
  pill: 16,
  badge: 10,
} as const;

export const layout = {
  maxWidth: 640,
  minTouchTarget: 48,
  screenPadding: spacing.lg,
} as const;

export interface PriorityColorPair {
  text: string;
  container: string;
}

export interface GlassTokens {
  cardBg: string;
  cardCompletedBg: string;
  heroBg: string;
  inputBg: string;
  border: string;
  borderStrong: string;
  accentStart: string;
  accentEnd: string;
  iconTileBg: string;
  iconTileBorder: string;
  glowShadow: string;
}

export interface AppTheme extends MD3Theme {
  priorityColors: {
    high: PriorityColorPair;
    medium: PriorityColorPair;
    low: PriorityColorPair;
  };
  glass: GlassTokens;
}

const poppinsFonts = configureFonts({
  config: {
    displayLarge: { fontFamily: 'Poppins_700Bold' },
    displayMedium: { fontFamily: 'Poppins_700Bold' },
    displaySmall: { fontFamily: 'Poppins_700Bold' },
    headlineLarge: { fontFamily: 'Poppins_700Bold' },
    headlineMedium: { fontFamily: 'Poppins_600SemiBold' },
    headlineSmall: { fontFamily: 'Poppins_600SemiBold' },
    titleLarge: { fontFamily: 'Poppins_600SemiBold' },
    titleMedium: { fontFamily: 'Poppins_600SemiBold' },
    titleSmall: { fontFamily: 'Poppins_500Medium' },
    labelLarge: { fontFamily: 'Poppins_600SemiBold' },
    labelMedium: { fontFamily: 'Poppins_500Medium' },
    labelSmall: { fontFamily: 'Poppins_500Medium' },
    bodyLarge: { fontFamily: 'Poppins_400Regular' },
    bodyMedium: { fontFamily: 'Poppins_400Regular' },
    bodySmall: { fontFamily: 'Poppins_400Regular' },
  },
});

export const lightTheme: AppTheme = {
  ...MD3LightTheme,
  roundness: 4,
  fonts: poppinsFonts,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#0284C7',
    onPrimary: '#FFFFFF',
    primaryContainer: '#D6F1FF',
    onPrimaryContainer: '#072B47',
    secondary: '#4338CA',
    onSecondary: '#FFFFFF',
    secondaryContainer: '#DBEAFE',
    onSecondaryContainer: '#0F294A',
    tertiary: '#0EA5E9',
    onTertiary: '#FFFFFF',
    tertiaryContainer: '#E0F2FE',
    onTertiaryContainer: '#072B47',
    background: '#EDF2FA',
    onBackground: '#141A26',
    surface: '#FFFFFF',
    surfaceVariant: '#E4ECF8',
    onSurface: '#141A26',
    onSurfaceVariant: '#46536B',
    outline: '#8B9BB5',
    outlineVariant: 'rgba(20, 30, 52, 0.14)',
    error: '#C81E32',
    onError: '#FFFFFF',
    errorContainer: '#FEE2E6',
    onErrorContainer: '#5C0B16',
    inverseSurface: '#1E2534',
    inverseOnSurface: '#F4F7FC',
    inversePrimary: '#37B6E9',
    elevation: {
      level0: 'transparent',
      level1: '#F4F8FD',
      level2: '#EDF3FB',
      level3: '#E6EEF8',
      level4: '#E1EAF6',
      level5: '#DAE5F4',
    },
  },
  priorityColors: {
    high: { text: '#A61B2B', container: 'rgba(220, 38, 38, 0.13)' },
    medium: { text: '#8A4B08', container: 'rgba(217, 119, 6, 0.14)' },
    low: { text: '#0369A1', container: 'rgba(2, 132, 199, 0.14)' },
  },
  glass: {
    cardBg: 'rgba(255, 255, 255, 0.78)',
    cardCompletedBg: 'rgba(235, 241, 250, 0.64)',
    heroBg: 'rgba(255, 255, 255, 0.84)',
    inputBg: 'rgba(255, 255, 255, 0.75)',
    border: 'rgba(255, 255, 255, 0.94)',
    borderStrong: 'rgba(14, 165, 233, 0.48)',
    accentStart: '#0EA5E9',
    accentEnd: '#4338CA',
    iconTileBg: 'rgba(255, 255, 255, 0.82)',
    iconTileBorder: 'rgba(255, 255, 255, 0.96)',
    glowShadow: '#0EA5E9',
  },
};

export const darkTheme: AppTheme = {
  ...MD3DarkTheme,
  roundness: 4,
  fonts: poppinsFonts,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#37B6E9',
    onPrimary: '#031824',
    primaryContainer: '#1B3A5C',
    onPrimaryContainer: '#C9F2FF',
    secondary: '#4E4AF2',
    onSecondary: '#FFFFFF',
    secondaryContainer: '#21416B',
    onSecondaryContainer: '#D6F3FF',
    tertiary: '#34C8E8',
    onTertiary: '#031824',
    tertiaryContainer: '#16354E',
    onTertiaryContainer: '#C9F2FF',
    background: '#161B26',
    onBackground: '#F4F7FC',
    surface: '#1E2534',
    surfaceVariant: '#252E40',
    onSurface: '#F4F7FC',
    onSurfaceVariant: '#9CA8C2',
    outline: '#495670',
    outlineVariant: 'rgba(255, 255, 255, 0.14)',
    error: '#FF7A88',
    onError: '#2B080D',
    errorContainer: '#4E1A22',
    onErrorContainer: '#FFD6DA',
    inverseSurface: '#F4F7FC',
    inverseOnSurface: '#161B26',
    inversePrimary: '#0284C7',
    elevation: {
      level0: 'transparent',
      level1: '#1E2534',
      level2: '#232B3D',
      level3: '#283146',
      level4: '#2C364C',
      level5: '#313C54',
    },
  },
  priorityColors: {
    high: { text: '#FFB4BC', container: 'rgba(255, 92, 114, 0.22)' },
    medium: { text: '#FFD080', container: 'rgba(255, 184, 77, 0.22)' },
    low: { text: '#8CE8FF', container: 'rgba(52, 200, 232, 0.22)' },
  },
  glass: {
    cardBg: 'rgba(34, 42, 60, 0.72)',
    cardCompletedBg: 'rgba(26, 33, 48, 0.54)',
    heroBg: 'rgba(38, 49, 72, 0.78)',
    inputBg: 'rgba(24, 30, 44, 0.70)',
    border: 'rgba(255, 255, 255, 0.16)',
    borderStrong: 'rgba(92, 225, 255, 0.45)',
    accentStart: '#34C8E8',
    accentEnd: '#4E4AF2',
    iconTileBg: 'rgba(42, 53, 76, 0.80)',
    iconTileBorder: 'rgba(255, 255, 255, 0.18)',
    glowShadow: '#34C8E8',
  },
};

export function useAppTheme(): AppTheme {
  return useTheme<AppTheme>();
}
