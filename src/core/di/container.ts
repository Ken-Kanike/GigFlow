import { getDevAiKeys } from '@/core/config/dev-ai-keys';
import { auth } from '@/core/firebase/auth';
import { db } from '@/core/firebase/firestore';
import { keyVault } from '@/features/assistant/data/key-vault';
import { createOpenAiCompatibleClient } from '@/features/assistant/data/openai-compatible-client';
import { createAiSettings } from '@/features/assistant/presentation/ai-settings-store';
import { createAssistantStore } from '@/features/assistant/presentation/assistant-store';
import { createFirebaseAuthRepository } from '@/features/auth/data/firebase-auth-repository';
import { createAuthStore } from '@/features/auth/presentation/auth-store';
import { asyncStorageTaskCache } from '@/features/tasks/data/async-storage-task-cache';
import { createFirestoreTaskRepository } from '@/features/tasks/data/firestore-task-repository';
import { createTasksStore } from '@/features/tasks/presentation/tasks-store';

import { createSignOut } from './sign-out';

const authRepository = createFirebaseAuthRepository(auth);
const chatClient = createOpenAiCompatibleClient();
const aiSettings = createAiSettings({
  vault: keyVault,
  client: chatClient,
  devKeys: getDevAiKeys(),
});

export const authStore = createAuthStore(authRepository);
export const tasksStore = createTasksStore(
  createFirestoreTaskRepository(db),
  asyncStorageTaskCache,
);
export const aiSettingsStore = aiSettings.store;
export const assistantStore = createAssistantStore({
  client: chatClient,
  getConnection: aiSettings.getConnection,
  getUserName: () => authStore.getState().user?.name ?? '',
  actions: {
    getTasks: () => tasksStore.getState().tasks,
    create: (input) => tasksStore.getState().create(input),
    update: (taskId, input) => tasksStore.getState().update(taskId, input),
    setCompleted: (taskId, completed) => tasksStore.getState().setCompleted(taskId, completed),
    remove: (taskId) => tasksStore.getState().remove(taskId),
  },
});
export const signOut = createSignOut(authRepository, authStore, asyncStorageTaskCache);
