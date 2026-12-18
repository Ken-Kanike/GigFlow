import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { useAppTheme } from '@/core/theme/theme';

import { HeroArt } from './primitives';

interface AvatarProps {
  label: string;
  size?: number;
}

export function Avatar({ label, size = 56 }: AvatarProps) {
  const theme = useAppTheme();

  return (
    <View
      aria-hidden
      style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}
    >
      <HeroArt />
      <Text variant="titleLarge" style={{ color: theme.brand.onGradient }}>
        {label.trim().charAt(0).toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
