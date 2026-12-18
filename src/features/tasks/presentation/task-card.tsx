import { Pressable, StyleSheet, View } from 'react-native';
import { Checkbox, Surface, Text } from 'react-native-paper';

import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';

import { formatDueDate, isOverdue, type Priority, type Task } from '../domain/task';

const PRIORITY_LABELS: Record<Priority, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

interface TaskCardProps {
  task: Task;
  today: string;
  onPress: () => void;
  onToggleCompleted: () => void;
  disabled?: boolean;
}

export function TaskCard({
  task,
  today,
  onPress,
  onToggleCompleted,
  disabled = false,
}: TaskCardProps) {
  const theme = useAppTheme();
  const overdue = isOverdue(task, today);
  const priorityStyle = theme.priorityColors[task.priority];
  const hasDescription = task.description.trim().length > 0;
  const checkboxLabel = task.completed
    ? `Mark ${task.title} as incomplete`
    : `Mark ${task.title} as done`;

  return (
    <Surface
      elevation={task.completed ? 0 : 1}
      style={[
        styles.card,
        {
          backgroundColor: task.completed ? theme.colors.surfaceVariant : theme.colors.surface,
          borderColor: theme.colors.outlineVariant,
        },
      ]}
    >
      <View style={styles.innerClip}>
        <View style={styles.row}>
          <View style={styles.checkboxWrapper}>
            <Checkbox
              status={task.completed ? 'checked' : 'unchecked'}
              onPress={onToggleCompleted}
              disabled={disabled}
            />
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: task.completed, disabled }}
              accessibilityLabel={checkboxLabel}
              onPress={onToggleCompleted}
              disabled={disabled}
              style={StyleSheet.absoluteFill}
            />
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={task.title}
            onPress={onPress}
            style={({ pressed }) => [styles.body, pressed && styles.pressed]}
          >
            <Text
              variant="titleMedium"
              numberOfLines={2}
              style={[
                task.completed && {
                  textDecorationLine: 'line-through',
                  color: theme.colors.onSurfaceVariant,
                },
              ]}
            >
              {task.title}
            </Text>

            {hasDescription ? (
              <Text
                variant="bodyMedium"
                numberOfLines={1}
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                {task.description}
              </Text>
            ) : null}

            <View style={styles.metaRow}>
              <Text
                variant="bodySmall"
                style={{
                  color: overdue ? theme.colors.error : theme.colors.onSurfaceVariant,
                }}
              >
                {overdue ? `${formatDueDate(task.dueDate)} · Overdue` : formatDueDate(task.dueDate)}
              </Text>

              <View style={[styles.priorityPill, { backgroundColor: priorityStyle.container }]}>
                <Text variant="labelSmall" style={{ color: priorityStyle.text }}>
                  {PRIORITY_LABELS[task.priority]}
                </Text>
              </View>
            </View>
          </Pressable>
        </View>
      </View>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    borderWidth: 1,
  },
  innerClip: {
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: spacing.md,
  },
  checkboxWrapper: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: spacing.xs,
    paddingVertical: spacing.md,
  },
  pressed: {
    opacity: 0.75,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  priorityPill: {
    borderRadius: radius.card,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
});
