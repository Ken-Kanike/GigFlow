import type { ReactNode } from 'react';
import { Image, Platform, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { ActivityIndicator, Icon, Text } from 'react-native-paper';

import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';

const BG_DARK = require('../../../assets/images/bg-dark.png');
const BG_LIGHT = require('../../../assets/images/bg-light.png');
const GLASS_SHEEN = require('../../../assets/images/glass-sheen.png');
const BTN_DARK = require('../../../assets/images/btn-gradient-dark.png');
const BTN_LIGHT = require('../../../assets/images/btn-gradient-light.png');
const LOGO_MARK = require('../../../assets/images/logo.png');

const webGlassBackdrop =
  Platform.OS === 'web'
    ? ({ backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)' } as ViewStyle)
    : undefined;

export function GlassBackground({ children }: { children: ReactNode }) {
  const theme = useAppTheme();

  return (
    <View style={[styles.bgRoot, { backgroundColor: theme.colors.background }]}>
      <Image
        source={theme.dark ? BG_DARK : BG_LIGHT}
        resizeMode="cover"
        style={[StyleSheet.absoluteFill, styles.bgImage]}
      />
      {children}
    </View>
  );
}

interface GlassCardProps {
  children: ReactNode;
  featured?: boolean;
  muted?: boolean;
  style?: ViewStyle;
}

export function GlassCard({ children, featured = false, muted = false, style }: GlassCardProps) {
  const theme = useAppTheme();
  const backgroundColor = featured
    ? theme.glass.heroBg
    : muted
      ? theme.glass.cardCompletedBg
      : theme.glass.cardBg;

  return (
    <View
      style={[
        styles.glassCard,
        {
          backgroundColor,
          borderColor: featured ? theme.glass.borderStrong : theme.glass.border,
          shadowColor: featured ? theme.glass.glowShadow : theme.colors.shadow,
        },
        webGlassBackdrop,
        style,
      ]}
    >
      {featured ? (
        <Image source={GLASS_SHEEN} resizeMode="cover" style={StyleSheet.absoluteFill} />
      ) : null}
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
  style?: ViewStyle;
}

export function GradientButton({
  label,
  onPress,
  icon,
  loading = false,
  disabled = false,
  style,
}: GradientButtonProps) {
  const theme = useAppTheme();
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.gradientBtnOuter,
        {
          shadowColor: theme.glass.glowShadow,
          borderColor: theme.glass.borderStrong,
          opacity: isDisabled ? 0.52 : pressed ? 0.86 : 1,
        },
        style,
      ]}
    >
      <View style={styles.gradientBtnFill}>
        <Image
          source={theme.dark ? BTN_DARK : BTN_LIGHT}
          resizeMode="cover"
          style={[StyleSheet.absoluteFill, styles.bgImage]}
        />
        {loading ? (
          <ActivityIndicator size="small" color={theme.colors.onSecondary} />
        ) : icon ? (
          <Icon source={icon} size={20} color={theme.colors.onSecondary} />
        ) : null}
        <Text variant="labelLarge" style={{ color: theme.colors.onSecondary }}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

interface GlassIconButtonProps {
  icon: string;
  accessibilityLabel: string;
  onPress: () => void;
  accent?: boolean;
  disabled?: boolean;
}

export function GlassIconButton({
  icon,
  accessibilityLabel,
  onPress,
  accent = false,
  disabled = false,
}: GlassIconButtonProps) {
  const theme = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.iconButton,
        {
          backgroundColor: accent ? undefined : theme.glass.iconTileBg,
          borderColor: accent ? theme.glass.borderStrong : theme.glass.iconTileBorder,
          shadowColor: accent ? theme.glass.glowShadow : theme.colors.shadow,
          opacity: disabled ? 0.5 : pressed ? 0.82 : 1,
        },
        webGlassBackdrop,
      ]}
    >
      {accent ? (
        <View style={styles.iconButtonFill}>
          <Image
            source={theme.dark ? BTN_DARK : BTN_LIGHT}
            resizeMode="cover"
            style={[StyleSheet.absoluteFill, styles.bgImage]}
          />
          <Icon source={icon} size={22} color={theme.colors.onSecondary} />
        </View>
      ) : (
        <View style={styles.iconButtonFill}>
          <Icon source={icon} size={22} color={theme.colors.onSurface} />
        </View>
      )}
    </Pressable>
  );
}

export function BrandMark({ size = 76 }: { size?: number }) {
  return (
    <Image
      source={LOGO_MARK}
      accessibilityLabel="GigFlow logo"
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.24) }}
      resizeMode="contain"
    />
  );
}

const styles = StyleSheet.create({
  bgRoot: {
    flex: 1,
  },
  bgImage: {
    width: '100%',
    height: '100%',
  },
  glassCard: {
    borderRadius: radius.card,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 4,
  },
  gradientBtnOuter: {
    borderRadius: radius.pill,
    borderWidth: 1,
    overflow: 'hidden',
    minHeight: layout.minTouchTarget,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 6,
  },
  gradientBtnFill: {
    minHeight: layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  iconButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radius.badge + 4,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 4,
  },
  iconButtonFill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
