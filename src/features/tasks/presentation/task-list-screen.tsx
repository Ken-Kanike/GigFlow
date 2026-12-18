import { useState } from 'react';
import { SectionList, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { toAppError } from '@/core/errors/app-error';
import { layout, spacing, useAppTheme } from '@/core/theme/theme';
import { ScreenContainer } from '@/core/ui/screen-container';

import {
  groupByDueDate,
  selectVisibleTasks,
  summarize,
  type Task,
  type TaskFilter,
} from '../domain/task';
import { TaskCard } from './task-card';
import { TaskEmptyState, TaskLoadingPlaceholders } from './task-empty-state';
import { TaskFilterBar } from './task-filter-bar';
import { TaskSummaryCard } from './task-summary-card';
import type { TasksState } from './tasks-store';

interface TaskListScreenProps {
  tasks: Task[];
  status: TasksState['status'];
  filter: TaskFilter;
  today: string;
  readOnly?: boolean;
  onChangeFilter: (patch: Partial<TaskFilter>) => void;
  onClearFilter: () => void;
  onRetry: () => void;
  onCreateTask: () => void;
  onOpenTask: (taskId: string) => void;
  onToggleCompleted: (task: Task) => Promise<void>;
  onError: (message: string) => void;
}

export function TaskListScreen({
  tasks,
  status,
  filter,
  today,
  readOnly = false,
  onChangeFilter,
  onClearFilter,
  onRetry,
  onCreateTask,
  onOpenTask,
  onToggleCompleted,
  onError,
}: TaskListScreenProps) {
  const theme = useAppTheme();
  const [busyIds, setBusyIds] = useState<Record<string, boolean>>({});

  const visibleTasks = selectVisibleTasks(tasks, filter);
  const sections = groupByDueDate(visibleTasks, today);
  const summary = summarize(tasks, today);

  const handleToggle = async (task: Task) => {
    if (readOnly || busyIds[task.id]) return;
    setBusyIds((prev) => ({ ...prev, [task.id]: true }));
    try {
      await onToggleCompleted(task);
    } catch (error) {
      onError(toAppError(error).message);
    } finally {
      setBusyIds((prev) => {
        const next = { ...prev };
        delete next[task.id];
        return next;
      });
    }
  };

  if (tasks.length === 0) {
    return (
      <ScreenContainer>
        {status === 'error' ? (
          <TaskEmptyState
            icon="cloud-off-outline"
            title="Couldn't load your tasks"
            message="Check your connection and try again."
            actionLabel="Try again"
            onAction={onRetry}
          />
        ) : status === 'ready' ? (
          <TaskEmptyState
            icon="clipboard-check-outline"
            title="No tasks yet"
            message="Add your first gig to get started."
            actionLabel="Add a task"
            onAction={onCreateTask}
            actionDisabled={readOnly}
          />
        ) : (
          <TaskLoadingPlaceholders />
        )}
      </ScreenContainer>
    );
  }

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => item.id}
      stickySectionHeadersEnabled={false}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.listContent}
      ListHeaderComponent={
        <View style={styles.header}>
          <TaskSummaryCard summary={summary} />
          <TaskFilterBar filter={filter} summary={summary} onChangeFilter={onChangeFilter} />
        </View>
      }
      ListEmptyComponent={
        <TaskEmptyState
          icon="filter-off-outline"
          title="No matches"
          message="No tasks match these filters."
          actionLabel="Clear filters"
          onAction={onClearFilter}
        />
      }
      renderSectionHeader={({ section }) => (
        <View style={styles.sectionHeader}>
          <Text variant="titleMedium" accessibilityRole="header">
            {section.title}
          </Text>
          <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {section.data.length === 1 ? '1 task' : `${section.data.length} tasks`}
          </Text>
        </View>
      )}
      renderItem={({ item, index, section }) => (
        <TaskCard
          task={item}
          today={today}
          first={index === 0}
          last={index === section.data.length - 1}
          disabled={readOnly}
          busy={Boolean(busyIds[item.id])}
          onPress={() => onOpenTask(item.id)}
          onToggleCompleted={() => void handleToggle(item)}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    flexGrow: 1,
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.xl,
  },
  header: {
    gap: spacing.lg,
    paddingTop: spacing.xs,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingTop: spacing.xl,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
});
