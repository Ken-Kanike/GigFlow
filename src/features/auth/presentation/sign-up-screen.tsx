import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { toAppError } from '@/core/errors/app-error';
import { FormTextField, type TextFieldHandle } from '@/core/ui/form-text-field';

import { type SignUpInput, signUpSchema } from '../domain/credentials';
import { AuthScreenShell } from './auth-screen-shell';

interface SignUpScreenProps {
  onSignUp: (email: string, password: string) => Promise<void>;
  onSwitchToSignIn: () => void;
}

export function SignUpScreen({ onSignUp, onSwitchToSignIn }: SignUpScreenProps) {
  const passwordRef = useRef<TextFieldHandle>(null);
  const confirmRef = useRef<TextFieldHandle>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values: SignUpInput) => {
    if (isSubmitting) return;
    setSubmitError(null);
    try {
      await onSignUp(values.email, values.password);
    } catch (error) {
      setSubmitError(toAppError(error).message);
    }
  };

  return (
    <AuthScreenShell
      title="Create account"
      subtitle="Start organizing your gigs in a minute."
      submitLabel="Create account"
      submitError={submitError}
      submitting={isSubmitting}
      onSubmit={() => void handleSubmit(onSubmit)()}
      switchPrompt="Already have an account?"
      switchLabel="Sign in"
      onSwitch={onSwitchToSignIn}
    >
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <FormTextField
            label="Email"
            icon="email-outline"
            placeholder="you@example.com"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            errorMessage={errors.email?.message}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            editable={!isSubmitting}
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <FormTextField
            inputRef={passwordRef}
            label="Password"
            icon="lock-outline"
            hint="At least 8 characters"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            errorMessage={errors.password?.message}
            isPassword
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="next"
            editable={!isSubmitting}
            onSubmitEditing={() => confirmRef.current?.focus()}
          />
        )}
      />

      <Controller
        control={control}
        name="confirmPassword"
        render={({ field: { onChange, onBlur, value } }) => (
          <FormTextField
            inputRef={confirmRef}
            label="Confirm password"
            icon="lock-check-outline"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            errorMessage={errors.confirmPassword?.message}
            isPassword
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="done"
            editable={!isSubmitting}
            onSubmitEditing={() => void handleSubmit(onSubmit)()}
          />
        )}
      />
    </AuthScreenShell>
  );
}
