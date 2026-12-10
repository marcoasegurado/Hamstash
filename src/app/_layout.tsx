import {
  BricolageGrotesque_500Medium,
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
} from '@expo-google-fonts/bricolage-grotesque';
import { DMMono_400Regular, DMMono_500Medium } from '@expo-google-fonts/dm-mono';
import { InstrumentSerif_400Regular_Italic } from '@expo-google-fonts/instrument-serif';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ReduceMotion, ReducedMotionConfig } from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastProvider } from '@/components/feedback/toast-provider';
import { AuthProvider, useAuth } from '@/hooks/use-auth';
import { useAuthRedirect } from '@/hooks/use-auth-redirect';
import { useOfflineSync } from '@/hooks/use-offline-sync';
import { useRunDueRecurring } from '@/hooks/use-run-due-recurring';
import { useSessionRefresh } from '@/hooks/use-session-refresh';
import { configureNotifications } from '@/lib/notifications';
import { colors } from '@/theme';

// With two top-level groups Expo Router would otherwise pick (auth) as the
// first screen on a cold start.
export const unstable_settings = {
  initialRouteName: '(tabs)',
};

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    // Handler + Android channel, once per launch.
    void configureNotifications();
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      {/* Layout animations obey the system Reduce Motion setting by default. */}
      <ReducedMotionConfig mode={ReduceMotion.System} />
      <SafeAreaProvider>
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function RootNavigator() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    BricolageGrotesque_500Medium,
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    DMMono_400Regular,
    DMMono_500Medium,
    InstrumentSerif_400Regular_Italic,
  });
  const { isLoading } = useAuth();
  const isReady = (fontsLoaded || fontError !== null) && !isLoading;

  useSessionRefresh();
  // Create any recurring transactions that became due while the app was away.
  useRunDueRecurring();
  // Send entries that were saved without a connection.
  useOfflineSync();

  // Wait for the saved session before deciding where to send the user.
  useAuthRedirect(isReady);

  useEffect(() => {
    if (isReady) {
      void SplashScreen.hideAsync();
    }
  }, [isReady]);

  if (!isReady) {
    return null;
  }

  return (
    <ToastProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          // Pages crossfade while their content slides 16px (PageTransition).
          animation: 'fade',
        }}>
        <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen
          name="add-transaction"
          options={{ presentation: 'modal', animation: 'fade' }}
        />
      </Stack>
    </ToastProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
