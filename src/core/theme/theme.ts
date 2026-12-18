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
  card: 18,
  hero: 24,
  input: 14,
  control: 14,
  badge: 8,
  full: 999,
} as const;

export const layout = {
  maxWidth: 720,
  formMaxWidth: 420,
  minTouchTarget: 48,
  screenPadding: spacing.lg,
  /** Window width from which the side navigation replaces the bottom bar. */
  wideBreakpoint: 900,
} as const;

export interface PriorityColorPair {
  text: string;
  container: string;
}

export interface SurfaceTokens {
  card: string;
  raised: string;
  inset: string;
  pressed: string;
  border: string;
  shadow: string;
}

/** Colors that sit on the brand gradient. They are the same in both themes. */
export interface BrandTokens {
  onGradient: string;
  onGradientMuted: string;
  tile: string;
  track: string;
  fill: string;
  buttonShadow: string;
}

export interface AppTheme extends MD3Theme {
  priorityColors: {
    high: PriorityColorPair;
    medium: PriorityColorPair;
    low: PriorityColorPair;
  };
  surfaces: SurfaceTokens;
  brand: BrandTokens;
}

const poppinsFonts = configureFonts({
  config: {
    displayLarge: { fontFamily: 'Poppins_700Bold' },
    displayMedium: { fontFamily: 'Poppins_700Bold' },
    displaySmall: { fontFamily: 'Poppins_700Bold', letterSpacing: -0.5 },
    headlineLarge: { fontFamily: 'Poppins_700Bold' },
    headlineMedium: { fontFamily: 'Poppins_600SemiBold', letterSpacing: -0.4 },
    headlineSmall: { fontFamily: 'Poppins_600SemiBold', letterSpacing: -0.3 },
    titleLarge: { fontFamily: 'Poppins_600SemiBold' },
    titleMedium: { fontFamily: 'Poppins_600SemiBold', letterSpacing: 0 },
    titleSmall: { fontFamily: 'Poppins_500Medium', letterSpacing: 0 },
    labelLarge: { fontFamily: 'Poppins_600SemiBold', letterSpacing: 0 },
    labelMedium: { fontFamily: 'Poppins_500Medium', letterSpacing: 0 },
    labelSmall: { fontFamily: 'Poppins_500Medium', letterSpacing: 0 },
    bodyLarge: { fontFamily: 'Poppins_400Regular', letterSpacing: 0 },
    bodyMedium: { fontFamily: 'Poppins_400Regular', letterSpacing: 0 },
    bodySmall: { fontFamily: 'Poppins_400Regular', letterSpacing: 0 },
  },
});

const brand: BrandTokens = {
  onGradient: '#FFFFFF',
  onGradientMuted: '#E3EDFF',
  tile: 'rgba(6, 18, 56, 0.30)',
  track: 'rgba(255, 255, 255, 0.26)',
  fill: '#FFFFFF',
  buttonShadow: '0px 6px 16px rgba(52, 84, 214, 0.32)',
};

export const lightTheme: AppTheme = {
  ...MD3LightTheme,
  roundness: 4,
  fonts: poppinsFonts,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#0B66B0',
    onPrimary: '#FFFFFF',
    primaryContainer: '#DDEBFB',
    onPrimaryContainer: '#08406F',
    secondary: '#4338CA',
    onSecondary: '#FFFFFF',
    secondaryContainer: '#DDEBFB',
    onSecondaryContainer: '#08406F',
    tertiary: '#0E7490',
    onTertiary: '#FFFFFF',
    tertiaryContainer: '#D5F3F9',
    onTertiaryContainer: '#083F4E',
    background: '#F3F5F9',
    onBackground: '#111827',
    surface: '#FFFFFF',
    surfaceVariant: '#EAEEF5',
    onSurface: '#111827',
    onSurfaceVariant: '#566176',
    outline: '#7B879C',
    outlineVariant: '#E2E7EF',
    error: '#C22032',
    onError: '#FFFFFF',
    errorContainer: '#FDE8EA',
    onErrorContainer: '#7A1220',
    inverseSurface: '#1B2333',
    inverseOnSurface: '#F4F7FC',
    inversePrimary: '#6CC5F8',
    elevation: {
      level0: 'transparent',
      level1: '#FFFFFF',
      level2: '#FFFFFF',
      level3: '#FFFFFF',
      level4: '#F7F9FC',
      level5: '#F3F5F9',
    },
  },
  priorityColors: {
    high: { text: '#B21E30', container: '#FDE8EA' },
    medium: { text: '#8A4B08', container: '#FCF0DA' },
    low: { text: '#0B62A0', container: '#E1EFFB' },
  },
  surfaces: {
    card: '#FFFFFF',
    raised: '#FFFFFF',
    inset: '#E9EDF4',
    pressed: '#F3F6FA',
    border: '#E2E7EF',
    shadow: '0px 1px 2px rgba(17, 24, 39, 0.05), 0px 4px 14px rgba(17, 24, 39, 0.04)',
  },
  brand,
};

export const darkTheme: AppTheme = {
  ...MD3DarkTheme,
  roundness: 4,
  fonts: poppinsFonts,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#5CC2F5',
    onPrimary: '#04202F',
    primaryContainer: '#17385A',
    onPrimaryContainer: '#CDEBFF',
    secondary: '#8C92FF',
    onSecondary: '#0D1030',
    secondaryContainer: '#17385A',
    onSecondaryContainer: '#CDEBFF',
    tertiary: '#4FD3EA',
    onTertiary: '#04242B',
    tertiaryContainer: '#12404B',
    onTertiaryContainer: '#CDF5FC',
    background: '#0C1018',
    onBackground: '#F2F5FA',
    surface: '#151B27',
    surfaceVariant: '#1E2635',
    onSurface: '#F2F5FA',
    onSurfaceVariant: '#9DA9BE',
    outline: '#6B778D',
    outlineVariant: '#252E3F',
    error: '#FF8591',
    onError: '#2B080D',
    errorContainer: '#421A22',
    onErrorContainer: '#FFD6DA',
    inverseSurface: '#E9EEF7',
    inverseOnSurface: '#141A26',
    inversePrimary: '#0B66B0',
    elevation: {
      level0: 'transparent',
      level1: '#151B27',
      level2: '#19202E',
      level3: '#1C2433',
      level4: '#20293A',
      level5: '#242E41',
    },
  },
  priorityColors: {
    high: { text: '#FFA3AD', container: '#3C1A23' },
    medium: { text: '#F8C777', container: '#37290F' },
    low: { text: '#8FD0F7', container: '#132F47' },
  },
  surfaces: {
    card: '#151B27',
    raised: '#2A3550',
    inset: '#121823',
    pressed: '#1B2331',
    border: '#252E3F',
    shadow: '0px 1px 2px rgba(0, 0, 0, 0.30)',
  },
  brand,
};

export function useAppTheme(): AppTheme {
  return useTheme<AppTheme>();
}
