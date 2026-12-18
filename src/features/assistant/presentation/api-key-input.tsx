import { Linking, StyleSheet, View } from 'react-native';
import { Button } from 'react-native-paper';

import { layout, spacing } from '@/core/theme/theme';
import { FormTextField } from '@/core/ui/form-text-field';
import { SegmentedControl } from '@/core/ui/segmented-control';

import {
  AI_PROVIDERS,
  type AiProvider,
  detectProvider,
  PROVIDER_INFO,
} from '../domain/ai-provider';

export interface ApiKeyDraft {
  provider: AiProvider;
  key: string;
}

interface ApiKeyInputProps {
  draft: ApiKeyDraft;
  onChange: (draft: ApiKeyDraft) => void;
  label: string;
  errorMessage?: string;
  disabled?: boolean;
}

/** A pasted key selects its own provider. */
export function ApiKeyInput({
  draft,
  onChange,
  label,
  errorMessage,
  disabled = false,
}: ApiKeyInputProps) {
  const info = PROVIDER_INFO[draft.provider];

  return (
    <View style={styles.container}>
      <SegmentedControl
        accessibilityLabel="AI provider"
        value={draft.provider}
        onChange={(provider) => onChange({ ...draft, provider })}
        disabled={disabled}
        options={AI_PROVIDERS.map((value) => ({ value, label: PROVIDER_INFO[value].name }))}
      />
      <FormTextField
        label={label}
        icon="key-outline"
        placeholder={info.keyPlaceholder}
        value={draft.key}
        onChangeText={(key) => onChange({ key, provider: detectProvider(key) ?? draft.provider })}
        errorMessage={errorMessage}
        isPassword
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        disabled={disabled}
      />
      <Button
        mode="text"
        compact
        icon="open-in-new"
        onPress={() => void Linking.openURL(info.keyUrl)}
        contentStyle={styles.link}
        style={styles.linkButton}
      >
        Get a free {info.name} key
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  link: {
    minHeight: layout.minTouchTarget,
  },
  linkButton: {
    alignSelf: 'flex-start',
  },
});
