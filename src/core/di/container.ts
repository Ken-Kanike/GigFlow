import { auth } from '@/core/firebase/auth';
import { db } from '@/core/firebase/firestore';
import { createFirebaseAuthRepository } from '@/features/auth/data/firebase-auth-repository';
import { createAuthStore } from '@/features/auth/presentation/auth-store';
import { asyncStorageTaskCache } from '@/features/tasks/data/async-storage-task-cache';
import { createFirestoreTaskRepository } from '@/features/tasks/data/firestore-task-repository';
import { createTasksStore } from '@/features/tasks/presentation/tasks-store';

import { createSignOut } from './sign-out';

const authRepository = createFirebaseAuthRepository(auth);

export const authStore = createAuthStore(authRepository);
export const tasksStore = createTasksStore(
  createFirestoreTaskRepository(db),
  asyncStorageTaskCache,
);
export const signOut = createSignOut(authRepository, authStore, asyncStorageTaskCache);
