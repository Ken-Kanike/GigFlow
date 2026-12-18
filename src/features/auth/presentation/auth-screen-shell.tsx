import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';
import { AppBackground, GradientButton } from '@/core/ui/primitives';

import { BrandPanel } from './brand-panel';

interface AuthScreenShellProps {
  title: string;
  subtitle: string;
  submitLabel: string;
  submitError: string | null;
  submitting: boolean;
  onSubmit: () => void;
  switchPrompt: string;
  switchLabel: string;
  onSwitch: () => void;
  children: ReactNode;
}

export function AuthScreenShell({
  title,
  subtitle,
  submitLabel,
  submitError,
  submitting,
  onSubmit,
  switchPrompt,
  switchLabel,
  onSwitch,
  children,
}: AuthScreenShellProps) {
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const wide = width >= layout.wideBreakpoint;
  const muted = { color: theme.colors.onSurfaceVariant };
  const sheetColors = {
    backgroundColor: theme.colors.background,
    paddingBottom: insets.bottom + spacing.xl,
  };

  return (
    <AppBackground>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={[styles.flex, wide && styles.row]}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {wide ? <BrandPanel wide /> : null}
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[styles.scrollContent, wide && styles.centered]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {wide ? null : <BrandPanel />}
          <View style={[styles.sheet, !wide && styles.sheetOverlap, sheetColors]}>
            <View style={styles.form}>
              <View style={styles.heading}>
                <Text variant="headlineMedium" accessibilityRole="header">
                  {title}
                </Text>
                <Text variant="bodyMedium" style={muted}>
                  {subtitle}
                </Text>
              </View>

              {children}

              {submitError ? <SubmitError message={submitError} /> : null}

              <GradientButton
                label={submitLabel}
                onPress={onSubmit}
                loading={submitting}
                disabled={submitting}
                style={styles.submit}
              />

              <View style={styles.switchRow}>
                <Text variant="bodyMedium" style={muted}>
                  {switchPrompt}
                </Text>
                <Button
                  mode="text"
                  compact
                  onPress={onSwitch}
                  disabled={submitting}
                  contentStyle={styles.switchButton}
                >
                  {switchLabel}
                </Button>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </AppBackground>
  );
}

function SubmitError({ message }: { message: string }) {
  const { colors } = useAppTheme();
  return (
    <View
      accessibilityRole="alert"
      style={[styles.error, { backgroundColor: colors.errorContainer }]}
    >
      <Icon source="alert-circle" size={20} color={colors.onErrorContainer} />
      <Text variant="bodyMedium" style={[styles.flex, { color: colors.onErrorContainer }]}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
  },
  scrollContent: {
    flexGrow: 1,
  },
  centered: {
    justifyContent: 'center',
  },
  sheet: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
  },
  sheetOverlap: {
    flexGrow: 1,
    marginTop: -radius.hero,
    borderTopLeftRadius: radius.hero,
    borderTopRightRadius: radius.hero,
  },
  form: {
    width: '100%',
    maxWidth: layout.formMaxWidth,
    gap: spacing.lg,
  },
  heading: {
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  error: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.control,
  },
  submit: {
    minHeight: 52,
    marginTop: spacing.xs,
  },
  switchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchButton: {
    minHeight: layout.minTouchTarget,
  },
});
