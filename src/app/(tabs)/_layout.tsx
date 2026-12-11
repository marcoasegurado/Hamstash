import { Tabs } from 'expo-router';

import { BottomNav } from '@/components/navigation/bottom-nav';
import { colors } from '@/theme';

export default function TabsLayout() {
  return (
    <Tabs
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.paper },
        // Same-level tab switches crossfade; the active tab marker carries the
        // direction, so a horizontal slide would be noise.
        animation: 'fade',
      }}
      tabBar={(props) => <BottomNav {...props} />}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="history" options={{ title: 'History' }} />
      <Tabs.Screen name="categories" options={{ title: 'Categories' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
      {/* Reached from History; BottomNav intentionally renders no button for it. */}
      <Tabs.Screen name="reports" options={{ title: 'Reports' }} />
      {/* Reached from Settings; BottomNav keeps Settings highlighted for it. */}
      <Tabs.Screen name="recurring" options={{ title: 'Recurring' }} />
    </Tabs>
  );
}
