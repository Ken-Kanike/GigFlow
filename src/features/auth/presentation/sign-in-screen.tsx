import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { toAppError } from '@/core/errors/app-error';
import { FormTextField, type TextFieldHandle } from '@/core/ui/form-text-field';

import { type SignInInput, signInSchema } from '../domain/credentials';
import { AuthScreenShell } from './auth-screen-shell';

interface SignInScreenProps {
  onSignIn: (email: string, password: string) => Promise<void>;
  onSwitchToSignUp: () => void;
}

export function SignInScreen({ onSignIn, onSwitchToSignUp }: SignInScreenProps) {
  const passwordRef = useRef<TextFieldHandle>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: SignInInput) => {
    if (isSubmitting) return;
    setSubmitError(null);
    try {
      await onSignIn(values.email, values.password);
    } catch (error) {
      setSubmitError(toAppError(error).message);
    }
  };

  return (
    <AuthScreenShell
      title="Sign in"
      subtitle="Welcome back. Your tasks are waiting."
      submitLabel="Sign in"
      submitError={submitError}
      submitting={isSubmitting}
      onSubmit={() => void handleSubmit(onSubmit)()}
      switchPrompt="New to GigFlow?"
      switchLabel="Create account"
      onSwitch={onSwitchToSignUp}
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
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            errorMessage={errors.password?.message}
            isPassword
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="done"
            editable={!isSubmitting}
            onSubmitEditing={() => void handleSubmit(onSubmit)()}
          />
        )}
      />
    </AuthScreenShell>
  );
}
