import { useState } from 'react';
import { SectionList, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { toAppError } from '@/core/errors/app-error';
import { radius, spacing, useAppTheme } from '@/core/theme/theme';
import { GlassCard, GradientButton } from '@/core/ui/glass-background';
import { ScreenContainer } from '@/core/ui/screen-container';

import {
  formatTaskSummary,
  groupByDueDate,
  selectVisibleTasks,
  summarize,
  type Task,
  type TaskFilter,
} from '../domain/task';
import { TaskCard } from './task-card';
import { TaskEmptyState, TaskLoadingPlaceholders } from './task-empty-state';
import { TaskFilterBar } from './task-filter-bar';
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
  const summaryText = formatTaskSummary(summary);
  const progressRatio = summary.total > 0 ? summary.completed / summary.total : 0;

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

  return (
    <ScreenContainer style={styles.screen}>
      {status === 'loading' && tasks.length === 0 ? (
        <TaskLoadingPlaceholders />
      ) : status === 'error' && tasks.length === 0 ? (
        <TaskEmptyState
          icon="cloud-off-outline"
          message="We couldn't load your tasks. Check your connection and try again."
          actionLabel="Try again"
          onAction={onRetry}
        />
      ) : tasks.length === 0 ? (
        <TaskEmptyState
          icon="clipboard-text-outline"
          message="No tasks yet. Add your first gig to get started."
          actionLabel="New task"
          onAction={onCreateTask}
          actionDisabled={readOnly}
        />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          stickySectionHeadersEnabled={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.header}>
              <GlassCard featured style={styles.heroCard}>
                <View style={styles.heroTop}>
                  <View style={styles.heroText}>
                    <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                      Today&apos;s gig progress
                    </Text>
                    <Text variant="titleLarge">{summaryText}</Text>
                  </View>
                  <View
                    style={[
                      styles.countPill,
                      {
                        backgroundColor: theme.colors.primaryContainer,
                        borderColor: theme.glass.borderStrong,
                      },
                    ]}
                  >
                    <Text variant="labelMedium" style={{ color: theme.colors.onPrimaryContainer }}>
                      {summary.completed}/{summary.total} done
                    </Text>
                  </View>
                </View>

                <View style={[styles.progressTrack, { backgroundColor: theme.glass.border }]}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${Math.round(progressRatio * 100)}%`,
                        backgroundColor: theme.colors.primary,
                      },
                    ]}
                  />
                </View>
              </GlassCard>

              <TaskFilterBar filter={filter} onChangeFilter={onChangeFilter} />
            </View>
          }
          ListEmptyComponent={
            <TaskEmptyState
              icon="filter-off-outline"
              message="No tasks match these filters."
              actionLabel="Clear filters"
              onAction={onClearFilter}
            />
          }
          renderSectionHeader={({ section }) => (
            <Text
              variant="titleSmall"
              style={[styles.sectionHeader, { color: theme.colors.onSurfaceVariant }]}
            >
              {section.title}
            </Text>
          )}
          renderItem={({ item }) => (
            <View style={styles.cardSpacing}>
              <TaskCard
                task={item}
                today={today}
                disabled={readOnly || Boolean(busyIds[item.id])}
                onPress={() => onOpenTask(item.id)}
                onToggleCompleted={() => void handleToggle(item)}
              />
            </View>
          )}
        />
      )}

      <GradientButton
        icon="plus"
        label="New task"
        onPress={onCreateTask}
        disabled={readOnly}
        style={styles.fab}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    position: 'relative',
  },
  header: {
    gap: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
  },
  heroCard: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  heroText: {
    flex: 1,
    gap: spacing.xs,
  },
  countPill: {
    borderRadius: radius.badge,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  progressTrack: {
    height: 8,
    borderRadius: radius.badge,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.badge,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: 96,
  },
  sectionHeader: {
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  cardSpacing: {
    marginBottom: spacing.sm,
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
  },
});
