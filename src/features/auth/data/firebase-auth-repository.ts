import {
  type Auth,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';

import { toAppError } from '@/core/errors/app-error';

import type { AuthRepository } from '../domain/auth-repository';

export const createFirebaseAuthRepository = (auth: Auth): AuthRepository => ({
  observe: (onChange) =>
    onAuthStateChanged(auth, (user) =>
      onChange(user ? { id: user.uid, email: user.email ?? '' } : null),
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
});
