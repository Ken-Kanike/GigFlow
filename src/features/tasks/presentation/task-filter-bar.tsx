import { StyleSheet, View } from 'react-native';
import { Chip } from 'react-native-paper';

import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';

import type { Priority, TaskFilter } from '../domain/task';

const STATUS_OPTIONS: { value: TaskFilter['status']; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'incomplete', label: 'To do' },
  { value: 'completed', label: 'Done' },
];

const PRIORITY_OPTIONS: { value: Priority | 'all'; label: string }[] = [
  { value: 'all', label: 'Any priority' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

interface TaskFilterBarProps {
  filter: TaskFilter;
  onChangeFilter: (patch: Partial<TaskFilter>) => void;
}

export function TaskFilterBar({ filter, onChangeFilter }: TaskFilterBarProps) {
  const theme = useAppTheme();

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {STATUS_OPTIONS.map((option) => {
          const selected = filter.status === option.value;
          return (
            <Chip
              key={option.value}
              selected={selected}
              showSelectedCheck
              onPress={() => onChangeFilter({ status: option.value })}
              style={[
                styles.chip,
                {
                  backgroundColor: selected ? theme.colors.secondaryContainer : theme.glass.cardBg,
                  borderColor: selected ? theme.glass.borderStrong : theme.glass.border,
                },
              ]}
            >
              {option.label}
            </Chip>
          );
        })}
      </View>

      <View style={styles.row}>
        {PRIORITY_OPTIONS.map((option) => {
          const selected = filter.priority === option.value;
          return (
            <Chip
              key={option.value}
              selected={selected}
              showSelectedCheck
              onPress={() => onChangeFilter({ priority: option.value })}
              style={[
                styles.chip,
                {
                  backgroundColor: selected ? theme.colors.secondaryContainer : theme.glass.cardBg,
                  borderColor: selected ? theme.glass.borderStrong : theme.glass.border,
                },
              ]}
            >
              {option.label}
            </Chip>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    minHeight: layout.minTouchTarget,
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
  },
});
