import { Stack, useRouter } from 'expo-router';
import { IconButton } from 'react-native-paper';

import { useAppTheme } from '@/core/theme/theme';

export const unstable_settings = {
  initialRouteName: 'index',
};

export default function AppLayout() {
  const theme = useAppTheme();
  const router = useRouter();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.onSurface,
        headerTitleStyle: { color: theme.colors.onSurface },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'My tasks',
          headerRight: () => (
            <IconButton
              icon="cog-outline"
              accessibilityLabel="Settings"
              onPress={() => router.push('/settings')}
            />
          ),
        }}
      />
      <Stack.Screen name="task/new" options={{ title: 'New task' }} />
      <Stack.Screen name="task/[id]" options={{ title: 'Edit task' }} />
      <Stack.Screen name="settings" options={{ title: 'Settings' }} />
    </Stack>
  );
}
