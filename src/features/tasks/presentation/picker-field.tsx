import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';

interface PickerFieldProps {
  icon: string;
  accessibilityLabel: string;
  valueText: string;
  hasValue: boolean;
  onPress: () => void;
  onClear?: () => void;
  clearLabel?: string;
  hasError?: boolean;
  disabled?: boolean;
}

export function PickerField({
  icon,
  accessibilityLabel,
  valueText,
  hasValue,
  onPress,
  onClear,
  clearLabel,
  hasError = false,
  disabled = false,
}: PickerFieldProps) {
  const theme = useAppTheme();
  const muted = theme.colors.onSurfaceVariant;
  const showClear = Boolean(onClear) && hasValue;

  return (
    <View
      style={[
        styles.field,
        {
          backgroundColor: theme.surfaces.card,
          borderColor: hasError ? theme.colors.error : theme.surfaces.border,
          opacity: disabled ? 0.6 : 1,
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        aria-disabled={disabled}
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.main,
          showClear && styles.besideClear,
          { backgroundColor: pressed ? theme.surfaces.pressed : 'transparent' },
        ]}
      >
        {/* Beside the clear button, a time needs the width of the icon on small phones. */}
        {showClear ? null : <Icon source={icon} size={22} color={muted} />}
        <Text
          variant="bodyLarge"
          numberOfLines={1}
          style={[styles.value, { color: hasValue ? theme.colors.onSurface : muted }]}
        >
          {valueText}
        </Text>
        {showClear ? null : <Icon source="chevron-down" size={22} color={muted} />}
      </Pressable>
      {showClear ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={clearLabel ?? 'Clear'}
          aria-disabled={disabled}
          disabled={disabled}
          onPress={onClear}
          style={styles.clear}
        >
          <Icon source="close" size={20} color={muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.input,
    overflow: 'hidden',
  },
  main: {
    flex: 1,
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  besideClear: {
    paddingRight: 0,
  },
  value: {
    flex: 1,
  },
  clear: {
    width: layout.minTouchTarget,
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
