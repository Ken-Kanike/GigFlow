import { type ReactNode, type RefObject, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput, type TextInputProps } from 'react-native-paper';

import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';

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
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.container}>
          <View style={styles.header}>
            <Text variant="displaySmall" style={{ color: theme.colors.primary }}>
              GigFlow
            </Text>
            <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant }}>
              Plan your gigs. Finish on time.
            </Text>
            <Text variant="titleLarge" style={styles.screenTitle}>
              {title}
            </Text>
          </View>

          <View style={styles.fields}>{children}</View>

          {submitError ? (
            <Text
              variant="bodyMedium"
              accessibilityRole="alert"
              style={[styles.submitError, { color: theme.colors.error }]}
            >
              {submitError}
            </Text>
          ) : null}

          <Button
            mode="contained"
            onPress={onSubmit}
            loading={submitting}
            disabled={submitting}
            contentStyle={styles.buttonContent}
            style={styles.submitButton}
          >
            {submitLabel}
          </Button>

          <Button
            mode="text"
            onPress={onSwitch}
            disabled={submitting}
            contentStyle={styles.buttonContent}
          >
            {switchLabel}
          </Button>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  const [hidden, setHidden] = useState(true);
  const resolvedLabel = accessibilityLabel ?? (typeof label === 'string' ? label : undefined);

  return (
    <View>
      <TextInput
        ref={(node: AuthFieldHandle | null) => {
          if (inputRef) {
            inputRef.current = node;
          }
        }}
        label={label}
        accessibilityLabel={resolvedLabel}
        mode="outlined"
        outlineStyle={{ borderRadius: radius.input }}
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
    gap: spacing.md,
  },
  header: {
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  screenTitle: {
    marginTop: spacing.md,
  },
  fields: {
    gap: spacing.md,
  },
  submitError: {
    marginTop: spacing.xs,
  },
  submitButton: {
    borderRadius: radius.input,
    marginTop: spacing.xs,
  },
  buttonContent: {
    minHeight: layout.minTouchTarget,
  },
});
