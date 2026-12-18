import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { Snackbar } from 'react-native-paper';
import { useStore } from 'zustand';

import { aiSettingsStore, assistantStore, authStore, tasksStore } from '@/core/di/container';
import { useIsOffline } from '@/core/network/use-is-offline';
import { radius, spacing } from '@/core/theme/theme';
import { AppHeader } from '@/core/ui/app-header';
import { OfflineBanner } from '@/core/ui/offline-banner';
import { AppBackground } from '@/core/ui/primitives';
import { useSnackbarStore } from '@/core/ui/snackbar-store';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function AppLayout() {
  const userId = useStore(authStore, (state) => state.user?.id);
  const message = useSnackbarStore((state) => state.message);
  const messageId = useSnackbarStore((state) => state.id);
  const dismiss = useSnackbarStore((state) => state.dismiss);
  const isOffline = useIsOffline();

  useEffect(() => {
    if (!userId) return;
    const stopTasks = tasksStore.getState().start(userId);
    void aiSettingsStore.getState().load(userId);
    return () => {
      assistantStore.getState().reset();
      aiSettingsStore.getState().close();
      stopTasks();
    };
  }, [userId]);

  return (
    <AppBackground>
      <Stack
        screenOptions={{
          header: ({ options, navigation }) => (
            <>
              <AppHeader title={options.title ?? ''} onBack={navigation.goBack} />
              <OfflineBanner visible={isOffline} />
            </>
          ),
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="task/new" options={{ title: 'New task' }} />
        <Stack.Screen name="task/[id]" options={{ title: 'Edit task' }} />
        <Stack.Screen name="profile" options={{ title: 'Profile' }} />
        <Stack.Screen name="assistant-setup" options={{ title: 'AI keys' }} />
      </Stack>

      <Snackbar
        key={messageId}
        visible={Boolean(message)}
        onDismiss={dismiss}
        duration={3000}
        wrapperStyle={styles.snackbarWrapper}
        style={styles.snackbar}
      >
        {message ?? ''}
      </Snackbar>
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  snackbarWrapper: {
    bottom: 72,
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  snackbar: {
    width: '100%',
    maxWidth: 420,
    marginHorizontal: 0,
    borderRadius: radius.control,
  },
});
