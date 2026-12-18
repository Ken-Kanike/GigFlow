import { StyleSheet, View } from 'react-native';
import { Chip } from 'react-native-paper';

import { layout, spacing } from '@/core/theme/theme';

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
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {STATUS_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            selected={filter.status === option.value}
            showSelectedCheck
            onPress={() => onChangeFilter({ status: option.value })}
            style={styles.chip}
          >
            {option.label}
          </Chip>
        ))}
      </View>

      <View style={styles.row}>
        {PRIORITY_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            selected={filter.priority === option.value}
            showSelectedCheck
            onPress={() => onChangeFilter({ priority: option.value })}
            style={styles.chip}
          >
            {option.label}
          </Chip>
        ))}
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
  },
});
