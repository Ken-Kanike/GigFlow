import type { StoreApi } from 'zustand/vanilla';

import type { AuthRepository } from '@/features/auth/domain/auth-repository';
import type { AuthState } from '@/features/auth/presentation/auth-store';
import type { TaskCache } from '@/features/tasks/domain/task-cache';

export function createSignOut(
  authRepository: Pick<AuthRepository, 'signOut'>,
  authStore: Pick<StoreApi<AuthState>, 'getState'>,
  taskCache: Pick<TaskCache, 'clear'>,
): () => Promise<void> {
  return async () => {
    const userId = authStore.getState().user?.id;
    await authRepository.signOut();
    if (userId) {
      await taskCache.clear(userId);
    }
  };
}
