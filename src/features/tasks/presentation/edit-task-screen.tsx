import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Switch, Text } from 'react-native-paper';

import { toAppError } from '@/core/errors/app-error';
import { layout, spacing, useAppTheme } from '@/core/theme/theme';
import { ConfirmDialog } from '@/core/ui/confirm-dialog';
import { Card } from '@/core/ui/primitives';
import { ScreenContainer } from '@/core/ui/screen-container';

import type { Task, TaskInput } from '../domain/task';
import { TaskEmptyState } from './task-empty-state';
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
      <ScreenContainer>
        <TaskEmptyState
          icon="clipboard-remove-outline"
          title="Task not found"
          message="This task is no longer available."
          actionLabel="Back to tasks"
          onAction={onBackToTasks}
        />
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
          startTime: task.startTime,
          endTime: task.endTime,
        }}
        onSubmit={onUpdate}
        onDirtyChange={onDirtyChange}
        disabled={readOnly || deleting}
        extraContent={
          <>
            <Card style={styles.switchRow}>
              <View style={styles.flex}>
                <Text variant="titleSmall">Completed</Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  Saved as soon as you change it
                </Text>
              </View>
              <Switch
                value={task.completed}
                color={theme.colors.primary}
                onValueChange={(value) => void handleToggle(value)}
                disabled={readOnly || toggling || deleting}
                accessibilityLabel={`Mark ${task.title} as ${task.completed ? 'incomplete' : 'done'}`}
              />
            </Card>

            <Button
              mode="text"
              icon="trash-can-outline"
              textColor={theme.colors.error}
              onPress={() => setConfirmOpen(true)}
              disabled={readOnly || deleting}
              contentStyle={styles.buttonContent}
            >
              Delete task
            </Button>
          </>
        }
      />

      <ConfirmDialog
        visible={confirmOpen}
        title="Delete this task?"
        message="You can't undo this."
        cancelLabel="Cancel"
        confirmLabel="Delete"
        busy={deleting}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => void handleDeleteConfirm()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  buttonContent: {
    minHeight: layout.minTouchTarget,
  },
});
