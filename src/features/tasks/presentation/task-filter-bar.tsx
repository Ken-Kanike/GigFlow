import { ScrollView, StyleSheet, View } from 'react-native';

import { layout, spacing, useAppTheme } from '@/core/theme/theme';
import { ChoiceChip } from '@/core/ui/choice-chip';
import { SegmentedControl } from '@/core/ui/segmented-control';

import type { Priority, TaskFilter, TaskSummary } from '../domain/task';
import { PRIORITY_LABELS } from './priority';

const PRIORITY_ORDER: Priority[] = ['high', 'medium', 'low'];

interface TaskFilterBarProps {
  filter: TaskFilter;
  summary: TaskSummary;
  onChangeFilter: (patch: Partial<TaskFilter>) => void;
}

export function TaskFilterBar({ filter, summary, onChangeFilter }: TaskFilterBarProps) {
  const theme = useAppTheme();

  return (
    <View style={styles.container}>
      <SegmentedControl<TaskFilter['status']>
        accessibilityLabel="Filter by status"
        value={filter.status}
        onChange={(status) => onChangeFilter({ status })}
        options={[
          { value: 'all', label: 'All', count: summary.total },
          { value: 'incomplete', label: 'To do', count: summary.incomplete },
          { value: 'completed', label: 'Done', count: summary.completed },
        ]}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipScroller}
        contentContainerStyle={styles.chips}
        accessibilityRole="radiogroup"
        accessibilityLabel="Filter by priority"
      >
        <ChoiceChip
          label="Any priority"
          selected={filter.priority === 'all'}
          onPress={() => onChangeFilter({ priority: 'all' })}
        />
        {PRIORITY_ORDER.map((priority) => (
          <ChoiceChip
            key={priority}
            label={PRIORITY_LABELS[priority]}
            dotColor={theme.priorityColors[priority].text}
            selected={filter.priority === priority}
            onPress={() => onChangeFilter({ priority })}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  chipScroller: {
    marginHorizontal: -layout.screenPadding,
  },
  chips: {
    gap: spacing.sm,
    paddingHorizontal: layout.screenPadding,
  },
});
