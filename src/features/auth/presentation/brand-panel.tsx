import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radius, spacing, useAppTheme } from '@/core/theme/theme';
import { BrandMark, HeroArt } from '@/core/ui/primitives';

/** Brand artwork with the app name. Sits above the form on phones and beside it on wide windows. */
export function BrandPanel({ wide = false }: { wide?: boolean }) {
  const { brand } = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.panel,
        wide ? styles.panelWide : { paddingTop: insets.top + spacing.xxl + spacing.sm },
      ]}
    >
      <HeroArt />
      <BrandMark size={wide ? 72 : 60} />
      <View>
        <Text variant="displaySmall" style={{ color: brand.onGradient }}>
          GigFlow
        </Text>
        <Text variant="bodyLarge" style={{ color: brand.onGradientMuted }}>
          Plan your gigs. Finish on time.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    overflow: 'hidden',
    gap: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl + radius.hero,
  },
  panelWide: {
    width: '42%',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxl * 2,
  },
});
