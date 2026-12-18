import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { layout, spacing, useAppTheme } from '@/core/theme/theme';

import { IconButton } from './primitives';

/** Height of the header, for keyboard offsets in screens that sit below it. */
export function useAppHeaderHeight(): number {
  return useSafeAreaInsets().top + layout.minTouchTarget + 2 * spacing.md;
}

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  leading?: ReactNode;
}

export function AppHeader({ title, subtitle, onBack, leading }: AppHeaderProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.outer,
        { paddingTop: insets.top + spacing.md, backgroundColor: theme.colors.background },
      ]}
    >
      <View style={styles.inner}>
        {onBack ? (
          <IconButton icon="arrow-left" accessibilityLabel="Back" onPress={onBack} />
        ) : (
          leading
        )}
        <View style={styles.text}>
          <Text variant="headlineSmall" accessibilityRole="header" numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text
              variant="bodySmall"
              numberOfLines={1}
              style={{ color: theme.colors.onSurfaceVariant }}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    alignItems: 'center',
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.md,
  },
  inner: {
    width: '100%',
    maxWidth: layout.maxWidth - 2 * layout.screenPadding,
    minHeight: layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  text: {
    flex: 1,
  },
});
