import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Icon, SegmentedButtons, Text } from 'react-native-paper';

import { toAppError } from '@/core/errors/app-error';
import { APPEARANCE_MODES, type AppearanceMode } from '@/core/theme/appearance-store';
import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';
import { GlassCard } from '@/core/ui/glass-background';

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
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
        <GlassCard featured style={styles.card}>
          <Text variant="labelLarge" style={{ color: theme.colors.onSurfaceVariant }}>
            Account
          </Text>
          <View style={styles.accountRow}>
            <View
              style={[
                styles.avatarCircle,
                {
                  backgroundColor: theme.colors.primaryContainer,
                  borderColor: theme.glass.borderStrong,
                },
              ]}
            >
              <Icon source="account-outline" size={22} color={theme.colors.primary} />
            </View>
            <Text variant="bodyLarge" style={styles.emailText}>
              {email}
            </Text>
          </View>
        </GlassCard>

        <GlassCard style={styles.card}>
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
        </GlassCard>

        <GlassCard style={styles.signOutCard}>
          <Button
            mode="text"
            onPress={() => void handleSignOut()}
            loading={signingOut}
            disabled={signingOut}
            contentStyle={styles.buttonContent}
            style={styles.signOutButton}
          >
            Sign out
          </Button>
        </GlassCard>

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
  card: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emailText: {
    flex: 1,
  },
  signOutCard: {
    padding: spacing.xs,
  },
  buttonContent: {
    minHeight: layout.minTouchTarget,
  },
  signOutButton: {
    borderRadius: radius.input,
  },
  version: {
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});
