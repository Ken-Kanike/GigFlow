import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { AppError } from '@/core/errors/app-error';
import { lightTheme } from '@/core/theme/theme';

import { ProfileScreen } from './profile-screen';

async function renderProfile(onSave = jest.fn().mockResolvedValue(undefined)) {
  const onError = jest.fn();
  await render(
    <PaperProvider theme={lightTheme}>
      <ProfileScreen name="Ana" email="ana@example.com" onSave={onSave} onError={onError} />
    </PaperProvider>,
  );
  return { onSave, onError };
}

describe('ProfileScreen', () => {
  it('shows the name and the read-only email', async () => {
    await renderProfile();
    expect(screen.getByLabelText('Name').props.value).toBe('Ana');
    expect(screen.getByText('ana@example.com')).toBeTruthy();
    expect(screen.getByText('Used to sign in')).toBeTruthy();
  });

  it('saves a trimmed name', async () => {
    const { onSave } = await renderProfile();
    await fireEvent.changeText(screen.getByLabelText('Name'), '  Ana Silva ');
    await fireEvent.press(screen.getByRole('button', { name: 'Save profile' }));
    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith('Ana Silva');
    });
  });

  it('rejects a name over 50 characters', async () => {
    const { onSave } = await renderProfile();
    await fireEvent.changeText(screen.getByLabelText('Name'), 'a'.repeat(51));
    await fireEvent.press(screen.getByRole('button', { name: 'Save profile' }));
    expect(await screen.findByText('Name must be 50 characters or less.')).toBeTruthy();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('reports save errors through onError', async () => {
    const onSave = jest.fn().mockRejectedValue(new AppError('x', 'Could not save.'));
    const { onError } = await renderProfile(onSave);
    await fireEvent.press(screen.getByRole('button', { name: 'Save profile' }));
    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith('Could not save.');
    });
  });
});
