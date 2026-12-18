import { Stack, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { IconButton, Snackbar } from 'react-native-paper';
import { useStore } from 'zustand';

import { authStore, tasksStore } from '@/core/di/container';
import { useAppTheme } from '@/core/theme/theme';
import { useSnackbarStore } from '@/core/ui/snackbar-store';

export const unstable_settings = {
  anchor: 'index',
};

export default function AppLayout() {
  const theme = useAppTheme();
  const router = useRouter();
  const userId = useStore(authStore, (state) => state.user?.id);
  const message = useSnackbarStore((state) => state.message);
  const dismiss = useSnackbarStore((state) => state.dismiss);

  useEffect(() => {
    if (!userId) return;
    return tasksStore.getState().start(userId);
  }, [userId]);

  return (
    <View style={styles.container}>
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

      <Snackbar visible={Boolean(message)} onDismiss={dismiss} duration={3000}>
        {message ?? ''}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
