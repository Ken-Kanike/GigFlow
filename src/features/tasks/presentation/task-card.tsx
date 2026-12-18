import { Pressable, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Icon, Text } from 'react-native-paper';

import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';

import { formatDueDate, formatTimeRange, isOverdue, type Task } from '../domain/task';
import { PRIORITY_LABELS } from './priority';

interface TaskCardProps {
  task: Task;
  today: string;
  onPress: () => void;
  onToggleCompleted: () => void;
  disabled?: boolean;
  busy?: boolean;
  /** Position in its date group. The group is drawn as one card with dividers. */
  first?: boolean;
  last?: boolean;
  /** Hide the date where the surrounding group already shows it. */
  showDate?: boolean;
}

export function TaskCard({
  task,
  today,
  onPress,
  onToggleCompleted,
  disabled = false,
  busy = false,
  first = true,
  last = true,
  showDate = true,
}: TaskCardProps) {
  const { colors, surfaces, priorityColors } = useAppTheme();
  const overdue = isOverdue(task, today);
  const priority = task.completed
    ? { text: colors.onSurfaceVariant, container: colors.surfaceVariant }
    : priorityColors[task.priority];
  const priorityLabel = PRIORITY_LABELS[task.priority];
  const description = task.description.trim();
  const muted = colors.onSurfaceVariant;
  const dueText =
    [
      overdue ? 'Overdue' : null,
      showDate ? formatDueDate(task.dueDate, today) : null,
      formatTimeRange(task),
    ]
      .filter(Boolean)
      .join(' \u00b7 ') || 'Any time';
  const dueColor = overdue ? colors.error : muted;

  return (
    <View
      style={[
        styles.row,
        { backgroundColor: surfaces.card, borderColor: surfaces.border },
        first && styles.first,
        last && styles.last,
      ]}
    >
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={`Mark ${task.title} as ${task.completed ? 'incomplete' : 'done'}`}
        aria-checked={task.completed}
        aria-disabled={disabled || busy}
        aria-busy={busy}
        onPress={onToggleCompleted}
        disabled={disabled || busy}
        style={[styles.checkboxTarget, disabled && styles.disabled]}
      >
        {busy ? (
          <ActivityIndicator size={22} color={colors.primary} />
        ) : (
          <View
            style={[
              styles.checkbox,
              { borderColor: task.completed ? colors.primary : colors.outline },
              task.completed && { backgroundColor: colors.primary },
            ]}
          >
            {task.completed ? (
              <Icon source="check-bold" size={14} color={colors.onPrimary} />
            ) : null}
          </View>
        )}
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${task.title}. ${dueText}. ${priorityLabel} priority`}
        onPress={onPress}
        style={({ pressed }) => [styles.body, pressed && styles.pressed]}
      >
        <Text
          variant="titleMedium"
          numberOfLines={2}
          style={task.completed && [styles.completedTitle, { color: muted }]}
        >
          {task.title}
        </Text>
        {description ? (
          <Text variant="bodyMedium" numberOfLines={1} style={{ color: muted }}>
            {description}
          </Text>
        ) : null}
        <View style={styles.meta}>
          <View style={styles.due}>
            <Icon
              source={
                overdue
                  ? 'alert-circle-outline'
                  : showDate
                    ? 'calendar-blank-outline'
                    : 'clock-outline'
              }
              size={16}
              color={dueColor}
            />
            <Text variant="labelMedium" style={{ color: dueColor }}>
              {dueText}
            </Text>
          </View>
          <View style={[styles.priority, { backgroundColor: priority.container }]}>
            <Text variant="labelMedium" style={{ color: priority.text }}>
              {priorityLabel}
            </Text>
          </View>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    overflow: 'hidden',
  },
  first: {
    borderTopWidth: 1,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
  },
  last: {
    borderBottomLeftRadius: radius.card,
    borderBottomRightRadius: radius.card,
  },
  checkboxTarget: {
    width: layout.minTouchTarget + spacing.xs,
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    paddingTop: spacing.lg - 1,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
  body: {
    flex: 1,
    gap: 2,
    paddingVertical: spacing.lg - 2,
    paddingRight: spacing.lg,
  },
  pressed: {
    opacity: 0.65,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  due: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  priority: {
    borderRadius: radius.badge,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
  },
});
