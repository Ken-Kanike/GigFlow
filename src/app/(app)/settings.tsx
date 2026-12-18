import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { useStore } from 'zustand';

import { authStore, signOut } from '@/core/di/container';
import { spacing, useAppTheme } from '@/core/theme/theme';
import { ScreenContainer } from '@/core/ui/screen-container';

export default function SettingsRoute() {
  const theme = useAppTheme();
  const email = useStore(authStore, (state) => state.user?.email ?? '');
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <ScreenContainer style={styles.container}>
      <View style={styles.content}>
        <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          Signed in as
        </Text>
        <Text variant="bodyLarge">{email}</Text>
        <Button
          mode="outlined"
          onPress={() => void handleSignOut()}
          loading={signingOut}
          disabled={signingOut}
        >
          Sign out
        </Button>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: spacing.lg,
  },
  content: {
    gap: spacing.lg,
    borderColor: 'transparent',
    backgroundColor: 'transparent',
  },
});
