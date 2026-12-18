import { StyleSheet } from 'react-native';
import { Button, Dialog, Portal, Text } from 'react-native-paper';

import { radius, spacing, useAppTheme } from '@/core/theme/theme';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  cancelLabel: string;
  confirmLabel: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Confirmation for an action that loses data, so the confirm button uses the error color. */
export function ConfirmDialog({
  visible,
  title,
  message,
  cancelLabel,
  confirmLabel,
  busy = false,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const theme = useAppTheme();

  return (
    <Portal>
      <Dialog
        visible={visible}
        dismissable={!busy}
        onDismiss={onCancel}
        style={[styles.dialog, { backgroundColor: theme.colors.elevation.level3 }]}
      >
        <Dialog.Title>{title}</Dialog.Title>
        <Dialog.Content>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {message}
          </Text>
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={onCancel} disabled={busy}>
            {cancelLabel}
          </Button>
          <Button
            mode="contained"
            buttonColor={theme.colors.error}
            textColor={theme.colors.onError}
            onPress={onConfirm}
            loading={busy}
            disabled={busy}
            contentStyle={styles.confirm}
          >
            {confirmLabel}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

const styles = StyleSheet.create({
  dialog: {
    width: '88%',
    maxWidth: 400,
    alignSelf: 'center',
    borderRadius: radius.hero,
  },
  confirm: {
    paddingHorizontal: spacing.sm,
  },
});
