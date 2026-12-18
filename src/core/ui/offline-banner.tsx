import { StyleSheet } from 'react-native';
import { Banner } from 'react-native-paper';

import { useAppTheme } from '@/core/theme/theme';

interface OfflineBannerProps {
  visible: boolean;
}

export function OfflineBanner({ visible }: OfflineBannerProps) {
  const theme = useAppTheme();

  return (
    <Banner
      visible={visible}
      icon="wifi-off"
      style={[styles.banner, { backgroundColor: theme.colors.surfaceVariant }]}
    >
      You&apos;re offline. Showing your saved tasks.
    </Banner>
  );
}

const styles = StyleSheet.create({
  banner: {
    elevation: 0,
  },
});
