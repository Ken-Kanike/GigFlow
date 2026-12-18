import { Pressable, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Icon, Text } from 'react-native-paper';

import { spacing, useAppTheme } from '@/core/theme/theme';

interface SettingsRowProps {
  icon: string;
  title: string;
  subtitle?: string;
  tone?: 'default' | 'danger';
  busy?: boolean;
  showChevron?: boolean;
  onPress: () => void;
}

export function SettingsRow({
  icon,
  title,
  subtitle,
  tone = 'default',
  busy = false,
  showChevron = false,
  onPress,
}: SettingsRowProps) {
  const theme = useAppTheme();
  const accent = tone === 'danger' ? theme.colors.error : theme.colors.primary;
  const titleColor = tone === 'danger' ? theme.colors.error : theme.colors.onSurface;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      aria-busy={busy}
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: theme.surfaces.pressed }]}
    >
      {busy ? (
        <ActivityIndicator size={22} color={accent} />
      ) : (
        <Icon source={icon} size={22} color={accent} />
      )}
      <View style={styles.text}>
        <Text variant="titleMedium" style={{ color: titleColor }}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {showChevron ? (
        <Icon source="chevron-right" size={22} color={theme.colors.onSurfaceVariant} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  text: {
    flex: 1,
  },
});
