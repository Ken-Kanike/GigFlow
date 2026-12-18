import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { radius, spacing, useAppTheme } from '@/core/theme/theme';
import { Card, GradientButton } from '@/core/ui/primitives';

interface TaskEmptyStateProps {
  icon: string;
  title: string;
  message: string;
  actionLabel: string;
  onAction: () => void;
  actionDisabled?: boolean;
}

export function TaskEmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
  actionDisabled = false,
}: TaskEmptyStateProps) {
  const theme = useAppTheme();

  return (
    <View style={styles.empty}>
      <View style={[styles.iconCircle, { backgroundColor: theme.colors.primaryContainer }]}>
        <Icon source={icon} size={40} color={theme.colors.primary} />
      </View>
      <View style={styles.emptyText}>
        <Text variant="titleLarge" style={styles.centerText}>
          {title}
        </Text>
        <Text
          variant="bodyMedium"
          style={[styles.centerText, { color: theme.colors.onSurfaceVariant }]}
        >
          {message}
        </Text>
      </View>
      <GradientButton label={actionLabel} onPress={onAction} disabled={actionDisabled} />
    </View>
  );
}

export function TaskLoadingPlaceholders() {
  const theme = useAppTheme();
  const bar = { backgroundColor: theme.colors.surfaceVariant };

  return (
    <View accessible accessibilityLabel="Loading tasks" aria-busy style={styles.loading}>
      <View style={[styles.heroBar, bar]} />
      <View style={[styles.filterBar, bar]} />
      <Card>
        {[0, 1, 2, 3].map((index) => (
          <View key={index} style={styles.loadingRow}>
            <View style={[styles.circleBar, bar]} />
            <View style={styles.loadingText}>
              <View style={[styles.titleBar, bar]} />
              <View style={[styles.metaBar, bar]} />
            </View>
          </View>
        ))}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    maxWidth: 320,
    gap: spacing.xs,
  },
  centerText: {
    textAlign: 'center',
  },
  loading: {
    gap: spacing.lg,
    paddingTop: spacing.xs,
  },
  heroBar: {
    height: 176,
    borderRadius: radius.hero,
  },
  filterBar: {
    height: 50,
    borderRadius: radius.control,
  },
  loadingRow: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
  },
  circleBar: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  loadingText: {
    flex: 1,
    gap: spacing.sm,
  },
  titleBar: {
    height: 16,
    width: '72%',
    borderRadius: radius.badge,
  },
  metaBar: {
    height: 12,
    width: '40%',
    borderRadius: radius.badge,
  },
});
