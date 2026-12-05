import type { BottomTabBarProps } from 'expo-router/tabs';
import { router } from 'expo-router';
import {
  House,
  LayoutGrid,
  List,
  Plus,
  Settings,
  type LucideIcon,
} from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, fonts, layout, radii, shadows, spacing } from '@/theme';

type NavTab = {
  route: string;
  label: string;
  icon: LucideIcon;
};

// Home, History, [FAB], Categories, Settings — Figma node 4:92.
const TABS: NavTab[] = [
  { route: 'index', label: 'Home', icon: House },
  { route: 'history', label: 'History', icon: List },
  { route: 'categories', label: 'Categories', icon: LayoutGrid },
  { route: 'settings', label: 'Settings', icon: Settings },
];

export function BottomNav({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  // Hidden tabs keep the tab they were opened from highlighted.
  const currentRoute = state.routes[state.index]?.name;
  const activeRoute =
    currentRoute === 'reports'
      ? 'history'
      : currentRoute === 'recurring'
        ? 'settings'
        : currentRoute;

  const renderTab = (tab: NavTab) => {
    const route = state.routes.find((item) => item.name === tab.route);
    if (!route) return null;

    const isCurrent = tab.route === currentRoute;
    const isActive = tab.route === activeRoute;
    const Icon = tab.icon;

    return (
      <PressableScale
        key={tab.route}
        accessibilityRole="tab"
        accessibilityLabel={tab.label}
        accessibilityState={{ selected: isActive }}
        onPress={() => {
          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isCurrent && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        }}
        activeScale={0.94}
        activeOpacity={0.85}
        style={styles.tab}>
        <Icon
          size={layout.tabIconSize}
          color={isActive ? colors.primary : colors.placeholder}
          strokeWidth={2}
        />
        <Text style={[styles.label, isActive && styles.labelActive]} numberOfLines={1}>
          {tab.label}
        </Text>
      </PressableScale>
    );
  };

  return (
    <View style={[styles.wrapper, { height: layout.tabBarHeight + insets.bottom }]}>
      <View
        style={[
          styles.bar,
          {
            height: layout.tabBarHeight + insets.bottom,
            paddingBottom: insets.bottom,
          },
        ]}>
        <View style={styles.tabs}>
          {renderTab(TABS[0])}
          {renderTab(TABS[1])}

          <View style={styles.fabSlot}>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Add transaction"
              onPress={() => router.push('/add-transaction')}
              activeScale={0.94}
              style={styles.fab}>
              <Plus size={22} color={colors.white} strokeWidth={2.5} />
            </PressableScale>
          </View>

          {renderTab(TABS[2])}
          {renderTab(TABS[3])}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
    pointerEvents: 'box-none',
  },
  bar: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    ...shadows.nav,
  },
  tabs: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tab: {
    width: layout.tabItemWidth,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 14,
    color: colors.placeholder,
  },
  labelActive: {
    fontFamily: fonts.semiBold,
    color: colors.primary,
  },
  fabSlot: {
    width: 56,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    width: 44,
    height: 44,
    borderRadius: radii.pill + 2,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.fab,
  },
});
