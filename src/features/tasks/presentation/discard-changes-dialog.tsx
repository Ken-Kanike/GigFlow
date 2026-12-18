import { usePreventRemove } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { ConfirmDialog } from '@/core/ui/confirm-dialog';

export function useUnsavedChangesGuard(hasUnsavedChanges: boolean) {
  const [dialogVisible, setDialogVisible] = useState(false);
  const [bypassed, setBypassed] = useState(false);
  const repeatRef = useRef<(() => void) | null>(null);

  const disablePrevention = usePreventRemove(hasUnsavedChanges && !bypassed, ({ repeat }) => {
    repeatRef.current = repeat;
    setDialogVisible(true);
  });

  const allowNextNavigation = useCallback(() => {
    setBypassed(true);
    disablePrevention();
  }, [disablePrevention]);

  const keepEditing = useCallback(() => {
    repeatRef.current = null;
    setDialogVisible(false);
  }, []);

  const discardChanges = useCallback(() => {
    setDialogVisible(false);
    setBypassed(true);
    disablePrevention();
    const repeat = repeatRef.current;
    repeatRef.current = null;
    repeat?.();
  }, [disablePrevention]);

  return { dialogVisible, allowNextNavigation, keepEditing, discardChanges };
}

interface DiscardChangesDialogProps {
  visible: boolean;
  onKeepEditing: () => void;
  onDiscard: () => void;
}

export function DiscardChangesDialog({
  visible,
  onKeepEditing,
  onDiscard,
}: DiscardChangesDialogProps) {
  return (
    <ConfirmDialog
      visible={visible}
      title="Discard changes?"
      message="You have unsaved edits on this task."
      cancelLabel="Keep editing"
      confirmLabel="Discard"
      onCancel={onKeepEditing}
      onConfirm={onDiscard}
    />
  );
}
