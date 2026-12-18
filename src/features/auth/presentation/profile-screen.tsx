import { zodResolver } from '@hookform/resolvers/zod';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Text } from 'react-native-paper';
import { z } from 'zod';

import { toAppError } from '@/core/errors/app-error';
import { layout, spacing, useAppTheme } from '@/core/theme/theme';
import { useAppHeaderHeight } from '@/core/ui/app-header';
import { Avatar } from '@/core/ui/avatar';
import { FieldFrame, FormTextField } from '@/core/ui/form-text-field';
import { GradientButton } from '@/core/ui/primitives';

import { nameSchema } from '../domain/credentials';

const profileSchema = z.object({ name: nameSchema });
type ProfileInput = z.infer<typeof profileSchema>;

interface ProfileScreenProps {
  name: string;
  email: string;
  readOnly?: boolean;
  onSave: (name: string) => Promise<void>;
  onError: (message: string) => void;
}

export function ProfileScreen({
  name,
  email,
  readOnly = false,
  onSave,
  onError,
}: ProfileScreenProps) {
  const theme = useAppTheme();
  const headerHeight = useAppHeaderHeight();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name },
  });
  const typedName = useWatch({ control, name: 'name' });

  const onSubmit = async (values: ProfileInput) => {
    if (isSubmitting) return;
    try {
      await onSave(values.name);
    } catch (error) {
      onError(toAppError(error).message);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={headerHeight}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.avatarWrap}>
            <Avatar label={typedName.trim() || email} size={88} />
          </View>

          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <FormTextField
                label="Name"
                icon="account-outline"
                hint="Optional"
                placeholder="Your name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                errorMessage={errors.name?.message}
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
                returnKeyType="done"
                editable={!isSubmitting && !readOnly}
                onSubmitEditing={() => void handleSubmit(onSubmit)()}
              />
            )}
          />

          <FieldFrame label="Email">
            <Text variant="bodyLarge" selectable>
              {email}
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              Used to sign in
            </Text>
          </FieldFrame>

          <GradientButton
            label="Save profile"
            loading={isSubmitting}
            disabled={readOnly}
            onPress={() => void handleSubmit(onSubmit)()}
          />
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
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
  },
  container: {
    width: '100%',
    maxWidth: layout.maxWidth - 2 * layout.screenPadding,
    gap: spacing.xl,
  },
  avatarWrap: {
    alignItems: 'center',
  },
});
