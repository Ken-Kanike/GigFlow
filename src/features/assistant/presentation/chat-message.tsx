import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { radius, spacing, useAppTheme } from '@/core/theme/theme';
import { Card } from '@/core/ui/primitives';

import type { AssistantAction } from '../domain/tool-runner';
import type { ChatItem } from './assistant-store';
import { EventLine } from './event-line';

const ACTION_LOOK: Record<AssistantAction['kind'], { icon: string; label: string }> = {
  created: { icon: 'calendar-plus', label: 'Added' },
  updated: { icon: 'calendar-edit', label: 'Updated' },
  completed: { icon: 'check-circle-outline', label: 'Done' },
  reopened: { icon: 'restore', label: 'Reopened' },
  deleted: { icon: 'trash-can-outline', label: 'Deleted' },
};

export function ChatMessage({ item }: { item: ChatItem }) {
  const { colors, surfaces } = useAppTheme();

  if (item.role === 'user') {
    return (
      <View style={[styles.bubble, styles.user, { backgroundColor: colors.primaryContainer }]}>
        <Text variant="bodyLarge" selectable style={{ color: colors.onPrimaryContainer }}>
          {item.text}
        </Text>
      </View>
    );
  }

  const isError = item.role === 'error';
  return (
    <View style={styles.assistant} aria-live="polite">
      {item.actions.length > 0 ? (
        <Card style={styles.actions}>
          {item.actions.map((action, index) => (
            <EventLine
              key={index}
              event={action.event}
              icon={ACTION_LOOK[action.kind].icon}
              iconColor={action.kind === 'deleted' ? colors.error : colors.primary}
              prefix={ACTION_LOOK[action.kind].label}
            />
          ))}
        </Card>
      ) : null}
      <View
        style={[
          styles.bubble,
          styles.answer,
          isError
            ? { backgroundColor: colors.errorContainer, borderColor: colors.errorContainer }
            : { backgroundColor: surfaces.card, borderColor: surfaces.border },
        ]}
      >
        {isError ? <Icon source="alert-circle" size={20} color={colors.onErrorContainer} /> : null}
        <Text
          variant="bodyLarge"
          selectable
          style={[styles.answerText, isError && { color: colors.onErrorContainer }]}
        >
          {item.text}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    borderRadius: radius.card,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  user: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
    borderBottomRightRadius: spacing.xs,
  },
  assistant: {
    alignSelf: 'flex-start',
    maxWidth: '92%',
    gap: spacing.sm,
  },
  answer: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
    borderWidth: 1,
    borderBottomLeftRadius: spacing.xs,
  },
  answerText: {
    flexShrink: 1,
  },
  actions: {
    gap: spacing.md,
    padding: spacing.lg,
  },
});
