import { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Icon } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';

import { RecordingBar } from './recording-bar';
import { useVoiceInput } from './use-voice-input';

const MESSAGE_MAX = 1000;
const LONG_TEXT = 30;

interface ChatComposerProps {
  /** False while another screen is in front. */
  active: boolean;
  disabled: boolean;
  placeholder: string;
  onSend: (text: string) => void;
  onTranscribe: (recordingUri: string) => Promise<string>;
  onError: (message: string) => void;
}

export function ChatComposer({
  active,
  disabled,
  placeholder,
  onSend,
  onTranscribe,
  onError,
}: ChatComposerProps) {
  const { colors, surfaces, fonts } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const hasText = text.trim().length > 0;
  // Spoken words go into the field first, so that the user can check them before sending.
  const voice = useVoiceInput({
    active,
    transcribe: onTranscribe,
    onText: (spoken) => setText(spoken.slice(0, MESSAGE_MAX)),
    onError,
  });

  const send = () => {
    if (disabled || !hasText) return;
    onSend(text);
    setText('');
  };

  const button =
    voice.status === 'recording'
      ? { icon: 'check', label: 'Stop and use text', onPress: () => void voice.finish() }
      : hasText
        ? { icon: 'arrow-up', label: 'Send', onPress: send }
        : { icon: 'microphone', label: 'Speak', onPress: () => void voice.start() };
  const buttonDisabled =
    (disabled && voice.status !== 'recording') ||
    voice.status === 'starting' ||
    voice.status === 'transcribing';

  return (
    <View
      style={[
        styles.outer,
        {
          backgroundColor: surfaces.card,
          borderColor: surfaces.border,
          paddingBottom: insets.bottom + spacing.md,
        },
      ]}
    >
      <View style={styles.row}>
        {voice.status === 'recording' || voice.status === 'transcribing' ? (
          <RecordingBar
            transcribing={voice.status === 'transcribing'}
            seconds={voice.seconds}
            onCancel={() => void voice.cancel()}
          />
        ) : (
          <TextInput
            accessibilityLabel="Message"
            value={text}
            onChangeText={setText}
            placeholder={placeholder}
            placeholderTextColor={colors.onSurfaceVariant}
            multiline
            // A web text area has a fixed number of lines. On phones, the field grows by itself.
            rows={Platform.OS === 'web' ? (text.length > LONG_TEXT ? 3 : 1) : undefined}
            maxLength={MESSAGE_MAX}
            onKeyPress={(event) => {
              // On a computer, Enter sends and Shift+Enter starts a new line.
              const key: { key: string; shiftKey?: boolean } = event.nativeEvent;
              if (Platform.OS === 'web' && key.key === 'Enter' && !key.shiftKey) {
                event.preventDefault();
                send();
              }
            }}
            style={[
              fonts.bodyLarge,
              styles.input,
              {
                color: colors.onSurface,
                backgroundColor: surfaces.inset,
                borderColor: surfaces.border,
              },
            ]}
          />
        )}
        <Pressable
          role="button"
          aria-label={button.label}
          aria-disabled={buttonDisabled}
          disabled={buttonDisabled}
          onPress={button.onPress}
          style={[
            styles.button,
            { backgroundColor: buttonDisabled ? surfaces.inset : colors.primary },
          ]}
        >
          <Icon
            source={button.icon}
            size={24}
            color={buttonDisabled ? colors.onSurfaceVariant : colors.onPrimary}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    alignItems: 'center',
    borderTopWidth: 1,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md,
  },
  row: {
    width: '100%',
    maxWidth: layout.maxWidth - 2 * layout.screenPadding,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    maxHeight: 120,
    borderWidth: 1,
    borderRadius: layout.minTouchTarget / 2,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md - 1,
  },
  button: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
