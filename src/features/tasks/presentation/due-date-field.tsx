import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { DatePickerModal } from 'react-native-paper-dates';

import { radius, spacing, useAppTheme } from '@/core/theme/theme';
import { ChoiceChip } from '@/core/ui/choice-chip';
import { FieldFrame } from '@/core/ui/form-text-field';

import { addDays, formatDueDate, formatLocalDate } from '../domain/task';

interface DueDateFieldProps {
  value: string;
  onChange: (value: string) => void;
  errorMessage?: string;
  disabled?: boolean;
}

export function DueDateField({
  value,
  onChange,
  errorMessage,
  disabled = false,
}: DueDateFieldProps) {
  const theme = useAppTheme();
  const [open, setOpen] = useState(false);
  const today = formatLocalDate(new Date());
  const shortcuts = [
    { label: 'Today', date: today },
    { label: 'Tomorrow', date: addDays(today, 1) },
    { label: 'In a week', date: addDays(today, 7) },
  ];
  const muted = theme.colors.onSurfaceVariant;
  const valueText = value ? formatDueDate(value, today) : 'Select a date';

  return (
    <FieldFrame label="Due date" errorMessage={errorMessage}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={value ? `Due date, ${valueText}` : 'Due date, not set'}
        aria-disabled={disabled}
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          styles.field,
          {
            backgroundColor: pressed ? theme.surfaces.pressed : theme.surfaces.card,
            borderColor: errorMessage ? theme.colors.error : theme.surfaces.border,
            opacity: disabled ? 0.6 : 1,
          },
        ]}
      >
        <Icon source="calendar-blank-outline" size={22} color={muted} />
        <Text
          variant="bodyLarge"
          style={[styles.value, { color: value ? theme.colors.onSurface : muted }]}
        >
          {valueText}
        </Text>
        <Icon source="chevron-down" size={22} color={muted} />
      </Pressable>

      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="Due date shortcuts"
        style={styles.shortcuts}
      >
        {shortcuts.map((shortcut) => (
          <ChoiceChip
            key={shortcut.label}
            label={shortcut.label}
            selected={shortcut.date === value}
            disabled={disabled}
            onPress={() => onChange(shortcut.date)}
          />
        ))}
      </View>

      <DatePickerModal
        locale="en-GB"
        mode="single"
        label="Due date"
        startWeekOnMonday
        visible={open}
        date={value ? new Date(`${value}T00:00:00`) : undefined}
        onDismiss={() => setOpen(false)}
        onConfirm={({ date }) => {
          setOpen(false);
          if (date && !Number.isNaN(date.getTime())) onChange(formatLocalDate(date));
        }}
      />
    </FieldFrame>
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderRadius: radius.input,
  },
  value: {
    flex: 1,
  },
  shortcuts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
