import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { radius, spacing, useAppTheme } from '@/core/theme/theme';
import { Card } from '@/core/ui/primitives';

import { formatLongDate } from '../domain/calendar';
import type { Task } from '../domain/task';

const WEEKDAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;
const MAX_DOTS = 3;
const MAX_PILLS = 2;
const NARROW_CELL_HEIGHT = 48;
const WIDE_CELL_HEIGHT = 92;
const NUMBER_SIZE = 32;

interface CalendarGridProps {
  weeks: string[][];
  /** Month shown as YYYY-MM. Days of other months are muted. */
  month: string;
  selected: string;
  today: string;
  byDate: Map<string, Task[]>;
  wide: boolean;
  onSelect: (date: string) => void;
}

function describeDay(date: string, count: number): string {
  const label = formatLongDate(date).replace(',', '');
  const tasks = count === 0 ? 'no tasks' : count === 1 ? '1 task' : `${count} tasks`;
  return `${label}, ${tasks}`;
}

export function CalendarGrid({
  weeks,
  month,
  selected,
  today,
  byDate,
  wide,
  onSelect,
}: CalendarGridProps) {
  const theme = useAppTheme();

  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        {WEEKDAY_LETTERS.map((letter, index) => (
          <Text
            key={index}
            variant="labelMedium"
            aria-hidden
            style={[styles.weekday, { color: theme.colors.onSurfaceVariant }]}
          >
            {letter}
          </Text>
        ))}
      </View>
      {weeks.map((week) => (
        <View key={week[0]} style={styles.row}>
          {week.map((date) => (
            <DayCell
              key={date}
              date={date}
              tasks={byDate.get(date) ?? []}
              inMonth={date.startsWith(month)}
              isSelected={date === selected}
              isToday={date === today}
              wide={wide}
              onSelect={onSelect}
            />
          ))}
        </View>
      ))}
    </Card>
  );
}

interface DayCellProps {
  date: string;
  tasks: Task[];
  inMonth: boolean;
  isSelected: boolean;
  isToday: boolean;
  wide: boolean;
  onSelect: (date: string) => void;
}

function DayCell({ date, tasks, inMonth, isSelected, isToday, wide, onSelect }: DayCellProps) {
  const { colors, surfaces, priorityColors } = useAppTheme();
  const numberColor = isSelected
    ? colors.onPrimary
    : isToday
      ? colors.primary
      : inMonth
        ? colors.onSurface
        : colors.outline;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={describeDay(date, tasks.length)}
      aria-selected={isSelected}
      onPress={() => onSelect(date)}
      style={({ pressed }) => [
        styles.cell,
        { minHeight: wide ? WIDE_CELL_HEIGHT : NARROW_CELL_HEIGHT },
        wide && { borderTopWidth: 1, borderColor: surfaces.border },
        pressed && { backgroundColor: surfaces.pressed },
      ]}
    >
      <View style={[styles.number, isSelected && { backgroundColor: colors.primary }]}>
        <Text
          variant="labelLarge"
          style={{ color: numberColor, fontWeight: isToday || isSelected ? '700' : '500' }}
        >
          {Number(date.slice(8))}
        </Text>
      </View>
      {wide ? (
        <View style={styles.pills}>
          {tasks.slice(0, MAX_PILLS).map((task) => {
            const pair = task.completed
              ? { text: colors.onSurfaceVariant, container: colors.surfaceVariant }
              : priorityColors[task.priority];
            return (
              <View key={task.id} style={[styles.pill, { backgroundColor: pair.container }]}>
                <Text variant="labelSmall" numberOfLines={1} style={{ color: pair.text }}>
                  {task.title}
                </Text>
              </View>
            );
          })}
          {tasks.length > MAX_PILLS ? (
            <Text variant="labelSmall" style={{ color: colors.onSurfaceVariant }}>
              +{tasks.length - MAX_PILLS} more
            </Text>
          ) : null}
        </View>
      ) : (
        <View style={styles.dots}>
          {tasks.slice(0, MAX_DOTS).map((task) => (
            <View
              key={task.id}
              style={[
                styles.dot,
                {
                  backgroundColor: task.completed
                    ? colors.outline
                    : priorityColors[task.priority].text,
                },
              ]}
            />
          ))}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    paddingVertical: spacing.xs,
  },
  cell: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    paddingVertical: spacing.xs,
    gap: 2,
  },
  number: {
    width: NUMBER_SIZE,
    height: NUMBER_SIZE,
    borderRadius: NUMBER_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dots: {
    flexDirection: 'row',
    gap: 3,
    height: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  pills: {
    alignSelf: 'stretch',
    gap: 2,
    paddingHorizontal: 2,
  },
  pill: {
    borderRadius: radius.badge / 2,
    paddingHorizontal: spacing.xs,
    paddingVertical: 1,
  },
});
