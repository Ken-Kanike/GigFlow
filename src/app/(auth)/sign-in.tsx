import { useRouter } from 'expo-router';

import { authStore } from '@/core/di/container';
import { SignInScreen } from '@/features/auth/presentation/sign-in-screen';

export default function SignInRoute() {
  const router = useRouter();

  return (
    <SignInScreen
      onSignIn={(email, password) => authStore.getState().signIn(email, password)}
      onSwitchToSignUp={() => router.replace('/sign-up')}
    />
  );
}
