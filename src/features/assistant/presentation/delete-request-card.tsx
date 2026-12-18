import { StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';

import { layout, spacing, useAppTheme } from '@/core/theme/theme';
import { Card } from '@/core/ui/primitives';
import type { Task } from '@/features/tasks/domain/task';

import { EventLine } from './event-line';

interface DeleteRequestCardProps {
  tasks: readonly Task[];
  onAnswer: (allowed: boolean) => void;
}

/** Deleting can't be undone, so the user sees every event before the assistant may delete it. */
export function DeleteRequestCard({ tasks, onAnswer }: DeleteRequestCardProps) {
  const { colors } = useAppTheme();

  return (
    <Card style={[styles.card, { borderColor: colors.error }]}>
      <View role="alert">
        <Text variant="titleMedium">
          {tasks.length === 1 ? 'Delete this event?' : `Delete these ${tasks.length} events?`}
        </Text>
        <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
          You can&apos;t undo this.
        </Text>
      </View>
      {tasks.map((task) => (
        <EventLine key={task.id} event={task} icon="trash-can-outline" iconColor={colors.error} />
      ))}
      <View style={styles.buttons}>
        <Button
          mode="outlined"
          onPress={() => onAnswer(false)}
          style={styles.button}
          contentStyle={styles.buttonContent}
        >
          Cancel
        </Button>
        <Button
          mode="contained"
          buttonColor={colors.error}
          textColor={colors.onError}
          onPress={() => onAnswer(true)}
          style={styles.button}
          contentStyle={styles.buttonContent}
        >
          Delete
        </Button>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  button: {
    flex: 1,
  },
  buttonContent: {
    minHeight: layout.minTouchTarget,
  },
});
