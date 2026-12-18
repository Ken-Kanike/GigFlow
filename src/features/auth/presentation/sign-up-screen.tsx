import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { toAppError } from '@/core/errors/app-error';

import { type SignUpInput, signUpSchema } from '../domain/credentials';
import { type AuthFieldHandle, AuthScreenShell, AuthTextField } from './auth-screen-shell';

interface SignUpScreenProps {
  onSignUp: (email: string, password: string) => Promise<void>;
  onSwitchToSignIn: () => void;
}

export function SignUpScreen({ onSignUp, onSwitchToSignIn }: SignUpScreenProps) {
  const passwordRef = useRef<AuthFieldHandle>(null);
  const confirmRef = useRef<AuthFieldHandle>(null);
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
      submitLabel="Create account"
      submitError={submitError}
      submitting={isSubmitting}
      onSubmit={() => void handleSubmit(onSubmit)()}
      switchLabel="Already have an account? Sign in"
      onSwitch={onSwitchToSignIn}
    >
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <AuthTextField
            label="Email"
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
          <AuthTextField
            inputRef={passwordRef}
            label="Password"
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
          <AuthTextField
            inputRef={confirmRef}
            label="Confirm password"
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
