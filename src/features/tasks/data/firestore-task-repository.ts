import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  type Firestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { z } from 'zod';

import { PRIORITIES, type Task } from '../domain/task';
import type { TaskRepository } from '../domain/task-repository';

const taskDocument = z.object({
  title: z.string(),
  description: z.string(),
  dueDate: z.string(),
  priority: z.enum(PRIORITIES),
  completed: z.boolean(),
});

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
        ...input,
        completed: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    },
    async update(userId, taskId, input) {
      await updateDoc(taskOf(userId, taskId), { ...input, updatedAt: serverTimestamp() });
    },
    async setCompleted(userId, taskId, completed) {
      await updateDoc(taskOf(userId, taskId), { completed, updatedAt: serverTimestamp() });
    },
    async remove(userId, taskId) {
      await deleteDoc(taskOf(userId, taskId));
    },
  };
}
