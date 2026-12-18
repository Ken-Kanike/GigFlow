import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { radius, spacing, useAppTheme } from '@/core/theme/theme';
import { HeroArt } from '@/core/ui/primitives';

import { formatTaskSummary, type TaskSummary } from '../domain/task';

export function TaskSummaryCard({ summary }: { summary: TaskSummary }) {
  const { brand } = useAppTheme();
  const percent = summary.total > 0 ? Math.round((summary.completed / summary.total) * 100) : 0;
  const progressText = `${summary.completed} of ${summary.total} done`;
  const stats = [
    { label: 'Overdue', value: summary.overdue },
    { label: 'Due today', value: summary.dueToday },
    { label: 'Upcoming', value: summary.incomplete - summary.overdue - summary.dueToday },
  ];

  return (
    <View
      accessible
      accessibilityRole="summary"
      accessibilityLabel={`${formatTaskSummary(summary)}, ${progressText}`}
      style={styles.card}
    >
      <HeroArt />
      <View style={styles.headline}>
        <Text variant="headlineMedium" style={{ color: brand.onGradient }}>
          {summary.incomplete === 0 ? 'All done' : `${summary.incomplete} to do`}
        </Text>
        <Text variant="labelLarge" style={{ color: brand.onGradient }}>
          {progressText}
        </Text>
      </View>

      <View style={[styles.track, { backgroundColor: brand.track }]}>
        <View style={[styles.fill, { width: `${percent}%`, backgroundColor: brand.fill }]} />
      </View>

      <View style={styles.stats}>
        {stats.map((stat) => (
          <View key={stat.label} style={[styles.stat, { backgroundColor: brand.tile }]}>
            <Text variant="titleLarge" style={{ color: brand.onGradient }}>
              {stat.value}
            </Text>
            <Text variant="labelMedium" style={{ color: brand.onGradientMuted }}>
              {stat.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.hero,
    overflow: 'hidden',
    padding: spacing.lg + spacing.xs,
    gap: spacing.md,
  },
  headline: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: spacing.md,
  },
  track: {
    height: 8,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.full,
  },
  stats: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  stat: {
    flex: 1,
    borderRadius: radius.control,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
  },
});
