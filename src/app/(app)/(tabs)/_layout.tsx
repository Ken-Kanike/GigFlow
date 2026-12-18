import { useRouter } from 'expo-router';
import { type BottomTabBarProps, Tabs } from 'expo-router/js-tabs';
import { useWindowDimensions } from 'react-native';

import { useIsOffline } from '@/core/network/use-is-offline';
import { layout } from '@/core/theme/theme';
import { AppHeader } from '@/core/ui/app-header';
import { AppNavBar } from '@/core/ui/app-nav-bar';
import { OfflineBanner } from '@/core/ui/offline-banner';
import { BrandMark } from '@/core/ui/primitives';

const TABS = [
  {
    route: 'index',
    href: '/',
    label: 'Tasks',
    icon: 'clipboard-check-outline',
    activeIcon: 'clipboard-check',
  },
  {
    route: 'calendar',
    href: '/calendar',
    label: 'Calendar',
    icon: 'calendar-month-outline',
    activeIcon: 'calendar-month',
  },
  {
    route: 'assistant',
    href: '/assistant',
    label: 'Assistant',
    icon: 'robot-outline',
    activeIcon: 'robot',
  },
  {
    route: 'settings',
    href: '/settings',
    label: 'Settings',
    icon: 'cog-outline',
    activeIcon: 'cog',
  },
] as const;

const todayLabel = () =>
  new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

export default function TabsLayout() {
  const router = useRouter();
  const isOffline = useIsOffline();
  const { width } = useWindowDimensions();
  const wide = width >= layout.wideBreakpoint;

  const renderTabBar = ({ state }: BottomTabBarProps) => {
    const activeRoute = state.routes[state.index]?.name;
    // On phones, the chat needs the space at the bottom for its message field.
    if (!wide && activeRoute === 'assistant') return null;

    return (
      <AppNavBar
        wide={wide}
        createDisabled={isOffline}
        onCreate={() => router.push('/task/new')}
        items={TABS.map(({ route, href, ...item }) => ({
          ...item,
          focused: activeRoute === route,
          onPress: () => router.navigate(href),
        }))}
      />
    );
  };

  return (
    <Tabs
      tabBar={renderTabBar}
      backBehavior="history"
      screenOptions={{
        tabBarPosition: wide ? 'left' : 'bottom',
        header: ({ options, route, navigation }) => (
          <>
            <AppHeader
              title={options.title ?? ''}
              subtitle={route.name === 'index' ? todayLabel() : undefined}
              leading={wide ? undefined : <BrandMark size={40} />}
              onBack={
                !wide && route.name === 'assistant'
                  ? () => (navigation.canGoBack() ? navigation.goBack() : router.navigate('/'))
                  : undefined
              }
            />
            <OfflineBanner visible={isOffline} />
          </>
        ),
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'My tasks' }} />
      <Tabs.Screen name="calendar" options={{ title: 'Calendar' }} />
      <Tabs.Screen name="assistant" options={{ title: 'Assistant' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
    </Tabs>
  );
}
