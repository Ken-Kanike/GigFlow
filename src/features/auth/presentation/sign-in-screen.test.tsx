import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { AppError } from '@/core/errors/app-error';
import { lightTheme } from '@/core/theme/theme';

import { SignInScreen } from './sign-in-screen';

async function renderSignIn(onSignIn = jest.fn().mockResolvedValue(undefined)) {
  const onSwitchToSignUp = jest.fn();
  await render(
    <PaperProvider theme={lightTheme}>
      <SignInScreen onSignIn={onSignIn} onSwitchToSignUp={onSwitchToSignUp} />
    </PaperProvider>,
  );
  return { onSignIn, onSwitchToSignUp };
}

describe('SignInScreen', () => {
  it('shows validation errors when submitted empty', async () => {
    const { onSignIn } = await renderSignIn();

    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Enter your email address.')).toBeTruthy();
    expect(screen.getByText('Enter your password.')).toBeTruthy();
    expect(onSignIn).not.toHaveBeenCalled();
  });

  it('toggles password visibility and submits trimmed email and password', async () => {
    const { onSignIn } = await renderSignIn();

    await fireEvent.changeText(screen.getByLabelText('Email'), '  worker@example.com  ');
    await fireEvent.changeText(screen.getByLabelText('Password'), 'secret123');
    await fireEvent.press(screen.getByLabelText('Show password'));
    expect(screen.getByLabelText('Hide password')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => {
      expect(onSignIn).toHaveBeenCalledWith('worker@example.com', 'secret123');
    });
  });

  it('displays server errors above the submit button', async () => {
    const onSignIn = jest
      .fn()
      .mockRejectedValue(new AppError('auth/invalid-credential', 'Incorrect email or password.'));
    await renderSignIn(onSignIn);

    await fireEvent.changeText(screen.getByLabelText('Email'), 'worker@example.com');
    await fireEvent.changeText(screen.getByLabelText('Password'), 'wrong');
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Incorrect email or password.')).toBeTruthy();
  });
});
