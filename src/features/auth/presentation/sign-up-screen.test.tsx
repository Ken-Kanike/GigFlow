import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { AppError } from '@/core/errors/app-error';
import { lightTheme } from '@/core/theme/theme';

import { SignUpScreen } from './sign-up-screen';

async function renderSignUp(onSignUp = jest.fn().mockResolvedValue(undefined)) {
  const onSwitchToSignIn = jest.fn();
  await render(
    <PaperProvider theme={lightTheme}>
      <SignUpScreen onSignUp={onSignUp} onSwitchToSignIn={onSwitchToSignIn} />
    </PaperProvider>,
  );
  return { onSignUp, onSwitchToSignIn };
}

describe('SignUpScreen', () => {
  it('shows validation errors when submitted empty', async () => {
    const { onSignUp } = await renderSignUp();

    await fireEvent.press(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText('Enter your email address.')).toBeTruthy();
    expect(screen.getByText('Password must be at least 8 characters.')).toBeTruthy();
    expect(screen.getByText('Confirm your password.')).toBeTruthy();
    expect(onSignUp).not.toHaveBeenCalled();
  });

  it('rejects mismatched password confirmation', async () => {
    const { onSignUp } = await renderSignUp();

    await fireEvent.changeText(screen.getByLabelText('Email'), 'worker@example.com');
    await fireEvent.changeText(screen.getByLabelText('Password'), 'password123');
    await fireEvent.changeText(screen.getByLabelText('Confirm password'), 'different123');
    await fireEvent.press(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByText('Passwords do not match.')).toBeTruthy();
    expect(onSignUp).not.toHaveBeenCalled();
  });

  it('submits trimmed name, email and password when valid', async () => {
    const { onSignUp } = await renderSignUp();

    await fireEvent.changeText(screen.getByLabelText('Name'), '  Ana Silva ');
    await fireEvent.changeText(screen.getByLabelText('Email'), '  worker@example.com ');
    await fireEvent.changeText(screen.getByLabelText('Password'), 'password123');
    await fireEvent.changeText(screen.getByLabelText('Confirm password'), 'password123');
    await fireEvent.press(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => {
      expect(onSignUp).toHaveBeenCalledWith({
        name: 'Ana Silva',
        email: 'worker@example.com',
        password: 'password123',
      });
    });
  });

  it('allows an empty name', async () => {
    const { onSignUp } = await renderSignUp();

    await fireEvent.changeText(screen.getByLabelText('Email'), 'worker@example.com');
    await fireEvent.changeText(screen.getByLabelText('Password'), 'password123');
    await fireEvent.changeText(screen.getByLabelText('Confirm password'), 'password123');
    await fireEvent.press(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => {
      expect(onSignUp).toHaveBeenCalledWith({
        name: '',
        email: 'worker@example.com',
        password: 'password123',
      });
    });
  });

  it('shows server errors above the submit button', async () => {
    const onSignUp = jest
      .fn()
      .mockRejectedValue(
        new AppError(
          'auth/email-already-in-use',
          'An account with this email already exists. Sign in instead.',
        ),
      );
    await renderSignUp(onSignUp);

    await fireEvent.changeText(screen.getByLabelText('Email'), 'worker@example.com');
    await fireEvent.changeText(screen.getByLabelText('Password'), 'password123');
    await fireEvent.changeText(screen.getByLabelText('Confirm password'), 'password123');
    await fireEvent.press(screen.getByRole('button', { name: 'Create account' }));

    expect(
      await screen.findByText('An account with this email already exists. Sign in instead.'),
    ).toBeTruthy();
  });
});
