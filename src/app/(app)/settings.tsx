import Constants from 'expo-constants';
import { useStore } from 'zustand';

import { authStore, signOut } from '@/core/di/container';
import { useAppearanceStore } from '@/core/theme/appearance-store';
import { SettingsScreen } from '@/core/ui/settings-screen';
import { useSnackbarStore } from '@/core/ui/snackbar-store';

export default function SettingsRoute() {
  const email = useStore(authStore, (state) => state.user?.email ?? '');
  const appearance = useAppearanceStore((state) => state.mode);
  const setMode = useAppearanceStore((state) => state.setMode);
  const showSnackbar = useSnackbarStore((state) => state.show);
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <SettingsScreen
      email={email}
      appearance={appearance}
      appVersion={appVersion}
      onChangeAppearance={setMode}
      onSignOut={signOut}
      onError={showSnackbar}
    />
  );
}
