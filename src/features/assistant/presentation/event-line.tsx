import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { spacing, useAppTheme } from '@/core/theme/theme';
import {
  formatDueDate,
  formatLocalDate,
  formatTimeRange,
  type TaskInput,
} from '@/features/tasks/domain/task';

interface EventLineProps {
  event: TaskInput;
  icon: string;
  iconColor: string;
  prefix?: string;
}

export function EventLine({ event, icon, iconColor, prefix }: EventLineProps) {
  const theme = useAppTheme();
  const details = [
    prefix,
    formatDueDate(event.dueDate, formatLocalDate(new Date())),
    formatTimeRange(event),
  ];

  return (
    <View style={styles.line}>
      <Icon source={icon} size={20} color={iconColor} />
      <View style={styles.text}>
        <Text variant="titleSmall" numberOfLines={2}>
          {event.title}
        </Text>
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          {details.filter(Boolean).join(' · ')}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  text: {
    flex: 1,
  },
});
