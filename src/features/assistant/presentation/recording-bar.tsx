import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';

import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';
import { IconButton } from '@/core/ui/primitives';

interface RecordingBarProps {
  transcribing: boolean;
  seconds: number;
  onCancel: () => void;
}

/** Takes the place of the message field while the user speaks. */
export function RecordingBar({ transcribing, seconds, onCancel }: RecordingBarProps) {
  const { colors, surfaces } = useAppTheme();
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

  return (
    <>
      {transcribing ? null : (
        <IconButton icon="close" accessibilityLabel="Cancel recording" onPress={onCancel} />
      )}
      <View
        style={[styles.bar, { backgroundColor: surfaces.inset, borderColor: surfaces.border }]}
        aria-live="polite"
      >
        {transcribing ? (
          <ActivityIndicator size={18} />
        ) : (
          <View style={[styles.dot, { backgroundColor: colors.error }]} />
        )}
        <Text variant="bodyLarge" numberOfLines={1} style={styles.label}>
          {transcribing ? 'Turning speech into text...' : 'Listening...'}
        </Text>
        {transcribing ? null : (
          <Text variant="bodyMedium" style={{ color: colors.onSurfaceVariant }}>
            {time}
          </Text>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  bar: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing.lg,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: radius.full,
  },
  label: {
    flex: 1,
  },
});
