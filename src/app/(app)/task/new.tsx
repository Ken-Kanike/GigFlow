import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { tasksStore } from '@/core/di/container';
import { useIsOffline } from '@/core/network/use-is-offline';
import { useSnackbarStore } from '@/core/ui/snackbar-store';
import type { TaskInput } from '@/features/tasks/domain/task';
import { dateSchema } from '@/features/tasks/domain/task-schema';
import {
  DiscardChangesDialog,
  useUnsavedChangesGuard,
} from '@/features/tasks/presentation/discard-changes-dialog';
import { TaskForm } from '@/features/tasks/presentation/task-form';

export default function NewTaskRoute() {
  const router = useRouter();
  const { date } = useLocalSearchParams<{ date?: string }>();
  const parsedDate = dateSchema.safeParse(date);
  const showSnackbar = useSnackbarStore((state) => state.show);
  const isOffline = useIsOffline();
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
      <TaskForm
        defaultDueDate={parsedDate.success ? parsedDate.data : undefined}
        onSubmit={handleCreate}
        onDirtyChange={setDirty}
        disabled={isOffline}
      />
      <DiscardChangesDialog
        visible={dialogVisible}
        onKeepEditing={keepEditing}
        onDiscard={discardChanges}
      />
    </>
  );
}
