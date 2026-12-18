import { useRouter } from 'expo-router';
import { useState } from 'react';

import { aiSettingsStore, authStore } from '@/core/di/container';
import { toAppError } from '@/core/errors/app-error';
import { useSnackbarStore } from '@/core/ui/snackbar-store';
import type { ApiKeyDraft } from '@/features/assistant/presentation/api-key-input';
import { OptionalKeySection } from '@/features/assistant/presentation/optional-key-section';
import { SignUpScreen } from '@/features/auth/presentation/sign-up-screen';

/** The account exists at this point, so a bad key must not look like a failed sign-up. */
async function saveFirstKey({ provider, key }: ApiKeyDraft) {
  const { show } = useSnackbarStore.getState();
  try {
    const userId = authStore.getState().user?.id;
    if (userId) await aiSettingsStore.getState().load(userId);
    await aiSettingsStore.getState().addKeys(provider, key);
    show('Account created. The AI assistant is ready.');
  } catch (error) {
    show(`Account created, but the AI key wasn't saved. ${toAppError(error).message}`);
  }
}

export default function SignUpRoute() {
  const router = useRouter();
  const [draft, setDraft] = useState<ApiKeyDraft>({ provider: 'groq', key: '' });

  return (
    <SignUpScreen
      onSignUp={async ({ name, email, password }) => {
        await authStore.getState().signUp(email, password, name);
        if (draft.key.trim()) void saveFirstKey(draft);
      }}
      onSwitchToSignIn={() => router.replace('/sign-in')}
      extraFields={<OptionalKeySection draft={draft} onChange={setDraft} />}
    />
  );
}
