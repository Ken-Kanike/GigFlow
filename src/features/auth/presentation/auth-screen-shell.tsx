import { type ReactNode, type RefObject, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput, type TextInputProps } from 'react-native-paper';

import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';
import { BrandMark, GlassBackground, GlassCard, GradientButton } from '@/core/ui/glass-background';

interface AuthScreenShellProps {
  title: string;
  submitLabel: string;
  submitError: string | null;
  submitting: boolean;
  onSubmit: () => void;
  switchLabel: string;
  onSwitch: () => void;
  children: ReactNode;
}

export function AuthScreenShell({
  title,
  submitLabel,
  submitError,
  submitting,
  onSubmit,
  switchLabel,
  onSwitch,
  children,
}: AuthScreenShellProps) {
  const theme = useAppTheme();

  return (
    <GlassBackground>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.container}>
            <View style={styles.brandBlock}>
              <BrandMark size={84} />
              <Text variant="displaySmall" style={styles.brandTitle}>
                GigFlow
              </Text>
              <Text
                variant="bodyLarge"
                style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}
              >
                Plan your gigs. Finish on time.
              </Text>
            </View>

            <GlassCard featured style={styles.card}>
              <Text variant="titleLarge">{title}</Text>

              <View style={styles.fields}>{children}</View>

              {submitError ? (
                <Text
                  variant="bodyMedium"
                  accessibilityRole="alert"
                  style={{ color: theme.colors.error }}
                >
                  {submitError}
                </Text>
              ) : null}

              <GradientButton
                label={submitLabel}
                onPress={onSubmit}
                loading={submitting}
                disabled={submitting}
              />

              <Button
                mode="text"
                onPress={onSwitch}
                disabled={submitting}
                contentStyle={styles.buttonContent}
              >
                {switchLabel}
              </Button>
            </GlassCard>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </GlassBackground>
  );
}

export interface AuthFieldHandle {
  focus: () => void;
}

interface AuthTextFieldProps extends Omit<TextInputProps, 'mode' | 'outlineStyle' | 'error'> {
  inputRef?: RefObject<AuthFieldHandle | null>;
  errorMessage?: string;
  isPassword?: boolean;
}

export function AuthTextField({
  inputRef,
  errorMessage,
  isPassword = false,
  accessibilityLabel,
  label,
  ...props
}: AuthTextFieldProps) {
  const theme = useAppTheme();
  const [hidden, setHidden] = useState(true);
  const resolvedLabel = accessibilityLabel ?? (typeof label === 'string' ? label : undefined);

  return (
    <View style={styles.fieldWrapper}>
      {typeof label === 'string' ? (
        <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          {label}
        </Text>
      ) : null}
      <TextInput
        ref={(node: AuthFieldHandle | null) => {
          if (inputRef) {
            inputRef.current = node;
          }
        }}
        placeholder={typeof label === 'string' ? label : undefined}
        placeholderTextColor={theme.colors.onSurfaceVariant}
        accessibilityLabel={resolvedLabel}
        mode="outlined"
        outlineColor={theme.glass.border}
        activeOutlineColor={theme.colors.primary}
        outlineStyle={{ borderRadius: radius.input }}
        style={{ backgroundColor: theme.glass.inputBg }}
        error={Boolean(errorMessage)}
        secureTextEntry={isPassword && hidden}
        right={
          isPassword ? (
            <TextInput.Icon
              icon={hidden ? 'eye-outline' : 'eye-off-outline'}
              accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
              onPress={() => setHidden((prev) => !prev)}
            />
          ) : undefined
        }
        {...props}
      />
      {errorMessage ? (
        <HelperText type="error" visible padding="none">
          {errorMessage}
        </HelperText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.xl,
  },
  container: {
    width: '100%',
    maxWidth: layout.maxWidth,
    gap: spacing.xl,
  },
  brandBlock: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  brandTitle: {
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  subtitle: {
    textAlign: 'center',
  },
  card: {
    padding: spacing.xl,
    gap: spacing.md,
  },
  fields: {
    gap: spacing.md,
  },
  fieldWrapper: {
    gap: spacing.xs,
  },
  buttonContent: {
    minHeight: layout.minTouchTarget,
  },
});
