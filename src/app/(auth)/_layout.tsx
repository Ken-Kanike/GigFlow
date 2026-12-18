import { Stack } from 'expo-router';

import { AppBackground } from '@/core/ui/primitives';

export const unstable_settings = {
  anchor: 'sign-in',
};

export default function AuthLayout() {
  return (
    <AppBackground>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="sign-in" options={{ title: 'Sign in' }} />
        <Stack.Screen name="sign-up" options={{ title: 'Create account' }} />
      </Stack>
    </AppBackground>
  );
}
