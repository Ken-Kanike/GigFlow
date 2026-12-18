import { zodResolver } from '@hookform/resolvers/zod';
import { type ReactNode, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { toAppError } from '@/core/errors/app-error';
import { layout, spacing, useAppTheme } from '@/core/theme/theme';
import { useAppHeaderHeight } from '@/core/ui/app-header';
import { FieldFrame, FormTextField } from '@/core/ui/form-text-field';
import { GradientButton } from '@/core/ui/primitives';
import { SegmentedControl } from '@/core/ui/segmented-control';

import { PRIORITIES, type TaskInput } from '../domain/task';
import { DESCRIPTION_MAX, TITLE_MAX, taskInputSchema } from '../domain/task-schema';
import { DueDateField } from './due-date-field';
import { PRIORITY_LABELS } from './priority';
import { TimeRangeField } from './time-range-field';

interface TaskFormProps {
  initialValues?: TaskInput;
  onSubmit: (input: TaskInput) => Promise<void> | void;
  onDirtyChange?: (dirty: boolean) => void;
  disabled?: boolean;
  extraContent?: ReactNode;
  defaultDueDate?: string;
}

const DEFAULT_VALUES: TaskInput = {
  title: '',
  description: '',
  dueDate: '',
  priority: 'medium',
  startTime: null,
  endTime: null,
};

export function TaskForm({
  initialValues,
  onSubmit,
  onDirtyChange,
  disabled = false,
  extraContent,
  defaultDueDate,
}: TaskFormProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const headerHeight = useAppHeaderHeight();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    trigger,
    formState: { isDirty, isSubmitting, isSubmitted },
  } = useForm<TaskInput>({
    resolver: zodResolver(taskInputSchema),
    defaultValues: initialValues ?? {
      ...DEFAULT_VALUES,
      dueDate: defaultDueDate ?? DEFAULT_VALUES.dueDate,
    },
  });

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  const handleFormSubmit = async (values: TaskInput) => {
    if (isSubmitting || disabled) return;
    setSubmitError(null);
    try {
      await onSubmit(values);
    } catch (error) {
      setSubmitError(toAppError(error).message);
    }
  };

  const formDisabled = isSubmitting || disabled;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      keyboardVerticalOffset={headerHeight}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Controller
            control={control}
            name="title"
            render={({ field, fieldState }) => (
              <FormTextField
                label="Title"
                hint={`${field.value.length}/${TITLE_MAX}`}
                placeholder="What needs to be done?"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                errorMessage={fieldState.error?.message}
                maxLength={TITLE_MAX}
                editable={!formDisabled}
                returnKeyType="next"
              />
            )}
          />

          <Controller
            control={control}
            name="dueDate"
            render={({ field, fieldState }) => (
              <DueDateField
                value={field.value}
                onChange={field.onChange}
                errorMessage={fieldState.error?.message}
                disabled={formDisabled}
              />
            )}
          />

          <Controller
            control={control}
            name="startTime"
            render={({ field: start }) => (
              <Controller
                control={control}
                name="endTime"
                render={({ field: end, fieldState }) => (
                  <TimeRangeField
                    startTime={start.value}
                    endTime={end.value}
                    errorMessage={fieldState.error?.message}
                    disabled={formDisabled}
                    onChange={(next) => {
                      setValue('startTime', next.startTime, { shouldDirty: true });
                      setValue('endTime', next.endTime, { shouldDirty: true });
                      if (isSubmitted) void trigger(['startTime', 'endTime']);
                    }}
                  />
                )}
              />
            )}
          />

          <Controller
            control={control}
            name="priority"
            render={({ field }) => (
              <FieldFrame label="Priority">
                <SegmentedControl
                  accessibilityLabel="Priority"
                  value={field.value}
                  onChange={field.onChange}
                  disabled={formDisabled}
                  options={PRIORITIES.map((value) => ({
                    value,
                    label: PRIORITY_LABELS[value],
                    icon: 'flag',
                    iconColor: theme.priorityColors[value].text,
                  }))}
                />
              </FieldFrame>
            )}
          />

          <Controller
            control={control}
            name="description"
            render={({ field, fieldState }) => (
              <FormTextField
                label="Description"
                hint="Optional"
                placeholder="Address, gate code, or delivery notes"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                errorMessage={fieldState.error?.message}
                multiline
                numberOfLines={4}
                maxLength={DESCRIPTION_MAX}
                editable={!formDisabled}
                style={styles.multilineInput}
              />
            )}
          />

          {extraContent}
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            backgroundColor: theme.surfaces.card,
            borderColor: theme.surfaces.border,
            paddingBottom: insets.bottom + spacing.md,
          },
        ]}
      >
        <View style={styles.footerInner}>
          {submitError ? (
            <Text
              variant="bodyMedium"
              accessibilityRole="alert"
              style={{ color: theme.colors.error }}
            >
              {submitError}
            </Text>
          ) : null}
          <GradientButton
            label="Save task"
            onPress={() => void handleSubmit(handleFormSubmit)()}
            loading={isSubmitting}
            disabled={formDisabled}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
  },
  container: {
    width: '100%',
    maxWidth: layout.maxWidth - 2 * layout.screenPadding,
    gap: spacing.lg + spacing.xs,
  },
  multilineInput: {
    minHeight: 112,
  },
  footer: {
    alignItems: 'center',
    borderTopWidth: 1,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md,
  },
  footerInner: {
    width: '100%',
    maxWidth: layout.maxWidth - 2 * layout.screenPadding,
    gap: spacing.sm,
  },
});
