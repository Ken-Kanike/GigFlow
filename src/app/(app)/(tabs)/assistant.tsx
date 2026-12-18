import { useIsFocused, useRouter } from 'expo-router';
import { useStore } from 'zustand';

import { aiSettingsStore, assistantStore } from '@/core/di/container';
import { useIsOffline } from '@/core/network/use-is-offline';
import { useSnackbarStore } from '@/core/ui/snackbar-store';
import { PROVIDER_INFO } from '@/features/assistant/domain/ai-provider';
import { AssistantScreen } from '@/features/assistant/presentation/assistant-screen';

export default function AssistantRoute() {
  const router = useRouter();
  const { items, busy, pendingDelete, send, transcribe, answerDelete } = useStore(assistantStore);
  const loaded = useStore(aiSettingsStore, (state) => state.loaded);
  const active = useStore(aiSettingsStore, (state) => state.active);
  const isOffline = useIsOffline();
  const isFocused = useIsFocused();
  const showSnackbar = useSnackbarStore((state) => state.show);

  if (!loaded) return null;

  return (
    <AssistantScreen
      items={items}
      busy={busy}
      pendingDelete={pendingDelete}
      providerName={active && PROVIDER_INFO[active].name}
      offline={isOffline}
      active={isFocused}
      onSend={(text) => void send(text)}
      onTranscribe={transcribe}
      onError={showSnackbar}
      onAnswerDelete={answerDelete}
      onOpenSetup={() => router.push('/assistant-setup')}
    />
  );
}
