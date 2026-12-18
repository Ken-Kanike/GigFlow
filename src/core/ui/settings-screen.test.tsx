import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/core/theme/theme';

import { SettingsScreen } from './settings-screen';

describe('SettingsScreen', () => {
  it('shows email, app version, appearance choices, and sign-out action', async () => {
    const onChangeAppearance = jest.fn().mockResolvedValue(undefined);
    const onSignOut = jest.fn().mockResolvedValue(undefined);

    await render(
      <PaperProvider theme={lightTheme}>
        <SettingsScreen
          email="worker@example.com"
          appearance="system"
          appVersion="1.0.0"
          onChangeAppearance={onChangeAppearance}
          onSignOut={onSignOut}
          onError={jest.fn()}
        />
      </PaperProvider>,
    );

    expect(screen.getByText('worker@example.com')).toBeTruthy();
    expect(screen.getByText('Version 1.0.0')).toBeTruthy();

    await fireEvent.press(screen.getByText('Dark'));
    expect(onChangeAppearance).toHaveBeenCalledWith('dark');

    await fireEvent.press(screen.getByText('Sign out'));
    await waitFor(() => {
      expect(onSignOut).toHaveBeenCalledTimes(1);
    });
  });
});
