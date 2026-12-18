import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { toAppError } from '@/core/errors/app-error';
import { layout, spacing, useAppTheme } from '@/core/theme/theme';
import { GradientButton } from '@/core/ui/primitives';
import { SegmentedControl } from '@/core/ui/segmented-control';

import { AI_PROVIDERS, PROVIDER_INFO } from '../domain/ai-provider';
import type { AiSettingsState } from './ai-settings-store';
import { type ApiKeyDraft, ApiKeyInput } from './api-key-input';
import { SavedKeys } from './saved-keys';

type AssistantSetupScreenProps = Pick<
  AiSettingsState,
  'active' | 'savedHints' | 'devKeyCounts' | 'addKeys' | 'removeKey' | 'setActive'
> & {
  onMessage: (message: string) => void;
};

export function AssistantSetupScreen({
  active,
  savedHints,
  devKeyCounts,
  addKeys,
  removeKey,
  setActive,
  onMessage,
}: AssistantSetupScreenProps) {
  const { colors } = useAppTheme();
  const [draft, setDraft] = useState<ApiKeyDraft>({ provider: active ?? 'groq', key: '' });
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const muted = { color: colors.onSurfaceVariant };
  const usable = AI_PROVIDERS.filter(
    (provider) => savedHints[provider].length + devKeyCounts[provider] > 0,
  );

  const run = async (action: () => Promise<void>, success: string) => {
    if (busy) return;
    setBusy(true);
    setError(undefined);
    try {
      await action();
      onMessage(success);
    } catch (cause) {
      setError(toAppError(cause).message);
    }
    setBusy(false);
  };

  const addDraft = async () => {
    await addKeys(draft.provider, draft.key);
    setDraft({ ...draft, key: '' });
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container}>
        <Text variant="bodyMedium" style={muted}>
          The assistant uses your own free key. Keys are stored only on this device and are sent
          only to the provider you choose. Add several keys, and the next one takes over when one
          reaches its free limit.
        </Text>

        {usable.length > 1 && active ? (
          <View style={styles.section}>
            <Text variant="titleSmall" style={muted}>
              Answers come from
            </Text>
            <SegmentedControl
              accessibilityLabel="Provider for answers"
              value={active}
              disabled={busy}
              onChange={(provider) =>
                void run(() => setActive(provider), `Now using ${PROVIDER_INFO[provider].name}`)
              }
              options={usable.map((value) => ({ value, label: PROVIDER_INFO[value].name }))}
            />
          </View>
        ) : null}

        <SavedKeys
          hints={savedHints}
          disabled={busy}
          onRemove={(provider, index) =>
            void run(() => removeKey(provider, index), 'API key removed')
          }
        />

        <View style={styles.section}>
          <Text variant="titleSmall" style={muted}>
            Add a key
          </Text>
          <ApiKeyInput
            label="API key"
            draft={draft}
            onChange={(next) => {
              setDraft(next);
              setError(undefined);
            }}
            errorMessage={error}
            disabled={busy}
          />
          <GradientButton
            label="Check and save"
            onPress={() => void run(addDraft, 'API key saved on this device')}
            loading={busy}
            disabled={busy || draft.key.trim().length === 0}
          />
        </View>

        {devKeyCounts.groq + devKeyCounts.gemini > 0 ? (
          <Text variant="bodySmall" style={muted}>
            Development mode: {devKeyCounts.groq} Groq and {devKeyCounts.gemini} Gemini keys from
            .env are also in use. The production app never includes them.
          </Text>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
  },
  container: {
    width: '100%',
    maxWidth: layout.maxWidth - 2 * layout.screenPadding,
    gap: spacing.xl,
  },
  section: {
    gap: spacing.md,
  },
});
