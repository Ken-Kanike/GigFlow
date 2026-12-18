import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { toAppError } from '@/core/errors/app-error';
import type { AppearanceMode } from '@/core/theme/appearance-store';
import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';

import { Avatar } from './avatar';
import { Card } from './primitives';
import { SettingsRow } from './settings-row';
import { SegmentedControl, type SegmentOption } from './segmented-control';

const APPEARANCE_OPTIONS: SegmentOption<AppearanceMode>[] = [
  { value: 'system', label: 'System', icon: 'theme-light-dark' },
  { value: 'light', label: 'Light', icon: 'white-balance-sunny' },
  { value: 'dark', label: 'Dark', icon: 'weather-night' },
];

interface SettingsScreenProps {
  name: string;
  email: string;
  assistantStatus: string;
  appearance: AppearanceMode;
  appVersion: string;
  onChangeAppearance: (mode: AppearanceMode) => Promise<void>;
  onSignOut: () => Promise<void>;
  onOpenProfile: () => void;
  onOpenAssistantSetup: () => void;
  onError: (message: string) => void;
}

export function SettingsScreen({
  name,
  email,
  assistantStatus,
  appearance,
  appVersion,
  onChangeAppearance,
  onSignOut,
  onOpenProfile,
  onOpenAssistantSetup,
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
        <Card style={styles.clip}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit profile"
            onPress={onOpenProfile}
            style={({ pressed }) => [
              styles.profile,
              pressed && { backgroundColor: theme.surfaces.pressed },
            ]}
          >
            <Avatar label={name || email} />
            <View style={styles.flex}>
              {name ? (
                <>
                  <Text variant="titleMedium" numberOfLines={1}>
                    {name}
                  </Text>
                  <Text variant="bodySmall" style={muted} numberOfLines={1} ellipsizeMode="middle">
                    {email}
                  </Text>
                </>
              ) : (
                <Text variant="titleSmall" numberOfLines={1} ellipsizeMode="middle">
                  {email}
                </Text>
              )}
            </View>
            <Icon source="chevron-right" size={22} color={theme.colors.onSurfaceVariant} />
          </Pressable>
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
            AI assistant
          </Text>
          <Card style={styles.clip}>
            <SettingsRow
              icon="robot-outline"
              title="AI keys"
              subtitle={assistantStatus}
              showChevron
              onPress={onOpenAssistantSetup}
            />
          </Card>
        </View>

        <View style={styles.section}>
          <Text variant="titleSmall" style={muted}>
            Account
          </Text>
          <Card style={styles.clip}>
            <SettingsRow
              icon="logout"
              title="Sign out"
              tone="danger"
              busy={signingOut}
              onPress={() => void handleSignOut()}
            />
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
  section: {
    gap: spacing.sm,
  },
  clip: {
    overflow: 'hidden',
    borderRadius: radius.card,
  },
  version: {
    textAlign: 'center',
  },
});
