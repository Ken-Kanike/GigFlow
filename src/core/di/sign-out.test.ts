import { createSignOut } from './sign-out';

describe('createSignOut', () => {
  it('reads the current user id, signs out, and clears cached tasks for that user', async () => {
    const signOutRepo = jest.fn<Promise<void>, []>().mockResolvedValue(undefined);
    const clearCache = jest.fn<Promise<void>, [string]>().mockResolvedValue(undefined);
    const signOut = createSignOut(
      { signOut: signOutRepo },
      {
        getState: () => ({
          status: 'signedIn',
          user: { id: 'ana', email: 'ana@example.com', name: '' },
          start: () => () => undefined,
          signUp: async () => undefined,
          signIn: async () => undefined,
          updateName: async () => undefined,
        }),
      },
      { clear: clearCache },
    );

    await signOut();
    expect(signOutRepo).toHaveBeenCalledTimes(1);
    expect(clearCache).toHaveBeenCalledWith('ana');
  });

  it('skips clearing cache when no user is signed in', async () => {
    const signOutRepo = jest.fn<Promise<void>, []>().mockResolvedValue(undefined);
    const clearCache = jest.fn<Promise<void>, [string]>().mockResolvedValue(undefined);
    const signOut = createSignOut(
      { signOut: signOutRepo },
      {
        getState: () => ({
          status: 'signedOut',
          user: null,
          start: () => () => undefined,
          signUp: async () => undefined,
          signIn: async () => undefined,
          updateName: async () => undefined,
        }),
      },
      { clear: clearCache },
    );

    await signOut();
    expect(signOutRepo).toHaveBeenCalledTimes(1);
    expect(clearCache).not.toHaveBeenCalled();
  });
});
