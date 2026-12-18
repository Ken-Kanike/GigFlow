import { useRouter } from 'expo-router';
import { type BottomTabBarProps, Tabs } from 'expo-router/js-tabs';
import { useWindowDimensions } from 'react-native';

import { useIsOffline } from '@/core/network/use-is-offline';
import { layout } from '@/core/theme/theme';
import { AppHeader } from '@/core/ui/app-header';
import { AppNavBar } from '@/core/ui/app-nav-bar';
import { OfflineBanner } from '@/core/ui/offline-banner';
import { BrandMark } from '@/core/ui/primitives';

const todayLabel = () =>
  new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

export default function TabsLayout() {
  const router = useRouter();
  const isOffline = useIsOffline();
  const { width } = useWindowDimensions();
  const wide = width >= layout.wideBreakpoint;

  const renderTabBar = ({ state }: BottomTabBarProps) => {
    const activeRoute = state.routes[state.index]?.name;

    return (
      <AppNavBar
        wide={wide}
        createDisabled={isOffline}
        onCreate={() => router.push('/task/new')}
        items={[
          {
            label: 'Tasks',
            icon: 'clipboard-check-outline',
            activeIcon: 'clipboard-check',
            focused: activeRoute === 'index',
            onPress: () => router.navigate('/'),
          },
          {
            label: 'Settings',
            icon: 'cog-outline',
            activeIcon: 'cog',
            focused: activeRoute === 'settings',
            onPress: () => router.navigate('/settings'),
          },
        ]}
      />
    );
  };

  return (
    <Tabs
      tabBar={renderTabBar}
      screenOptions={{
        tabBarPosition: wide ? 'left' : 'bottom',
        header: ({ options, route }) => (
          <>
            <AppHeader
              title={options.title ?? ''}
              subtitle={route.name === 'index' ? todayLabel() : undefined}
              leading={wide ? undefined : <BrandMark size={40} />}
            />
            <OfflineBanner visible={isOffline} />
          </>
        ),
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'My tasks' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
    </Tabs>
  );
}
