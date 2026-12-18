import { useRouter } from 'expo-router';

import { authStore } from '@/core/di/container';
import { SignUpScreen } from '@/features/auth/presentation/sign-up-screen';

export default function SignUpRoute() {
  const router = useRouter();

  return (
    <SignUpScreen
      onSignUp={(email, password) => authStore.getState().signUp(email, password)}
      onSwitchToSignIn={() => router.replace('/sign-in')}
    />
  );
}
