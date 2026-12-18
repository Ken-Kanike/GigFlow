import {
  type Auth,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';

import { AppError, toAppError } from '@/core/errors/app-error';

import type { AuthRepository } from '../domain/auth-repository';

export const createFirebaseAuthRepository = (auth: Auth): AuthRepository => ({
  observe: (onChange) =>
    onAuthStateChanged(auth, (user) =>
      onChange(
        user ? { id: user.uid, email: user.email ?? '', name: user.displayName ?? '' } : null,
      ),
    ),
  async signUp(email, password) {
    try {
      await createUserWithEmailAndPassword(auth, email, password);
    } catch (error) {
      throw toAppError(error);
    }
  },
  async signIn(email, password) {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      throw toAppError(error);
    }
  },
  async signOut() {
    try {
      await signOut(auth);
    } catch (error) {
      throw toAppError(error);
    }
  },
  async updateName(name) {
    const current = auth.currentUser;
    if (!current) {
      throw new AppError('auth/no-current-user', 'You are signed out. Sign in and try again.');
    }
    try {
      await updateProfile(current, { displayName: name });
    } catch (error) {
      throw toAppError(error);
    }
  },
});
