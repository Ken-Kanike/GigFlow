import { useStore } from 'zustand';

import { aiSettingsStore } from '@/core/di/container';
import { useSnackbarStore } from '@/core/ui/snackbar-store';
import { AssistantSetupScreen } from '@/features/assistant/presentation/assistant-setup-screen';

export default function AssistantSetupRoute() {
  const { loaded, active, savedHints, devKeyCounts, addKeys, removeKey, setActive } =
    useStore(aiSettingsStore);
  const showSnackbar = useSnackbarStore((state) => state.show);

  if (!loaded) return null;

  return (
    <AssistantSetupScreen
      active={active}
      savedHints={savedHints}
      devKeyCounts={devKeyCounts}
      addKeys={addKeys}
      removeKey={removeKey}
      setActive={setActive}
      onMessage={showSnackbar}
    />
  );
}
