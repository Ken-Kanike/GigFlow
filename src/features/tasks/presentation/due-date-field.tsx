import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { DatePickerModal } from 'react-native-paper-dates';

import { spacing } from '@/core/theme/theme';
import { ChoiceChip } from '@/core/ui/choice-chip';
import { FieldFrame } from '@/core/ui/form-text-field';

import { addDays, formatDueDate, formatLocalDate } from '../domain/task';
import { PickerField } from './picker-field';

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
  const [open, setOpen] = useState(false);
  const today = formatLocalDate(new Date());
  const shortcuts = [
    { label: 'Today', date: today },
    { label: 'Tomorrow', date: addDays(today, 1) },
    { label: 'In a week', date: addDays(today, 7) },
  ];
  const valueText = value ? formatDueDate(value, today) : 'Select a date';

  return (
    <FieldFrame label="Due date" errorMessage={errorMessage}>
      <PickerField
        icon="calendar-blank-outline"
        accessibilityLabel={value ? `Due date, ${valueText}` : 'Due date, not set'}
        valueText={valueText}
        hasValue={Boolean(value)}
        hasError={Boolean(errorMessage)}
        disabled={disabled}
        onPress={() => setOpen(true)}
      />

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
  shortcuts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
