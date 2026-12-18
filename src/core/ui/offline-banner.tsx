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
    <View style={styles.outer}>
      <View
        accessibilityRole="alert"
        style={[
          styles.banner,
          {
            backgroundColor: theme.glass.heroBg,
            borderColor: theme.glass.borderStrong,
          },
        ]}
      >
        <Icon source="wifi-off" size={18} color={theme.colors.primary} />
        <Text variant="bodyMedium" style={styles.text}>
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
    maxWidth: layout.maxWidth,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.badge + 4,
    borderWidth: 1,
  },
  text: {
    flex: 1,
  },
});
