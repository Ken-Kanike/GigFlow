import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';

interface OfflineBannerProps {
  visible: boolean;
}

export function OfflineBanner({ visible }: OfflineBannerProps) {
  const theme = useAppTheme();

  if (!visible) return null;

  return (
    <View style={[styles.outer, { backgroundColor: theme.colors.background }]}>
      <View
        accessibilityRole="alert"
        style={[
          styles.banner,
          {
            backgroundColor: theme.priorityColors.medium.container,
            borderColor: theme.surfaces.border,
          },
        ]}
      >
        <Icon source="wifi-off" size={18} color={theme.priorityColors.medium.text} />
        <Text
          variant="bodyMedium"
          style={[styles.text, { color: theme.priorityColors.medium.text }]}
        >
          You&apos;re offline. Showing your saved tasks.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    alignItems: 'center',
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.sm,
  },
  banner: {
    width: '100%',
    maxWidth: layout.maxWidth - 2 * layout.screenPadding,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.control,
    borderWidth: 1,
  },
  text: {
    flex: 1,
  },
});
