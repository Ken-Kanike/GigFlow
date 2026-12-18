import { zodResolver } from '@hookform/resolvers/zod';
import { type ReactNode, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { HelperText, SegmentedButtons, Text, TextInput } from 'react-native-paper';
import { DatePickerInput } from 'react-native-paper-dates';
import { z } from 'zod';

import { toAppError } from '@/core/errors/app-error';
import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';
import { GlassCard, GradientButton } from '@/core/ui/glass-background';

import { formatLocalDate, PRIORITIES, type Priority, type TaskInput } from '../domain/task';

const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

const schema = z.object({
  title: z.string().trim().min(1, 'Enter a title').max(100, 'Title must be 100 characters or less'),
  description: z.string().trim().max(1000, 'Description must be 1000 characters or less'),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a due date'),
  priority: z.enum(PRIORITIES),
});

interface TaskFormProps {
  initialValues?: TaskInput;
  onSubmit: (input: TaskInput) => Promise<void> | void;
  onDirtyChange?: (dirty: boolean) => void;
  disabled?: boolean;
  extraContent?: ReactNode;
}

const DEFAULT_VALUES: TaskInput = {
  title: '',
  description: '',
  dueDate: '',
  priority: 'medium',
};

export function TaskForm({
  initialValues,
  onSubmit,
  onDirtyChange,
  disabled = false,
  extraContent,
}: TaskFormProps) {
  const theme = useAppTheme();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { isDirty, isSubmitting },
  } = useForm<TaskInput>({
    resolver: zodResolver(schema),
    defaultValues: initialValues ?? DEFAULT_VALUES,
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
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <GlassCard featured style={styles.card}>
            <Controller
              control={control}
              name="title"
              render={({ field, fieldState }) => (
                <View style={styles.fieldGroup}>
                  <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                    Title
                  </Text>
                  <TextInput
                    mode="outlined"
                    outlineColor={theme.glass.border}
                    activeOutlineColor={theme.colors.primary}
                    outlineStyle={{ borderRadius: radius.input }}
                    style={{ backgroundColor: theme.glass.inputBg }}
                    placeholder="Enter task title"
                    placeholderTextColor={theme.colors.onSurfaceVariant}
                    accessibilityLabel="Title"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    error={fieldState.invalid}
                    maxLength={100}
                    editable={!formDisabled}
                    returnKeyType="next"
                  />
                  {fieldState.invalid ? (
                    <HelperText type="error" visible padding="none">
                      {fieldState.error?.message}
                    </HelperText>
                  ) : null}
                </View>
              )}
            />

            <Controller
              control={control}
              name="description"
              render={({ field, fieldState }) => (
                <View style={styles.fieldGroup}>
                  <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                    Description (optional)
                  </Text>
                  <TextInput
                    mode="outlined"
                    outlineColor={theme.glass.border}
                    activeOutlineColor={theme.colors.primary}
                    outlineStyle={{ borderRadius: radius.input }}
                    placeholder="Notes, gate code, or delivery details"
                    placeholderTextColor={theme.colors.onSurfaceVariant}
                    accessibilityLabel="Description"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    error={fieldState.invalid}
                    multiline
                    numberOfLines={4}
                    maxLength={1000}
                    editable={!formDisabled}
                    style={[styles.multilineInput, { backgroundColor: theme.glass.inputBg }]}
                  />
                  {fieldState.invalid ? (
                    <HelperText type="error" visible padding="none">
                      {fieldState.error?.message}
                    </HelperText>
                  ) : null}
                </View>
              )}
            />

            <Controller
              control={control}
              name="dueDate"
              render={({ field, fieldState }) => (
                <View style={styles.fieldGroup}>
                  <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                    Due date
                  </Text>
                  <DatePickerInput
                    locale="en-GB"
                    inputMode="start"
                    mode="outlined"
                    outlineColor={theme.glass.border}
                    activeOutlineColor={theme.colors.primary}
                    outlineStyle={{ borderRadius: radius.input }}
                    style={{ backgroundColor: theme.glass.inputBg }}
                    value={field.value ? new Date(`${field.value}T00:00:00`) : undefined}
                    onChange={(date) =>
                      field.onChange(
                        date && !Number.isNaN(date.getTime()) ? formatLocalDate(date) : '',
                      )
                    }
                    hasError={fieldState.invalid}
                    disabled={formDisabled}
                  />
                  {fieldState.invalid ? (
                    <HelperText type="error" visible padding="none">
                      {fieldState.error?.message}
                    </HelperText>
                  ) : null}
                </View>
              )}
            />

            <View style={styles.priorityGroup}>
              <Text variant="labelLarge" style={{ color: theme.colors.onSurfaceVariant }}>
                Priority
              </Text>
              <Controller
                control={control}
                name="priority"
                render={({ field }) => (
                  <SegmentedButtons
                    value={field.value}
                    onValueChange={(value) => field.onChange(value)}
                    buttons={PRIORITIES.map((value) => ({
                      value,
                      label: PRIORITY_LABELS[value],
                      disabled: formDisabled,
                    }))}
                  />
                )}
              />
            </View>

            {extraContent}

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
          </GlassCard>
        </View>
      </ScrollView>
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
    paddingVertical: spacing.lg,
  },
  container: {
    width: '100%',
    maxWidth: layout.maxWidth,
  },
  card: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  fieldGroup: {
    gap: spacing.xs,
  },
  multilineInput: {
    minHeight: 104,
  },
  priorityGroup: {
    gap: spacing.sm,
  },
});
