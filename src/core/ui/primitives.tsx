import type { ReactNode } from 'react';
import { Image, Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { ActivityIndicator, Icon, Text } from 'react-native-paper';

import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';

const HERO_ART = require('../../../assets/images/hero-art.png');
const BUTTON_GRADIENT = require('../../../assets/images/btn-gradient.png');
const LOGO_MARK = require('../../../assets/images/logo.png');

/** The logo file has a soft glow around the tile. Scaling it up crops the glow away. */
const LOGO_CROP_SCALE = 1.23;

export function AppBackground({ children }: { children: ReactNode }) {
  const theme = useAppTheme();
  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>{children}</View>
  );
}

/** Brand artwork. Place it first inside a container that clips its overflow. */
export function HeroArt() {
  return (
    <Image source={HERO_ART} resizeMode="cover" style={[StyleSheet.absoluteFill, styles.fill]} />
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { surfaces } = useAppTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: surfaces.card,
          borderColor: surfaces.border,
          boxShadow: surfaces.shadow,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

interface GradientButtonProps {
  label: string;
  onPress: () => void;
  icon?: string;
  loading?: boolean;
  disabled?: boolean;
  /** Shows only the icon. The label stays available to screen readers. */
  iconOnly?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function GradientButton({
  label,
  onPress,
  icon,
  loading = false,
  disabled = false,
  iconOnly = false,
  style,
}: GradientButtonProps) {
  const { brand } = useAppTheme();
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={isDisabled}
      aria-busy={loading}
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        {
          boxShadow: isDisabled ? undefined : brand.buttonShadow,
          opacity: isDisabled ? 0.55 : pressed ? 0.88 : 1,
        },
        style,
      ]}
    >
      <Image
        source={BUTTON_GRADIENT}
        resizeMode="stretch"
        style={[StyleSheet.absoluteFill, styles.fill, styles.buttonArt]}
      />
      {loading ? (
        <ActivityIndicator size={18} color={brand.onGradient} />
      ) : icon ? (
        <Icon source={icon} size={20} color={brand.onGradient} />
      ) : null}
      {iconOnly ? null : (
        <Text variant="labelLarge" style={{ color: brand.onGradient }}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

interface IconButtonProps {
  icon: string;
  accessibilityLabel: string;
  onPress: () => void;
}

export function IconButton({ icon, accessibilityLabel, onPress }: IconButtonProps) {
  const theme = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        {
          backgroundColor: pressed ? theme.surfaces.pressed : theme.surfaces.card,
          borderColor: theme.surfaces.border,
        },
      ]}
    >
      <Icon source={icon} size={22} color={theme.colors.onSurface} />
    </Pressable>
  );
}

export function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <View style={[styles.logoClip, { width: size, height: size, borderRadius: size * 0.26 }]}>
      <Image
        source={LOGO_MARK}
        accessibilityLabel="GigFlow logo"
        resizeMode="contain"
        style={{ width: size, height: size, transform: [{ scale: LOGO_CROP_SCALE }] }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  fill: {
    width: '100%',
    height: '100%',
  },
  card: {
    borderRadius: radius.card,
    borderWidth: 1,
  },
  button: {
    borderRadius: radius.control,
    minHeight: layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  buttonArt: {
    borderRadius: radius.control,
  },
  iconButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radius.control,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoClip: {
    overflow: 'hidden',
  },
});
