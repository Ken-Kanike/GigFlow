import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useStore } from 'zustand';

import { aiSettingsStore, authStore, signOut } from '@/core/di/container';
import { useAppearanceStore } from '@/core/theme/appearance-store';
import { SettingsScreen } from '@/core/ui/settings-screen';
import { useSnackbarStore } from '@/core/ui/snackbar-store';
import { PROVIDER_INFO } from '@/features/assistant/domain/ai-provider';

export default function SettingsRoute() {
  const router = useRouter();
  const user = useStore(authStore, (state) => state.user);
  const activeProvider = useStore(aiSettingsStore, (state) => state.active);
  const appearance = useAppearanceStore((state) => state.mode);
  const setMode = useAppearanceStore((state) => state.setMode);
  const showSnackbar = useSnackbarStore((state) => state.show);
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <SettingsScreen
      name={user?.name ?? ''}
      email={user?.email ?? ''}
      assistantStatus={
        activeProvider
          ? `Using ${PROVIDER_INFO[activeProvider].name}`
          : 'Add a free Groq or Gemini key'
      }
      appearance={appearance}
      appVersion={appVersion}
      onChangeAppearance={setMode}
      onSignOut={signOut}
      onOpenProfile={() => router.push('/profile')}
      onOpenAssistantSetup={() => router.push('/assistant-setup')}
      onError={showSnackbar}
    />
  );
}
