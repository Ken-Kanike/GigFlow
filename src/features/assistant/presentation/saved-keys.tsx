import { StyleSheet, View } from 'react-native';
import { IconButton, Text } from 'react-native-paper';

import { layout, spacing, useAppTheme } from '@/core/theme/theme';
import { Card } from '@/core/ui/primitives';

import { AI_PROVIDERS, type AiProvider, PROVIDER_INFO } from '../domain/ai-provider';

interface SavedKeysProps {
  hints: Record<AiProvider, string[]>;
  disabled: boolean;
  onRemove: (provider: AiProvider, index: number) => void;
}

export function SavedKeys({ hints, disabled, onRemove }: SavedKeysProps) {
  const { colors } = useAppTheme();
  const muted = { color: colors.onSurfaceVariant };
  const rows = AI_PROVIDERS.flatMap((provider) =>
    hints[provider].map((hint, index) => ({ provider, hint, index })),
  );
  if (rows.length === 0) return null;

  return (
    <View style={styles.section}>
      <Text variant="titleSmall" style={muted}>
        Saved keys
      </Text>
      <Card style={styles.card}>
        {rows.map(({ provider, hint, index }) => (
          <View key={`${provider}-${index}`} style={styles.row}>
            <View style={styles.text}>
              <Text variant="titleSmall">{PROVIDER_INFO[provider].name}</Text>
              <Text variant="bodySmall" style={muted}>
                Ends in {hint}
              </Text>
            </View>
            <IconButton
              icon="trash-can-outline"
              iconColor={colors.error}
              accessibilityLabel={`Remove ${PROVIDER_INFO[provider].name} key ending in ${hint}`}
              disabled={disabled}
              onPress={() => onRemove(provider, index)}
              style={styles.remove}
            />
          </View>
        ))}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
  card: {
    paddingLeft: spacing.lg,
    paddingVertical: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    flex: 1,
  },
  remove: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
  },
});
