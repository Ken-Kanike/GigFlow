import { useRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  View,
} from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';

import { layout, spacing, useAppTheme } from '@/core/theme/theme';
import { useAppHeaderHeight } from '@/core/ui/app-header';
import { ChoiceChip } from '@/core/ui/choice-chip';
import { BrandMark } from '@/core/ui/primitives';
import type { Task } from '@/features/tasks/domain/task';
import { TaskEmptyState } from '@/features/tasks/presentation/task-empty-state';

import type { ChatItem } from './assistant-store';
import { ChatComposer } from './chat-composer';
import { ChatMessage } from './chat-message';
import { DeleteRequestCard } from './delete-request-card';

const SUGGESTIONS = [
  'What do I have this week?',
  'Add a delivery tomorrow at 3 PM',
  'Which tasks are overdue?',
];

interface AssistantScreenProps {
  items: ChatItem[];
  busy: boolean;
  pendingDelete: readonly Task[] | null;
  /** Null when no API key is set up. */
  providerName: string | null;
  offline?: boolean;
  /** False while another screen is in front. */
  active?: boolean;
  onSend: (text: string) => void;
  onTranscribe: (recordingUri: string) => Promise<string>;
  onError: (message: string) => void;
  onAnswerDelete: (allowed: boolean) => void;
  onOpenSetup: () => void;
}

export function AssistantScreen({
  items,
  busy,
  pendingDelete,
  providerName,
  offline = false,
  active = true,
  onSend,
  onTranscribe,
  onError,
  onAnswerDelete,
  onOpenSetup,
}: AssistantScreenProps) {
  const theme = useAppTheme();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const headerHeight = useAppHeaderHeight();
  const muted = { color: theme.colors.onSurfaceVariant };

  if (!providerName) {
    return (
      <View style={styles.setup}>
        <TaskEmptyState
          icon="key-outline"
          title="Please enter your API key"
          message="The assistant runs on your own free Groq or Gemini key. The key stays on this device."
          actionLabel="Add API key"
          onAction={onOpenSetup}
        />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={headerHeight}
    >
      <ScrollView
        ref={scrollRef}
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => {
          if (items.length > 0) scrollRef.current?.scrollToEnd({ animated: true });
        }}
      >
        {items.length === 0 ? (
          <View style={styles.welcome}>
            <BrandMark size={64} />
            <View>
              <Text variant="titleLarge" style={styles.center}>
                How can I help?
              </Text>
              <Text variant="bodyMedium" style={[styles.center, muted]}>
                Ask about your events, or tell me what to add, change, or delete.
              </Text>
            </View>
            <View style={styles.suggestions}>
              {SUGGESTIONS.map((suggestion) => (
                <ChoiceChip
                  key={suggestion}
                  role="button"
                  label={suggestion}
                  selected={false}
                  disabled={offline}
                  onPress={() => onSend(suggestion)}
                />
              ))}
            </View>
            <Text variant="bodySmall" style={[styles.center, muted]}>
              Your question and your events are sent to {providerName} to get an answer.
            </Text>
          </View>
        ) : (
          items.map((item) => <ChatMessage key={item.id} item={item} />)
        )}

        {pendingDelete ? (
          <DeleteRequestCard tasks={pendingDelete} onAnswer={onAnswerDelete} />
        ) : busy ? (
          <View style={styles.thinking} aria-live="polite">
            <ActivityIndicator size={18} />
            <Text variant="bodyMedium" style={muted}>
              Working on it...
            </Text>
          </View>
        ) : null}
      </ScrollView>

      <ChatComposer
        active={active}
        disabled={busy || offline}
        placeholder={offline ? 'Connect to the internet to chat' : 'Ask or add an event'}
        onSend={onSend}
        onTranscribe={onTranscribe}
        onError={onError}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  setup: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: layout.screenPadding,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
    gap: spacing.md,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.md,
  },
  welcome: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
  },
  center: {
    textAlign: 'center',
  },
  suggestions: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  thinking: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm,
  },
});
