import { createStore } from 'zustand/vanilla';

import { AppError, DEFAULT_TIMEOUT_MS, toAppError, withTimeout } from '@/core/errors/app-error';

import type { Task, TaskFilter, TaskInput } from '../domain/task';
import type { TaskCache } from '../domain/task-cache';
import type { TaskRepository } from '../domain/task-repository';

const DEFAULT_FILTER: TaskFilter = { priority: 'all', status: 'all' };

export interface TasksState {
  tasks: Task[];
  filter: TaskFilter;
  status: 'idle' | 'loading' | 'ready' | 'error';
  setFilter: (filter: Partial<TaskFilter>) => void;
  clearFilter: () => void;
  /** Shows saved tasks at once, then follows live updates. Returns a function that stops. */
  start: (userId: string) => () => void;
  create: (input: TaskInput) => Promise<void>;
  update: (taskId: string, input: TaskInput) => Promise<void>;
  setCompleted: (taskId: string, completed: boolean) => Promise<void>;
  remove: (taskId: string) => Promise<void>;
}

export const createTasksStore = (repository: TaskRepository, cache: TaskCache) =>
  createStore<TasksState>()((set, get) => {
    let currentUserId: string | null = null;
    let activeStop: (() => void) | null = null;

    const requireUserId = () => {
      if (!currentUserId) {
        throw new AppError(
          'permission-denied',
          "You don't have access to this task. Sign in again.",
        );
      }
      return currentUserId;
    };

    const runWrite = async (action: (userId: string) => Promise<void>) => {
      const userId = requireUserId();
      try {
        await withTimeout(action(userId), DEFAULT_TIMEOUT_MS);
      } catch (error) {
        throw toAppError(error);
      }
    };

    return {
      tasks: [],
      filter: DEFAULT_FILTER,
      status: 'idle',
      setFilter: (filter) => set((state) => ({ filter: { ...state.filter, ...filter } })),
      clearFilter: () => set({ filter: DEFAULT_FILTER }),
      start: (userId) => {
        activeStop?.();
        let active = true;
        let hasLiveTasks = false;
        currentUserId = userId;
        set({ tasks: [], status: 'loading' });

        void cache.load(userId).then((tasks) => {
          if (active && !hasLiveTasks && tasks.length > 0) set({ tasks, status: 'ready' });
        });

        const unsubscribe = repository.subscribe(
          userId,
          (tasks) => {
            if (!active) return;
            hasLiveTasks = true;
            set({ tasks, status: 'ready' });
            cache.save(userId, tasks).catch(() => undefined);
          },
          () => {
            if (active && get().tasks.length === 0) set({ status: 'error' });
          },
        );

        const stop = () => {
          if (!active) return;
          active = false;
          if (currentUserId === userId) currentUserId = null;
          if (activeStop === stop) activeStop = null;
          unsubscribe();
          set({ tasks: [], filter: DEFAULT_FILTER, status: 'idle' });
        };

        activeStop = stop;
        return () => {
          activeStop?.();
        };
      },
      create: (input) => runWrite((userId) => repository.create(userId, input)),
      update: (taskId, input) => runWrite((userId) => repository.update(userId, taskId, input)),
      setCompleted: (taskId, completed) =>
        runWrite((userId) => repository.setCompleted(userId, taskId, completed)),
      remove: (taskId) => runWrite((userId) => repository.remove(userId, taskId)),
    };
  });
