import { StyleSheet, View } from 'react-native';
import { Button, Icon, Surface, Text } from 'react-native-paper';

import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';

interface TaskEmptyStateProps {
  icon: string;
  message: string;
  actionLabel: string;
  onAction: () => void;
  actionDisabled?: boolean;
}

export function TaskEmptyState({
  icon,
  message,
  actionLabel,
  onAction,
  actionDisabled = false,
}: TaskEmptyStateProps) {
  const theme = useAppTheme();

  return (
    <View style={styles.emptyContainer}>
      <Icon source={icon} size={48} color={theme.colors.onSurfaceVariant} />
      <Text
        variant="bodyLarge"
        style={[styles.emptyMessage, { color: theme.colors.onSurfaceVariant }]}
      >
        {message}
      </Text>
      <Button
        mode="contained"
        onPress={onAction}
        disabled={actionDisabled}
        contentStyle={styles.actionContent}
      >
        {actionLabel}
      </Button>
    </View>
  );
}

export function TaskLoadingPlaceholders() {
  const theme = useAppTheme();

  return (
    <View accessibilityLabel="Loading tasks" style={styles.loadingList}>
      {[0, 1, 2].map((index) => (
        <Surface
          key={index}
          elevation={1}
          style={[
            styles.placeholderCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outlineVariant,
            },
          ]}
        >
          <View style={[styles.titleBar, { backgroundColor: theme.colors.surfaceVariant }]} />
          <View style={[styles.metaBar, { backgroundColor: theme.colors.surfaceVariant }]} />
        </Surface>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xxl,
  },
  emptyMessage: {
    textAlign: 'center',
  },
  actionContent: {
    minHeight: layout.minTouchTarget,
  },
  loadingList: {
    gap: spacing.md,
    paddingTop: spacing.md,
  },
  placeholderCard: {
    borderRadius: radius.card,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  titleBar: {
    height: 18,
    width: '72%',
    borderRadius: radius.card,
  },
  metaBar: {
    height: 14,
    width: '40%',
    borderRadius: radius.card,
  },
});
