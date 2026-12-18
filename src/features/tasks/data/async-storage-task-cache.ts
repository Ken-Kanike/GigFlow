import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';

import { PRIORITIES } from '../domain/task';
import type { TaskCache } from '../domain/task-cache';

const cachedTasks = z.array(
  z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    dueDate: z.string(),
    priority: z.enum(PRIORITIES),
    completed: z.boolean(),
    startTime: z.string().nullable().default(null),
    endTime: z.string().nullable().default(null),
  }),
);

const keyFor = (userId: string) => `gigflow.tasks.v1.${userId}`;

export const asyncStorageTaskCache: TaskCache = {
  async load(userId) {
    try {
      const raw = await AsyncStorage.getItem(keyFor(userId));
      const parsed = cachedTasks.safeParse(raw ? JSON.parse(raw) : []);
      return parsed.success ? parsed.data : [];
    } catch {
      return [];
    }
  },
  save: (userId, tasks) => AsyncStorage.setItem(keyFor(userId), JSON.stringify(tasks)),
  clear: (userId) => AsyncStorage.removeItem(keyFor(userId)),
};
