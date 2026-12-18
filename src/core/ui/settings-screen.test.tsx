import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/core/theme/theme';

import { SettingsScreen } from './settings-screen';

async function renderSettings(overrides: { name?: string } = {}) {
  const props = {
    name: overrides.name ?? '',
    email: 'worker@example.com',
    assistantStatus: 'No keys added',
    appearance: 'system' as const,
    appVersion: '1.0.0',
    onChangeAppearance: jest.fn().mockResolvedValue(undefined),
    onSignOut: jest.fn().mockResolvedValue(undefined),
    onOpenProfile: jest.fn(),
    onOpenAssistantSetup: jest.fn(),
    onError: jest.fn(),
  };
  await render(
    <PaperProvider theme={lightTheme}>
      <SettingsScreen {...props} />
    </PaperProvider>,
  );
  return props;
}

describe('SettingsScreen', () => {
  it('shows email, app version, appearance choices, and sign-out action', async () => {
    const { onChangeAppearance, onSignOut } = await renderSettings();

    expect(screen.getByText('worker@example.com')).toBeTruthy();
    expect(screen.getByText('Version 1.0.0')).toBeTruthy();

    await fireEvent.press(screen.getByText('Dark'));
    expect(onChangeAppearance).toHaveBeenCalledWith('dark');

    await fireEvent.press(screen.getByText('Sign out'));
    await waitFor(() => {
      expect(onSignOut).toHaveBeenCalledTimes(1);
    });
  });

  it('shows the name above the email when a name is set', async () => {
    await renderSettings({ name: 'Ana Silva' });
    expect(screen.getByText('Ana Silva')).toBeTruthy();
    expect(screen.getByText('worker@example.com')).toBeTruthy();
  });

  it('opens the profile from the profile card', async () => {
    const { onOpenProfile } = await renderSettings();
    await fireEvent.press(screen.getByRole('button', { name: 'Edit profile' }));
    expect(onOpenProfile).toHaveBeenCalledTimes(1);
  });

  it('shows the AI keys row with its status and opens setup', async () => {
    const { onOpenAssistantSetup } = await renderSettings();
    expect(screen.getByText('AI assistant')).toBeTruthy();
    expect(screen.getByText('No keys added')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'AI keys' }));
    expect(onOpenAssistantSetup).toHaveBeenCalledTimes(1);
  });
});
