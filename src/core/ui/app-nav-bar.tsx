import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { layout, radius, spacing, useAppTheme } from '@/core/theme/theme';

import { BrandMark, GradientButton } from './primitives';

export interface NavItem {
  label: string;
  icon: string;
  activeIcon: string;
  focused: boolean;
  onPress: () => void;
}

interface AppNavBarProps {
  items: NavItem[];
  wide: boolean;
  createDisabled: boolean;
  onCreate: () => void;
}

/** Bottom bar on phones, side navigation on wide windows. */
export function AppNavBar({ items, wide, createDisabled, onCreate }: AppNavBarProps) {
  const { surfaces } = useAppTheme();
  const insets = useSafeAreaInsets();
  const middle = Math.ceil(items.length / 2);
  const create = (
    <GradientButton
      icon="plus"
      label="New task"
      onPress={onCreate}
      disabled={createDisabled}
      iconOnly={!wide}
      style={wide ? styles.railCreate : styles.barCreate}
    />
  );
  const colors = { backgroundColor: surfaces.card, borderColor: surfaces.border };

  if (wide) {
    return (
      <View style={[styles.rail, colors, { paddingTop: insets.top + spacing.xl }]}>
        <View style={styles.railBrand}>
          <BrandMark size={36} />
          <Text variant="titleLarge">GigFlow</Text>
        </View>
        {create}
        {items.map((item) => (
          <NavButton key={item.label} item={item} wide />
        ))}
      </View>
    );
  }

  return (
    <View style={[styles.bar, colors, { paddingBottom: insets.bottom + spacing.sm }]}>
      {items.slice(0, middle).map((item) => (
        <NavButton key={item.label} item={item} />
      ))}
      {create}
      {items.slice(middle).map((item) => (
        <NavButton key={item.label} item={item} />
      ))}
    </View>
  );
}

function NavButton({ item, wide = false }: { item: NavItem; wide?: boolean }) {
  const theme = useAppTheme();
  const color = item.focused ? theme.colors.primary : theme.colors.onSurfaceVariant;

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={item.label}
      aria-current={item.focused ? 'page' : undefined}
      onPress={item.onPress}
      style={({ pressed }) => [
        wide ? styles.railItem : styles.barItem,
        wide && item.focused && { backgroundColor: theme.colors.primaryContainer },
        pressed && styles.pressed,
      ]}
    >
      <Icon source={item.focused ? item.activeIcon : item.icon} size={24} color={color} />
      <Text variant={wide ? 'labelLarge' : 'labelMedium'} style={{ color }}>
        {item.label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  barItem: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  barCreate: {
    width: layout.minTouchTarget + spacing.sm,
    paddingHorizontal: 0,
    marginHorizontal: spacing.xs,
  },
  rail: {
    width: 240,
    borderRightWidth: 1,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  railBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xs,
    marginBottom: spacing.lg,
  },
  railCreate: {
    marginBottom: spacing.md,
  },
  railItem: {
    minHeight: layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.control,
  },
  pressed: {
    opacity: 0.7,
  },
});
