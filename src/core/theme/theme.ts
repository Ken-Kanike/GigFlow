import { MD3DarkTheme, MD3LightTheme, type MD3Theme, useTheme } from 'react-native-paper';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  card: 12,
  input: 12,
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

export interface AppTheme extends MD3Theme {
  priorityColors: {
    high: PriorityColorPair;
    medium: PriorityColorPair;
    low: PriorityColorPair;
  };
}

export const lightTheme: AppTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#0B6B5D',
    onPrimary: '#FFFFFF',
    primaryContainer: '#C9EFE6',
    onPrimaryContainer: '#00201A',
    secondary: '#4A635E',
    onSecondary: '#FFFFFF',
    secondaryContainer: '#C9EFE6',
    onSecondaryContainer: '#00201A',
    tertiary: '#2F5D8A',
    onTertiary: '#FFFFFF',
    tertiaryContainer: '#DFEBF7',
    onTertiaryContainer: '#0E2842',
    background: '#F6F8F7',
    onBackground: '#18201E',
    surface: '#FFFFFF',
    surfaceVariant: '#E3EAE7',
    onSurface: '#18201E',
    onSurfaceVariant: '#4B5754',
    outline: '#74817D',
    outlineVariant: '#C3CECA',
    error: '#B3261E',
    onError: '#FFFFFF',
    errorContainer: '#FBE3E0',
    onErrorContainer: '#410E0B',
    inverseSurface: '#2D3533',
    inverseOnSurface: '#EFF2F0',
    inversePrimary: '#7FD8C6',
    elevation: {
      level0: 'transparent',
      level1: '#F0F5F3',
      level2: '#EAF1EE',
      level3: '#E4ECE9',
      level4: '#E1EAE7',
      level5: '#DCE6E2',
    },
  },
  priorityColors: {
    high: { text: '#9C1C14', container: '#FBE3E0' },
    medium: { text: '#7A4B00', container: '#FCEBCB' },
    low: { text: '#2F5D8A', container: '#DFEBF7' },
  },
};

export const darkTheme: AppTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#7FD8C6',
    onPrimary: '#00382F',
    primaryContainer: '#00513F',
    onPrimaryContainer: '#C9EFE6',
    secondary: '#B1CCC5',
    onSecondary: '#1C3530',
    secondaryContainer: '#00513F',
    onSecondaryContainer: '#C9EFE6',
    tertiary: '#A9CBEE',
    onTertiary: '#0E2842',
    tertiaryContainer: '#1D3A57',
    onTertiaryContainer: '#DFEBF7',
    background: '#101413',
    onBackground: '#E1E5E3',
    surface: '#181D1B',
    surfaceVariant: '#2A3330',
    onSurface: '#E1E5E3',
    onSurfaceVariant: '#BAC6C2',
    outline: '#87938F',
    outlineVariant: '#3D4744',
    error: '#F2B8B5',
    onError: '#601410',
    errorContainer: '#5C1A15',
    onErrorContainer: '#FFB4AB',
    inverseSurface: '#E1E5E3',
    inverseOnSurface: '#18201E',
    inversePrimary: '#0B6B5D',
    elevation: {
      level0: 'transparent',
      level1: '#1E2523',
      level2: '#222A27',
      level3: '#26302C',
      level4: '#28322E',
      level5: '#2B3632',
    },
  },
  priorityColors: {
    high: { text: '#FFB4AB', container: '#5C1A15' },
    medium: { text: '#F5C46B', container: '#4A3000' },
    low: { text: '#A9CBEE', container: '#1D3A57' },
  },
};

export function useAppTheme(): AppTheme {
  return useTheme<AppTheme>();
}
