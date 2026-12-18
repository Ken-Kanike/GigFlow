import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { layout, spacing, useAppTheme } from '@/core/theme/theme';
import { IconButton } from '@/core/ui/primitives';
import { SegmentedControl } from '@/core/ui/segmented-control';

import { addMonths, formatMonth, monthWeeks, tasksByDate, weekDates } from '../domain/calendar';
import { addDays, type Task } from '../domain/task';
import { CalendarGrid } from './calendar-grid';
import { DayAgenda } from './day-agenda';
import { useTaskToggle } from './use-task-toggle';

type CalendarView = 'month' | 'week';

interface CalendarScreenProps {
  tasks: Task[];
  today: string;
  wide: boolean;
  readOnly?: boolean;
  onOpenTask: (id: string) => void;
  onToggleCompleted: (task: Task) => Promise<void>;
  onCreateTask: (date: string) => void;
  onError: (message: string) => void;
}

const VIEW_OPTIONS = [
  { value: 'month', label: 'Month' },
  { value: 'week', label: 'Week' },
] as const;

export function CalendarScreen({
  tasks,
  today,
  wide,
  readOnly = false,
  onOpenTask,
  onToggleCompleted,
  onCreateTask,
  onError,
}: CalendarScreenProps) {
  const theme = useAppTheme();
  const [view, setView] = useState<CalendarView>('month');
  const [selected, setSelected] = useState(today);
  const { busyIds, toggle } = useTaskToggle({ onToggleCompleted, onError, readOnly });

  const byDate = tasksByDate(tasks);
  const isMonth = view === 'month';
  const weeks = isMonth ? monthWeeks(selected) : [weekDates(selected)];
  const agendaDates = isMonth ? [selected] : weekDates(selected);
  const step = isMonth ? 'month' : 'week';
  const move = (direction: 1 | -1) =>
    setSelected(isMonth ? addMonths(selected, direction) : addDays(selected, 7 * direction));

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
      <View style={styles.column}>
        <SegmentedControl
          accessibilityLabel="Calendar view"
          options={VIEW_OPTIONS}
          value={view}
          onChange={setView}
        />

        <View style={styles.navRow}>
          <Text variant="titleLarge" accessibilityRole="header" style={styles.month}>
            {formatMonth(selected)}
          </Text>
          {selected === today ? null : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go to today"
              onPress={() => setSelected(today)}
              hitSlop={spacing.sm}
              style={styles.todayButton}
            >
              <Text variant="labelLarge" style={{ color: theme.colors.primary }}>
                Today
              </Text>
            </Pressable>
          )}
          <IconButton
            icon="chevron-left"
            accessibilityLabel={`Previous ${step}`}
            onPress={() => move(-1)}
          />
          <IconButton
            icon="chevron-right"
            accessibilityLabel={`Next ${step}`}
            onPress={() => move(1)}
          />
        </View>

        <CalendarGrid
          weeks={weeks}
          month={selected.slice(0, 7)}
          selected={selected}
          today={today}
          byDate={byDate}
          wide={wide}
          onSelect={setSelected}
        />

        <View style={styles.agenda}>
          {agendaDates.map((date) => (
            <DayAgenda
              key={date}
              date={date}
              tasks={byDate.get(date) ?? []}
              today={today}
              compactEmpty={isMonth}
              readOnly={readOnly}
              busyIds={busyIds}
              onOpenTask={onOpenTask}
              onToggle={(task) => void toggle(task)}
              onCreateTask={onCreateTask}
            />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xl,
  },
  column: {
    width: '100%',
    maxWidth: layout.maxWidth - 2 * layout.screenPadding,
    gap: spacing.lg,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  month: {
    flex: 1,
    minWidth: 0,
  },
  todayButton: {
    minHeight: layout.minTouchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  agenda: {
    gap: spacing.xl,
  },
});
