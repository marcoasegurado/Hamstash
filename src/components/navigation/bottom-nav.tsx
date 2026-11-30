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
import { Pressable, StyleSheet, Text, View } from 'react-native';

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
  const activeRoute = state.routes[state.index]?.name;

  const renderTab = (tab: NavTab) => {
    const route = state.routes.find((item) => item.name === tab.route);
    if (!route) return null;

    const isActive = tab.route === activeRoute;
    const Icon = tab.icon;

    return (
      <Pressable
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

          if (!isActive && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        }}
        style={({ pressed }) => [styles.tab, pressed && styles.tabPressed]}>
        <Icon
          size={layout.tabIconSize}
          color={isActive ? colors.primary : colors.placeholder}
          strokeWidth={2}
        />
        <Text style={[styles.label, isActive && styles.labelActive]} numberOfLines={1}>
          {tab.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View
      style={[styles.wrapper, { height: layout.tabBarHeight + insets.bottom + 30 }]}>
      <View style={styles.fabSlot}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add transaction"
          onPress={() => router.push('/add-transaction')}
          style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}>
          <Plus size={28} color={colors.white} strokeWidth={2.5} />
        </Pressable>
      </View>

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
          <View style={styles.fabGap} />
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
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  tab: {
    width: layout.tabItemWidth,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  tabPressed: {
    opacity: 0.7,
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
  fabGap: {
    width: 56,
  },
  fabSlot: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    pointerEvents: 'box-none',
  },
  fab: {
    width: layout.fabSize,
    height: layout.fabSize,
    borderRadius: radii.fab,
    backgroundColor: colors.primary,
    borderWidth: 4,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.fab,
  },
  fabPressed: {
    transform: [{ scale: 0.94 }],
  },
});
