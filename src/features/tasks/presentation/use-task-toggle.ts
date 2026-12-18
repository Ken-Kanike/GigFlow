import { useState } from 'react';

import { toAppError } from '@/core/errors/app-error';

import type { Task } from '../domain/task';

interface UseTaskToggleOptions {
  onToggleCompleted: (task: Task) => Promise<void>;
  onError: (message: string) => void;
  readOnly?: boolean;
}

/** Tracks which tasks are saving, so a task cannot be toggled twice at once. */
export function useTaskToggle({
  onToggleCompleted,
  onError,
  readOnly = false,
}: UseTaskToggleOptions) {
  const [busyIds, setBusyIds] = useState<Record<string, boolean>>({});

  const toggle = async (task: Task) => {
    if (readOnly || busyIds[task.id]) return;
    setBusyIds((prev) => ({ ...prev, [task.id]: true }));
    try {
      await onToggleCompleted(task);
    } catch (error) {
      onError(toAppError(error).message);
    } finally {
      setBusyIds((prev) => {
        const next = { ...prev };
        delete next[task.id];
        return next;
      });
    }
  };

  return { busyIds, toggle };
}
