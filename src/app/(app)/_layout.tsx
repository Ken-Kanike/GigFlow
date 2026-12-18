import { Stack, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Appbar, IconButton, Snackbar } from 'react-native-paper';
import { useStore } from 'zustand';

import { authStore, tasksStore } from '@/core/di/container';
import { useIsOffline } from '@/core/network/use-is-offline';
import { useAppTheme } from '@/core/theme/theme';
import { OfflineBanner } from '@/core/ui/offline-banner';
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
  const isOffline = useIsOffline();

  useEffect(() => {
    if (!userId) return;
    return tasksStore.getState().start(userId);
  }, [userId]);

  return (
    <View style={styles.container}>
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: theme.colors.background },
          header: ({ options, back, navigation }) => (
            <View>
              <Appbar.Header style={{ backgroundColor: theme.colors.surface }}>
                {back ? (
                  <Appbar.BackAction onPress={navigation.goBack} accessibilityLabel="Back" />
                ) : null}
                <Appbar.Content title={options.title ?? ''} />
                {options.headerRight ? options.headerRight({ canGoBack: Boolean(back) }) : null}
              </Appbar.Header>
              <OfflineBanner visible={isOffline} />
            </View>
          ),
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
