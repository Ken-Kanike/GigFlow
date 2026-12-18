import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, useColorScheme } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { enGB, registerTranslation } from 'react-native-paper-dates';
import { useStore } from 'zustand';

import { authStore } from '@/core/di/container';
import { useAppearanceStore } from '@/core/theme/appearance-store';
import { darkTheme, lightTheme } from '@/core/theme/theme';

registerTranslation('en-GB', enGB);
void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const status = useStore(authStore, (state) => state.status);
  const appearanceMode = useAppearanceStore((state) => state.mode);
  const appearanceLoaded = useAppearanceStore((state) => state.loaded);
  const scheme = useColorScheme();
  const [fontsLoaded, fontError] = useFonts({
    Poppins_400Regular: require('../../assets/fonts/Poppins-Regular.ttf'),
    Poppins_500Medium: require('../../assets/fonts/Poppins-Medium.ttf'),
    Poppins_600SemiBold: require('../../assets/fonts/Poppins-SemiBold.ttf'),
    Poppins_700Bold: require('../../assets/fonts/Poppins-Bold.ttf'),
  });

  const isDark = appearanceMode === 'dark' || (appearanceMode === 'system' && scheme === 'dark');
  const theme = isDark ? darkTheme : lightTheme;
  const fontsReady = fontsLoaded || Boolean(fontError);
  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      primary: theme.colors.primary,
      background: 'transparent',
      card: 'transparent',
      text: theme.colors.onSurface,
      border: 'transparent',
    },
  };

  useEffect(() => authStore.getState().start(), []);
  useEffect(() => {
    void useAppearanceStore.getState().load();
  }, []);
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    }
  }, [isDark]);
  useEffect(() => {
    if (status !== 'loading' && appearanceLoaded && fontsReady) {
      void SplashScreen.hideAsync();
    }
  }, [status, appearanceLoaded, fontsReady]);

  if (status === 'loading' || !appearanceLoaded || !fontsReady) return null;

  return (
    <PaperProvider theme={theme}>
      <ThemeProvider value={navTheme}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: 'transparent' },
          }}
        >
          <Stack.Protected guard={status === 'signedIn'}>
            <Stack.Screen name="(app)" />
          </Stack.Protected>
          <Stack.Protected guard={status === 'signedOut'}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
        </Stack>
      </ThemeProvider>
    </PaperProvider>
  );
}
