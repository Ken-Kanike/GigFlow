import { useRouter } from 'expo-router';
import { useState } from 'react';

import { tasksStore } from '@/core/di/container';
import { useSnackbarStore } from '@/core/ui/snackbar-store';
import type { TaskInput } from '@/features/tasks/domain/task';
import {
  DiscardChangesDialog,
  useUnsavedChangesGuard,
} from '@/features/tasks/presentation/discard-changes-dialog';
import { TaskForm } from '@/features/tasks/presentation/task-form';

export default function NewTaskRoute() {
  const router = useRouter();
  const showSnackbar = useSnackbarStore((state) => state.show);
  const [dirty, setDirty] = useState(false);
  const { dialogVisible, allowNextNavigation, keepEditing, discardChanges } =
    useUnsavedChangesGuard(dirty);

  const handleCreate = async (input: TaskInput) => {
    await tasksStore.getState().create(input);
    allowNextNavigation();
    showSnackbar('Task saved');
    router.back();
  };

  return (
    <>
      <TaskForm onSubmit={handleCreate} onDirtyChange={setDirty} />
      <DiscardChangesDialog
        visible={dialogVisible}
        onKeepEditing={keepEditing}
        onDiscard={discardChanges}
      />
    </>
  );
}
