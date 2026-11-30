import { useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';

import { useAuth } from './use-auth';

/**
 * Keeps navigation in sync with the login state:
 * logged out → Login, logged in → tabs.
 */
export function useAuthRedirect(enabled: boolean) {
  const { session } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!enabled) return;

    const isInAuthGroup = segments[0] === '(auth)';

    if (!session && !isInAuthGroup) {
      router.replace('/login');
    } else if (session && isInAuthGroup) {
      router.replace('/');
    }
  }, [enabled, session, segments, router]);
}
