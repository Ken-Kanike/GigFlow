import { createStore } from 'zustand/vanilla';

import { toAppError } from '@/core/errors/app-error';

import type { AuthRepository, AuthUser } from '../domain/auth-repository';

export interface AuthState {
  status: 'loading' | 'signedOut' | 'signedIn';
  user: AuthUser | null;
  /** Follows the signed-in user. Returns a function that stops. */
  start: () => () => void;
  signUp: (email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
}

export const createAuthStore = (repository: AuthRepository) =>
  createStore<AuthState>()((set) => ({
    status: 'loading',
    user: null,
    start: () =>
      repository.observe((user) => set({ user, status: user ? 'signedIn' : 'signedOut' })),
    async signUp(email, password) {
      try {
        await repository.signUp(email, password);
      } catch (error) {
        throw toAppError(error);
      }
    },
    async signIn(email, password) {
      try {
        await repository.signIn(email, password);
      } catch (error) {
        throw toAppError(error);
      }
    },
  }));
