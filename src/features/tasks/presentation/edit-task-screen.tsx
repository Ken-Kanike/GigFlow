import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Dialog, Portal, Switch, Text } from 'react-native-paper';

import { toAppError } from '@/core/errors/app-error';
import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';
import { GlassCard, GradientButton } from '@/core/ui/glass-background';
import { ScreenContainer } from '@/core/ui/screen-container';

import type { Task, TaskInput } from '../domain/task';
import { TaskForm } from './task-form';

interface EditTaskScreenProps {
  task: Task | undefined;
  readOnly?: boolean;
  onUpdate: (input: TaskInput) => Promise<void>;
  onToggleCompleted: (completed: boolean) => Promise<void>;
  onDelete: () => Promise<void>;
  onBackToTasks: () => void;
  onDirtyChange?: (dirty: boolean) => void;
  onError: (message: string) => void;
}

export function EditTaskScreen({
  task,
  readOnly = false,
  onUpdate,
  onToggleCompleted,
  onDelete,
  onBackToTasks,
  onDirtyChange,
  onError,
}: EditTaskScreenProps) {
  const theme = useAppTheme();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toggling, setToggling] = useState(false);

  if (!task) {
    return (
      <ScreenContainer style={styles.missingContainer}>
        <GlassCard featured style={styles.missingCard}>
          <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant }}>
            This task is no longer available.
          </Text>
          <GradientButton label="Back to tasks" onPress={onBackToTasks} />
        </GlassCard>
      </ScreenContainer>
    );
  }

  const handleToggle = async (value: boolean) => {
    if (readOnly || toggling || deleting) return;
    setToggling(true);
    try {
      await onToggleCompleted(value);
    } catch (error) {
      onError(toAppError(error).message);
    } finally {
      setToggling(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (readOnly || deleting) return;
    setDeleting(true);
    try {
      await onDelete();
      setConfirmOpen(false);
    } catch (error) {
      setConfirmOpen(false);
      onError(toAppError(error).message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <View style={styles.flex}>
      <TaskForm
        initialValues={{
          title: task.title,
          description: task.description,
          dueDate: task.dueDate,
          priority: task.priority,
        }}
        onSubmit={onUpdate}
        onDirtyChange={onDirtyChange}
        disabled={readOnly || deleting}
        extraContent={
          <View style={styles.extraSection}>
            <View
              style={[
                styles.switchRow,
                {
                  backgroundColor: theme.glass.inputBg,
                  borderColor: theme.glass.border,
                },
              ]}
            >
              <Text variant="bodyLarge" style={styles.switchLabel}>
                Completed
              </Text>
              <Switch
                value={task.completed}
                color={theme.colors.primary}
                onValueChange={(value) => void handleToggle(value)}
                disabled={readOnly || toggling || deleting}
                accessibilityLabel={`Mark ${task.title} as ${task.completed ? 'incomplete' : 'done'}`}
              />
            </View>

            <Button
              mode="text"
              textColor={theme.colors.error}
              onPress={() => setConfirmOpen(true)}
              disabled={readOnly || deleting}
              contentStyle={styles.buttonContent}
            >
              Delete task
            </Button>
          </View>
        }
      />

      <Portal>
        <Dialog
          visible={confirmOpen}
          onDismiss={() => (!deleting ? setConfirmOpen(false) : undefined)}
        >
          <Dialog.Title>Delete this task?</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">You can&apos;t undo this.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setConfirmOpen(false)} disabled={deleting}>
              Cancel
            </Button>
            <Button
              textColor={theme.colors.error}
              onPress={() => void handleDeleteConfirm()}
              loading={deleting}
              disabled={deleting}
            >
              Delete
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  missingContainer: {
    justifyContent: 'center',
  },
  missingCard: {
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  extraSection: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.input,
    borderWidth: 1,
  },
  switchLabel: {
    flex: 1,
  },
  buttonContent: {
    minHeight: layout.minTouchTarget,
  },
});
