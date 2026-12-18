import { Stack } from 'expo-router';

import { GlassBackground } from '@/core/ui/glass-background';

export const unstable_settings = {
  anchor: 'sign-in',
};

export default function AuthLayout() {
  return (
    <GlassBackground>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: 'transparent' },
        }}
      >
        <Stack.Screen name="sign-in" options={{ title: 'Sign in' }} />
        <Stack.Screen name="sign-up" options={{ title: 'Create account' }} />
      </Stack>
    </GlassBackground>
  );
}
