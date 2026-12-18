import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  type Firestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { z } from 'zod';

import { PRIORITIES, type Task, type TaskInput } from '../domain/task';
import type { TaskRepository } from '../domain/task-repository';

const taskDocument = z.object({
  title: z.string(),
  description: z.string(),
  dueDate: z.string(),
  priority: z.enum(PRIORITIES),
  completed: z.boolean(),
  startTime: z.string().nullable().default(null),
  endTime: z.string().nullable().default(null),
});

/** A task for any time has no time fields at all, so documents from before times stay valid. */
function toDocument({ startTime, endTime, ...fields }: TaskInput) {
  return {
    ...fields,
    ...(startTime ? { startTime } : {}),
    ...(startTime && endTime ? { endTime } : {}),
  };
}

export function createFirestoreTaskRepository(db: Firestore): TaskRepository {
  const tasksOf = (userId: string) => collection(db, 'users', userId, 'tasks');
  const taskOf = (userId: string, taskId: string) => doc(db, 'users', userId, 'tasks', taskId);

  return {
    subscribe(userId, onTasks, onError) {
      // Offline, Firestore first reports an empty in-memory cache. Wait for one server
      // snapshot so that an empty result never replaces the tasks saved on the device.
      let hasServerData = false;
      return onSnapshot(
        query(tasksOf(userId), orderBy('dueDate', 'asc')),
        { includeMetadataChanges: true },
        (snapshot) => {
          hasServerData ||= !snapshot.metadata.fromCache;
          if (!hasServerData) return;
          const tasks: Task[] = [];
          snapshot.forEach((item) => {
            const parsed = taskDocument.safeParse(item.data());
            if (parsed.success) tasks.push({ id: item.id, ...parsed.data });
          });
          onTasks(tasks);
        },
        onError,
      );
    },
    async create(userId, input) {
      await addDoc(tasksOf(userId), {
        ...toDocument(input),
        completed: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    },
    async update(userId, taskId, input) {
      await updateDoc(taskOf(userId, taskId), {
        startTime: deleteField(),
        endTime: deleteField(),
        ...toDocument(input),
        updatedAt: serverTimestamp(),
      });
    },
    async setCompleted(userId, taskId, completed) {
      await updateDoc(taskOf(userId, taskId), { completed, updatedAt: serverTimestamp() });
    },
    async remove(userId, taskId) {
      await deleteDoc(taskOf(userId, taskId));
    },
  };
}
