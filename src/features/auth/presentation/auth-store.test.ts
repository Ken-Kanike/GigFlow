import { AppError } from '@/core/errors/app-error';

import type { AuthRepository, AuthUser } from '../domain/auth-repository';
import { createAuthStore } from './auth-store';

function setup() {
  let emit: (user: AuthUser | null) => void = () => undefined;
  const unsubscribe = jest.fn();
  const signUp = jest.fn<Promise<void>, [string, string]>().mockResolvedValue(undefined);
  const signIn = jest.fn<Promise<void>, [string, string]>().mockResolvedValue(undefined);
  const updateName = jest.fn<Promise<void>, [string]>().mockResolvedValue(undefined);
  const signOut = jest.fn<Promise<void>, []>().mockResolvedValue(undefined);
  const repository: AuthRepository = {
    observe: (onChange) => {
      emit = onChange;
      return unsubscribe;
    },
    signUp,
    signIn,
    signOut,
    updateName,
  };
  const store = createAuthStore(repository);
  return {
    store,
    signUp,
    signIn,
    updateName,
    unsubscribe,
    emit: (user: AuthUser | null) => emit(user),
  };
}

describe('createAuthStore', () => {
  it('starts loading and tracks signed-in and signed-out changes', () => {
    const { store, emit, unsubscribe } = setup();
    expect(store.getState()).toMatchObject({ status: 'loading', user: null });

    const stop = store.getState().start();
    emit({ id: 'u1', email: 'worker@example.com', name: '' });
    expect(store.getState()).toMatchObject({
      status: 'signedIn',
      user: { id: 'u1', email: 'worker@example.com', name: '' },
    });

    emit(null);
    expect(store.getState()).toMatchObject({ status: 'signedOut', user: null });

    stop();
    expect(unsubscribe).toHaveBeenCalled();
  });

  it('delegates signUp and signIn and normalizes errors to AppError', async () => {
    const { store, signUp, signIn } = setup();
    await store.getState().signUp('worker@example.com', 'password123', '');
    expect(signUp).toHaveBeenCalledWith('worker@example.com', 'password123');

    await store.getState().signIn('worker@example.com', 'password123');
    expect(signIn).toHaveBeenCalledWith('worker@example.com', 'password123');

    signIn.mockRejectedValueOnce({ code: 'auth/invalid-credential' });
    await expect(store.getState().signIn('worker@example.com', 'wrong')).rejects.toThrow(AppError);
  });

  it('saves a trimmed name after sign-up and skips it when empty', async () => {
    const { store, updateName } = setup();
    await store.getState().signUp('worker@example.com', 'password123', '  Ana ');
    expect(updateName).toHaveBeenCalledWith('Ana');

    updateName.mockClear();
    await store.getState().signUp('worker@example.com', 'password123', '   ');
    expect(updateName).not.toHaveBeenCalled();
  });

  it('still succeeds when sign-up works but saving the name fails', async () => {
    const { store, updateName } = setup();
    updateName.mockRejectedValueOnce(new Error('network'));
    await expect(
      store.getState().signUp('worker@example.com', 'password123', 'Ana'),
    ).resolves.toBeUndefined();
  });

  it('updateName saves and updates the user in state', async () => {
    const { store, emit, updateName } = setup();
    store.getState().start();
    emit({ id: 'u1', email: 'worker@example.com', name: '' });

    await store.getState().updateName('Ana');
    expect(updateName).toHaveBeenCalledWith('Ana');
    expect(store.getState().user).toEqual({ id: 'u1', email: 'worker@example.com', name: 'Ana' });
  });

  it('updateName normalizes errors and leaves state unchanged', async () => {
    const { store, emit, updateName } = setup();
    store.getState().start();
    emit({ id: 'u1', email: 'worker@example.com', name: 'Old' });
    updateName.mockRejectedValueOnce({ code: 'auth/network-request-failed' });

    await expect(store.getState().updateName('New')).rejects.toThrow(AppError);
    expect(store.getState().user?.name).toBe('Old');
  });
});
