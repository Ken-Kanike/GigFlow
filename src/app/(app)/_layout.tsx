import { Stack, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Snackbar, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from 'zustand';

import { authStore, tasksStore } from '@/core/di/container';
import { useIsOffline } from '@/core/network/use-is-offline';
import { layout, spacing } from '@/core/theme/theme';
import { BrandMark, GlassBackground, GlassIconButton } from '@/core/ui/glass-background';
import { OfflineBanner } from '@/core/ui/offline-banner';
import { useSnackbarStore } from '@/core/ui/snackbar-store';

export const unstable_settings = {
  anchor: 'index',
};

export default function AppLayout() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const userId = useStore(authStore, (state) => state.user?.id);
  const message = useSnackbarStore((state) => state.message);
  const dismiss = useSnackbarStore((state) => state.dismiss);
  const isOffline = useIsOffline();

  useEffect(() => {
    if (!userId) return;
    return tasksStore.getState().start(userId);
  }, [userId]);

  return (
    <GlassBackground>
      <View style={styles.container}>
        <Stack
          screenOptions={{
            contentStyle: { backgroundColor: 'transparent' },
            header: ({ options, back, navigation }) => (
              <View style={{ paddingTop: insets.top }}>
                <View style={styles.headerOuter}>
                  <View style={styles.headerInner}>
                    <View style={styles.headerLeft}>
                      {back ? (
                        <GlassIconButton
                          icon="chevron-left"
                          accessibilityLabel="Back"
                          accent
                          onPress={navigation.goBack}
                        />
                      ) : (
                        <BrandMark size={36} />
                      )}
                      <Text variant="headlineSmall" numberOfLines={1} style={styles.headerTitle}>
                        {options.title ?? ''}
                      </Text>
                    </View>
                    {options.headerRight ? options.headerRight({ canGoBack: Boolean(back) }) : null}
                  </View>
                </View>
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
                <GlassIconButton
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
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerOuter: {
    alignItems: 'center',
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.md,
  },
  headerInner: {
    width: '100%',
    maxWidth: layout.maxWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headerTitle: {
    flex: 1,
  },
});
