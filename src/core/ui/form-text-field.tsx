import { type ReactNode, type RefObject, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Icon, Text, TextInput, type TextInputProps } from 'react-native-paper';

import { radius, spacing, useAppTheme } from '@/core/theme/theme';

export interface TextFieldHandle {
  focus: () => void;
}

interface FieldFrameProps {
  label: string;
  hint?: string;
  errorMessage?: string;
  children: ReactNode;
}

/** Label above a field, and its error message below it. */
export function FieldFrame({ label, hint, errorMessage, children }: FieldFrameProps) {
  const theme = useAppTheme();

  return (
    <View style={styles.frame}>
      <View style={styles.labelRow}>
        <Text variant="titleSmall">{label}</Text>
        {hint ? (
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {hint}
          </Text>
        ) : null}
      </View>
      {children}
      {errorMessage ? (
        <View style={styles.errorRow}>
          <Icon source="alert-circle-outline" size={16} color={theme.colors.error} />
          <Text
            variant="bodySmall"
            aria-live="polite"
            style={[styles.errorText, { color: theme.colors.error }]}
          >
            {errorMessage}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

interface FormTextFieldProps extends Omit<
  TextInputProps,
  'mode' | 'outlineStyle' | 'error' | 'label' | 'left' | 'right'
> {
  label: string;
  hint?: string;
  icon?: string;
  inputRef?: RefObject<TextFieldHandle | null>;
  errorMessage?: string;
  isPassword?: boolean;
}

export function FormTextField({
  label,
  hint,
  icon,
  inputRef,
  errorMessage,
  isPassword = false,
  style,
  ...props
}: FormTextFieldProps) {
  const theme = useAppTheme();
  const [hidden, setHidden] = useState(true);

  return (
    <FieldFrame label={label} hint={hint} errorMessage={errorMessage}>
      <TextInput
        ref={(node: TextFieldHandle | null) => {
          if (inputRef) inputRef.current = node;
        }}
        accessibilityLabel={label}
        mode="outlined"
        outlineColor={theme.surfaces.border}
        activeOutlineColor={theme.colors.primary}
        outlineStyle={styles.outline}
        placeholderTextColor={theme.colors.onSurfaceVariant}
        style={[{ backgroundColor: theme.surfaces.card }, style]}
        error={Boolean(errorMessage)}
        secureTextEntry={isPassword && hidden}
        left={
          icon ? (
            <TextInput.Icon
              icon={icon}
              color={theme.colors.onSurfaceVariant}
              aria-hidden
              tabIndex={-1}
            />
          ) : undefined
        }
        right={
          isPassword ? (
            <TextInput.Icon
              icon={hidden ? 'eye-outline' : 'eye-off-outline'}
              color={theme.colors.onSurfaceVariant}
              accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
              onPress={() => setHidden((prev) => !prev)}
            />
          ) : undefined
        }
        {...props}
      />
    </FieldFrame>
  );
}

const styles = StyleSheet.create({
  frame: {
    gap: spacing.sm,
  },
  labelRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  outline: {
    borderRadius: radius.input,
  },
  errorRow: {
    flexDirection: 'row',
    gap: spacing.xs + 2,
  },
  errorText: {
    flex: 1,
  },
});
