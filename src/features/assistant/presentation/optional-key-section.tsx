import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';

import { layout, spacing, useAppTheme } from '@/core/theme/theme';

import { type ApiKeyDraft, ApiKeyInput } from './api-key-input';

interface OptionalKeySectionProps {
  draft: ApiKeyDraft;
  onChange: (draft: ApiKeyDraft) => void;
}

/** Stays closed on the sign-up form, because the key can also be added later. */
export function OptionalKeySection({ draft, onChange }: OptionalKeySectionProps) {
  const { colors } = useAppTheme();
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <Button
        mode="text"
        icon="robot-outline"
        onPress={() => setOpen(true)}
        contentStyle={styles.buttonContent}
      >
        Set up the AI assistant (optional)
      </Button>
    );
  }

  return (
    <View style={styles.section}>
      <ApiKeyInput label="AI key (optional)" draft={draft} onChange={onChange} />
      <Text variant="bodySmall" style={{ color: colors.onSurfaceVariant }}>
        The key is stored only on this device. You can also add it later in Settings.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  buttonContent: {
    minHeight: layout.minTouchTarget,
  },
  section: {
    gap: spacing.sm,
  },
});
