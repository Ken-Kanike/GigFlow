import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { radius, spacing, useAppTheme } from '@/core/theme/theme';
import { GlassCard, GradientButton } from '@/core/ui/glass-background';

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
    <View style={styles.emptyWrapper}>
      <GlassCard featured style={styles.emptyCard}>
        <View
          style={[
            styles.iconCircle,
            {
              backgroundColor: theme.colors.primaryContainer,
              borderColor: theme.glass.borderStrong,
            },
          ]}
        >
          <Icon source={icon} size={32} color={theme.colors.primary} />
        </View>
        <Text
          variant="bodyLarge"
          style={[styles.emptyMessage, { color: theme.colors.onSurfaceVariant }]}
        >
          {message}
        </Text>
        <GradientButton label={actionLabel} onPress={onAction} disabled={actionDisabled} />
      </GlassCard>
    </View>
  );
}

export function TaskLoadingPlaceholders() {
  const theme = useAppTheme();

  return (
    <View accessibilityLabel="Loading tasks" style={styles.loadingList}>
      {[0, 1, 2].map((index) => (
        <GlassCard key={index} style={styles.placeholderCard}>
          <View style={[styles.titleBar, { backgroundColor: theme.glass.border }]} />
          <View style={[styles.metaBar, { backgroundColor: theme.glass.border }]} />
        </GlassCard>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  emptyWrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: spacing.xl,
  },
  emptyCard: {
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyMessage: {
    textAlign: 'center',
  },
  loadingList: {
    gap: spacing.md,
    paddingTop: spacing.md,
  },
  placeholderCard: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  titleBar: {
    height: 18,
    width: '72%',
    borderRadius: radius.badge,
  },
  metaBar: {
    height: 14,
    width: '40%',
    borderRadius: radius.badge,
  },
});
