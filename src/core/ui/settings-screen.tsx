import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Divider, SegmentedButtons, Text } from 'react-native-paper';

import { toAppError } from '@/core/errors/app-error';
import { APPEARANCE_MODES, type AppearanceMode } from '@/core/theme/appearance-store';
import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';

const APPEARANCE_LABELS: Record<AppearanceMode, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
};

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
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.container}>
        <View style={styles.section}>
          <Text variant="labelLarge" style={{ color: theme.colors.onSurfaceVariant }}>
            Account
          </Text>
          <Text variant="bodyLarge">{email}</Text>
        </View>

        <Divider />

        <View style={styles.section}>
          <Text variant="labelLarge" style={{ color: theme.colors.onSurfaceVariant }}>
            Appearance
          </Text>
          <SegmentedButtons
            value={appearance}
            onValueChange={(value) => void onChangeAppearance(value as AppearanceMode)}
            buttons={APPEARANCE_MODES.map((mode) => ({
              value: mode,
              label: APPEARANCE_LABELS[mode],
            }))}
          />
        </View>

        <Divider />

        <Button
          mode="outlined"
          onPress={() => void handleSignOut()}
          loading={signingOut}
          disabled={signingOut}
          contentStyle={styles.buttonContent}
          style={styles.signOutButton}
        >
          Sign out
        </Button>

        <Text
          variant="bodySmall"
          style={[styles.version, { color: theme.colors.onSurfaceVariant }]}
        >
          Version {appVersion}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
  container: {
    width: '100%',
    maxWidth: layout.maxWidth,
    gap: spacing.lg,
  },
  section: {
    gap: spacing.sm,
  },
  buttonContent: {
    minHeight: layout.minTouchTarget,
  },
  signOutButton: {
    borderRadius: radius.input,
  },
  version: {
    textAlign: 'center',
    marginTop: spacing.md,
  },
});
