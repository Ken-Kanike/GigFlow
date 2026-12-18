import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useStore } from 'zustand';

import { tasksStore } from '@/core/di/container';
import { useIsOffline } from '@/core/network/use-is-offline';
import { useSnackbarStore } from '@/core/ui/snackbar-store';
import type { TaskInput } from '@/features/tasks/domain/task';
import {
  DiscardChangesDialog,
  useUnsavedChangesGuard,
} from '@/features/tasks/presentation/discard-changes-dialog';
import { EditTaskScreen } from '@/features/tasks/presentation/edit-task-screen';
import { TaskLoadingPlaceholders } from '@/features/tasks/presentation/task-empty-state';

export default function EditTaskRoute() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const taskId = typeof id === 'string' ? id : '';
  const status = useStore(tasksStore, (state) => state.status);
  const task = useStore(tasksStore, (state) => state.tasks.find((item) => item.id === taskId));
  const showSnackbar = useSnackbarStore((state) => state.show);
  const isOffline = useIsOffline();
  const [dirty, setDirty] = useState(false);
  const { dialogVisible, allowNextNavigation, keepEditing, discardChanges } =
    useUnsavedChangesGuard(dirty);

  if (status === 'loading' && !task) {
    return <TaskLoadingPlaceholders />;
  }

  const handleUpdate = async (input: TaskInput) => {
    await tasksStore.getState().update(taskId, input);
    allowNextNavigation();
    showSnackbar('Task saved');
    router.back();
  };

  const handleDelete = async () => {
    await tasksStore.getState().remove(taskId);
    allowNextNavigation();
    showSnackbar('Task deleted');
    router.back();
  };

  return (
    <>
      <EditTaskScreen
        task={task}
        readOnly={isOffline}
        onUpdate={handleUpdate}
        onToggleCompleted={(completed) => tasksStore.getState().setCompleted(taskId, completed)}
        onDelete={handleDelete}
        onBackToTasks={() => {
          allowNextNavigation();
          router.back();
        }}
        onDirtyChange={setDirty}
        onError={showSnackbar}
      />
      <DiscardChangesDialog
        visible={dialogVisible}
        onKeepEditing={keepEditing}
        onDiscard={discardChanges}
      />
    </>
  );
}
