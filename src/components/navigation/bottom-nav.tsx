import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/tabs';
import {
  AlignLeft,
  House,
  LayoutGrid,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react-native';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AddSeedButton } from '@/components/larder/seed-tray';
import { PressableScale } from '@/components/ui/pressable-scale';
import { colors, DURATION, EASING, fonts } from '@/theme';

type NavTab = {
  route: string;
  label: string;
  icon: LucideIcon;
};

// Home, History, Categories, Settings + the seed add button (Figma node 105:533).
const TABS: NavTab[] = [
  { route: 'index', label: 'HOME', icon: House },
  { route: 'history', label: 'HISTORY', icon: AlignLeft },
  { route: 'categories', label: 'CATEGORIES', icon: LayoutGrid },
  { route: 'settings', label: 'SETTINGS', icon: SlidersHorizontal },
];

type NavTabButtonProps = {
  tab: NavTab;
  isCurrent: boolean;
  isActive: boolean;
  onPress: () => void;
};

function NavTabButton({ tab, isCurrent, isActive, onPress }: NavTabButtonProps) {
  const isReducedMotion = useReducedMotion();
  const progress = useSharedValue(isActive ? 1 : 0);
  const Icon = tab.icon;

  useEffect(() => {
    progress.value = withTiming(isActive ? 1 : 0, {
      duration: isReducedMotion ? DURATION.feedback : DURATION.micro,
      easing: EASING.move,
    });
  }, [isActive, isReducedMotion, progress]);

  // The gold rule grows from its centre instead of popping on.
  const markerStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scaleX: progress.value }],
  }));

  return (
    <PressableScale
      accessibilityRole="tab"
      accessibilityLabel={tab.label}
      accessibilityState={{ selected: isActive }}
      onPress={onPress}
      activeScale={0.94}
      activeOpacity={0.85}
      style={styles.tab}>
      <Animated.View style={[styles.marker, markerStyle]} />
      <Icon size={20} color={isActive ? colors.paper : colors.paperMuted} strokeWidth={1.6} />
      <Text style={[styles.label, isActive && styles.labelActive]} numberOfLines={1}>
        {tab.label}
      </Text>
    </PressableScale>
  );
}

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

    return (
      <NavTabButton
        key={tab.route}
        tab={tab}
        isCurrent={isCurrent}
        isActive={isActive}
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
      />
    );
  };

  return (
    <View style={[styles.wrapper, { paddingBottom: insets.bottom }]}>
      <View style={styles.bar}>
        <View style={styles.tabs}>
          {renderTab(TABS[0])}
          {renderTab(TABS[1])}
          {renderTab(TABS[2])}
          {renderTab(TABS[3])}
        </View>

        <View style={styles.addSlot}>
          <AddSeedButton onPress={() => router.push('/add-transaction')} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.ink,
  },
  bar: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: colors.ink,
  },
  tabs: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  tab: {
    flex: 1,
    height: 64,
    alignItems: 'center',
    paddingTop: 14,
    gap: 7,
  },
  marker: {
    position: 'absolute',
    top: 5,
    width: 22,
    height: 3,
    backgroundColor: colors.seedGold,
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 8.5,
    lineHeight: 11,
    letterSpacing: 0.51,
    color: colors.paperMuted,
  },
  labelActive: {
    color: colors.paper,
  },
  addSlot: {
    width: 84,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
