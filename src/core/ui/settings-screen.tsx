import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Icon, Text } from 'react-native-paper';

import { toAppError } from '@/core/errors/app-error';
import type { AppearanceMode } from '@/core/theme/appearance-store';
import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';

import { Card, HeroArt } from './primitives';
import { SegmentedControl, type SegmentOption } from './segmented-control';

const APPEARANCE_OPTIONS: SegmentOption<AppearanceMode>[] = [
  { value: 'system', label: 'System', icon: 'theme-light-dark' },
  { value: 'light', label: 'Light', icon: 'white-balance-sunny' },
  { value: 'dark', label: 'Dark', icon: 'weather-night' },
];

interface SettingsScreenProps {
  email: string;
  appearance: AppearanceMode;
  appVersion: string;
  onChangeAppearance: (mode: AppearanceMode) => Promise<void>;
  onSignOut: () => Promise<void>;
  onError: (message: string) => void;
}

export function SettingsScreen({
  email,
  appearance,
  appVersion,
  onChangeAppearance,
  onSignOut,
  onError,
}: SettingsScreenProps) {
  const theme = useAppTheme();
  const [signingOut, setSigningOut] = useState(false);
  const muted = { color: theme.colors.onSurfaceVariant };

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await onSignOut();
    } catch (error) {
      onError(toAppError(error).message);
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
        <Card style={styles.profile}>
          <View style={styles.avatar}>
            <HeroArt />
            <Text variant="titleLarge" style={{ color: theme.brand.onGradient }}>
              {email.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.flex}>
            <Text variant="bodySmall" style={muted}>
              Signed in as
            </Text>
            <Text variant="titleSmall">{email}</Text>
          </View>
        </Card>

        <View style={styles.section}>
          <Text variant="titleSmall" style={muted}>
            Appearance
          </Text>
          <SegmentedControl
            accessibilityLabel="Appearance"
            options={APPEARANCE_OPTIONS}
            value={appearance}
            onChange={(mode) => void onChangeAppearance(mode)}
          />
        </View>

        <View style={styles.section}>
          <Text variant="titleSmall" style={muted}>
            Account
          </Text>
          <Card style={styles.clip}>
            <Pressable
              accessibilityRole="button"
              aria-busy={signingOut}
              disabled={signingOut}
              onPress={() => void handleSignOut()}
              style={({ pressed }) => [
                styles.row,
                pressed && { backgroundColor: theme.surfaces.pressed },
              ]}
            >
              {signingOut ? (
                <ActivityIndicator size={22} color={theme.colors.error} />
              ) : (
                <Icon source="logout" size={22} color={theme.colors.error} />
              )}
              <Text variant="titleMedium" style={[styles.flex, { color: theme.colors.error }]}>
                Sign out
              </Text>
            </Pressable>
          </Card>
        </View>

        <Text variant="bodySmall" style={[styles.version, muted]}>
          Version {appVersion}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
  },
  container: {
    width: '100%',
    maxWidth: layout.maxWidth - 2 * layout.screenPadding,
    gap: spacing.xl,
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    gap: spacing.sm,
  },
  clip: {
    overflow: 'hidden',
    borderRadius: radius.card,
  },
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  version: {
    textAlign: 'center',
  },
});
