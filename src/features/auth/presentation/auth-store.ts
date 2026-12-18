import { createStore } from 'zustand/vanilla';

import { toAppError } from '@/core/errors/app-error';

import type { AuthRepository, AuthUser } from '../domain/auth-repository';

export interface AuthState {
  status: 'loading' | 'signedOut' | 'signedIn';
  user: AuthUser | null;
  /** Follows the signed-in user. Returns a function that stops. */
  start: () => () => void;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  updateName: (name: string) => Promise<void>;
}

export const createAuthStore = (repository: AuthRepository) =>
  createStore<AuthState>()((set, get) => ({
    status: 'loading',
    user: null,
    start: () =>
      repository.observe((user) => set({ user, status: user ? 'signedIn' : 'signedOut' })),
    async signUp(email, password, name) {
      try {
        await repository.signUp(email, password);
      } catch (error) {
        throw toAppError(error);
      }
      const trimmed = name.trim();
      if (!trimmed) return;
      try {
        await repository.updateName(trimmed);
        const { user } = get();
        if (user) set({ user: { ...user, name: trimmed } });
      } catch {
        // The account exists already. A name that failed to save can be set later in Profile.
      }
    },
    async signIn(email, password) {
      try {
        await repository.signIn(email, password);
      } catch (error) {
        throw toAppError(error);
      }
    },
    async updateName(name) {
      try {
        await repository.updateName(name);
      } catch (error) {
        throw toAppError(error);
      }
      // Firebase does not notify observers when only the profile changes, so update state here.
      const { user } = get();
      if (user) set({ user: { ...user, name } });
    },
  }));
