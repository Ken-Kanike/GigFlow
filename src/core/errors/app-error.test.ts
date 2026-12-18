import { AppError, toAppError, withTimeout } from './app-error';

describe('toAppError', () => {
  it('returns an existing AppError unchanged', () => {
    const existing = new AppError('custom', 'Already mapped.');
    expect(toAppError(existing)).toBe(existing);
  });

  it.each([
    ['auth/invalid-credential', 'Incorrect email or password.'],
    ['auth/user-not-found', 'Incorrect email or password.'],
    ['auth/wrong-password', 'Incorrect email or password.'],
    ['auth/email-already-in-use', 'An account with this email already exists. Sign in instead.'],
    ['auth/invalid-email', 'Enter a valid email address.'],
    ['auth/weak-password', 'Choose a stronger password with at least 8 characters.'],
    [
      'auth/password-does-not-meet-requirements',
      'Choose a stronger password with at least 8 characters.',
    ],
    ['auth/too-many-requests', 'Too many attempts. Wait a few minutes, then try again.'],
    [
      'auth/network-request-failed',
      "We couldn't connect. Check your internet connection and try again.",
    ],
    ['unavailable', "We couldn't connect. Check your internet connection and try again."],
    ['permission-denied', "You don't have access to this task. Sign in again."],
    ['auth/internal-error', 'Something went wrong. Try again.'],
  ])('maps Firebase code %s to a safe message', (code, expectedMessage) => {
    const result = toAppError({ code, message: 'raw firebase details' });
    expect(result).toBeInstanceOf(AppError);
    expect(result.code).toBe(code);
    expect(result.message).toBe(expectedMessage);
  });

  it('maps non-Firebase and unknown errors to the generic message', () => {
    expect(toAppError(new Error('boom'))).toMatchObject({
      code: 'unknown',
      message: 'Something went wrong. Try again.',
    });
    expect(toAppError('string-error')).toMatchObject({
      code: 'unknown',
      message: 'Something went wrong. Try again.',
    });
    expect(toAppError(null)).toMatchObject({
      code: 'unknown',
      message: 'Something went wrong. Try again.',
    });
  });
});

describe('withTimeout', () => {
  it('resolves with the underlying value before the deadline', async () => {
    await expect(withTimeout(Promise.resolve('saved'), 100)).resolves.toBe('saved');
  });

  it('rejects with the offline timeout AppError when the promise hangs', async () => {
    const hanging = new Promise<void>(() => undefined);
    await expect(withTimeout(hanging, 15)).rejects.toMatchObject({
      code: 'timeout',
      message:
        "This is taking longer than usual. Keep the app open and we'll finish saving when you're back online.",
    });
  });
});
