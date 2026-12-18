import { useRouter } from 'expo-router';
import { useStore } from 'zustand';

import { authStore } from '@/core/di/container';
import { useIsOffline } from '@/core/network/use-is-offline';
import { useSnackbarStore } from '@/core/ui/snackbar-store';
import { ProfileScreen } from '@/features/auth/presentation/profile-screen';

export default function ProfileRoute() {
  const router = useRouter();
  const user = useStore(authStore, (state) => state.user);
  const isOffline = useIsOffline();
  const showSnackbar = useSnackbarStore((state) => state.show);

  const handleSave = async (name: string) => {
    await authStore.getState().updateName(name);
    showSnackbar('Profile saved');
    router.back();
  };

  return (
    <ProfileScreen
      name={user?.name ?? ''}
      email={user?.email ?? ''}
      readOnly={isOffline}
      onSave={handleSave}
      onError={showSnackbar}
    />
  );
}
