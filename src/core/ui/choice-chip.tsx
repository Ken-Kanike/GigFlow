import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { radius, spacing, useAppTheme } from '@/core/theme/theme';

interface ChoiceChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  dotColor?: string;
  disabled?: boolean;
  /** Use "button" for a chip that starts an action instead of choosing a value. */
  role?: 'radio' | 'button';
}

export function ChoiceChip({
  label,
  selected,
  onPress,
  dotColor,
  disabled = false,
  role = 'radio',
}: ChoiceChipProps) {
  const theme = useAppTheme();

  return (
    <Pressable
      accessibilityRole={role}
      aria-checked={role === 'radio' ? selected : undefined}
      aria-disabled={disabled}
      disabled={disabled}
      hitSlop={spacing.xs}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected
            ? theme.colors.primaryContainer
            : pressed
              ? theme.surfaces.pressed
              : theme.surfaces.card,
          borderColor: selected ? theme.colors.primary : theme.surfaces.border,
          opacity: disabled ? 0.6 : 1,
        },
      ]}
    >
      {dotColor ? <View style={[styles.dot, { backgroundColor: dotColor }]} /> : null}
      <Text
        variant="labelLarge"
        style={{
          color: selected ? theme.colors.onPrimaryContainer : theme.colors.onSurfaceVariant,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md + 2,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
