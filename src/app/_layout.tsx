import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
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
  const isDark = appearanceMode === 'dark' || (appearanceMode === 'system' && scheme === 'dark');
  const theme = isDark ? darkTheme : lightTheme;

  useEffect(() => authStore.getState().start(), []);
  useEffect(() => {
    void useAppearanceStore.getState().load();
  }, []);
  useEffect(() => {
    if (status !== 'loading' && appearanceLoaded) {
      void SplashScreen.hideAsync();
    }
  }, [status, appearanceLoaded]);

  if (status === 'loading' || !appearanceLoaded) return null;

  return (
    <PaperProvider theme={theme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Protected guard={status === 'signedIn'}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
        <Stack.Protected guard={status === 'signedOut'}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
      </Stack>
    </PaperProvider>
  );
}
