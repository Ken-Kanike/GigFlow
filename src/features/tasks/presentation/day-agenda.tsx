import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { spacing, useAppTheme } from '@/core/theme/theme';
import { Card, IconButton } from '@/core/ui/primitives';

import { formatLongDate } from '../domain/calendar';
import type { Task } from '../domain/task';
import { TaskCard } from './task-card';

interface DayAgendaProps {
  date: string;
  tasks: Task[];
  today: string;
  /** Month view shows an empty-day card. Week view shows one muted line. */
  compactEmpty: boolean;
  readOnly: boolean;
  busyIds: Record<string, boolean>;
  onOpenTask: (id: string) => void;
  onToggle: (task: Task) => void;
  onCreateTask: (date: string) => void;
}

export function DayAgenda({
  date,
  tasks,
  today,
  compactEmpty,
  readOnly,
  busyIds,
  onOpenTask,
  onToggle,
  onCreateTask,
}: DayAgendaProps) {
  const theme = useAppTheme();
  const muted = theme.colors.onSurfaceVariant;
  const longDate = formatLongDate(date);
  const heading = date === today ? `Today · ${longDate}` : longDate;

  return (
    <View style={styles.day}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text variant="titleMedium" accessibilityRole="header">
            {heading}
          </Text>
          <Text variant="labelMedium" style={{ color: muted }}>
            {tasks.length === 1 ? '1 task' : `${tasks.length} tasks`}
          </Text>
        </View>
        {readOnly ? null : (
          <IconButton
            icon="plus"
            accessibilityLabel={`Add task on ${longDate}`}
            onPress={() => onCreateTask(date)}
          />
        )}
      </View>

      {tasks.length > 0 ? (
        <View>
          {tasks.map((task, index) => (
            <TaskCard
              key={task.id}
              task={task}
              today={today}
              showDate={false}
              first={index === 0}
              last={index === tasks.length - 1}
              disabled={readOnly}
              busy={Boolean(busyIds[task.id])}
              onPress={() => onOpenTask(task.id)}
              onToggleCompleted={() => onToggle(task)}
            />
          ))}
        </View>
      ) : compactEmpty ? (
        <Card style={styles.empty}>
          <Icon source="calendar-check-outline" size={28} color={theme.colors.primary} />
          <Text variant="bodyMedium" style={{ color: muted }}>
            Nothing scheduled
          </Text>
        </Card>
      ) : (
        <Text variant="bodyMedium" style={[styles.emptyLine, { color: muted }]}>
          Nothing scheduled
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  day: {
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingLeft: spacing.xs,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  emptyLine: {
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing.xs,
  },
});
