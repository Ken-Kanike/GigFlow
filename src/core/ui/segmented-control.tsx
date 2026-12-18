import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  icon?: string;
  iconColor?: string;
  count?: number;
}

interface SegmentedControlProps<T extends string> {
  accessibilityLabel: string;
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}

export function SegmentedControl<T extends string>({
  accessibilityLabel,
  options,
  value,
  onChange,
  disabled = false,
}: SegmentedControlProps<T>) {
  const theme = useAppTheme();

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.track,
        {
          backgroundColor: theme.surfaces.inset,
          borderColor: theme.surfaces.border,
          opacity: disabled ? 0.6 : 1,
        },
      ]}
    >
      {options.map((option) => {
        const selected = option.value === value;
        const color = selected ? theme.colors.onSurface : theme.colors.onSurfaceVariant;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            aria-checked={selected}
            aria-disabled={disabled}
            disabled={disabled}
            onPress={() => onChange(option.value)}
            style={[
              styles.segment,
              selected && {
                backgroundColor: theme.surfaces.raised,
                boxShadow: theme.surfaces.shadow,
              },
            ]}
          >
            {option.icon ? (
              <Icon source={option.icon} size={18} color={option.iconColor ?? color} />
            ) : null}
            <Text variant="labelLarge" numberOfLines={1} style={{ color }}>
              {option.label}
            </Text>
            {option.count === undefined ? null : (
              <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                {option.count}
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    borderRadius: radius.control,
    borderWidth: 1,
    padding: 3,
    gap: 3,
  },
  segment: {
    flex: 1,
    minHeight: layout.minTouchTarget - 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm - 2,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.control - 4,
  },
});
