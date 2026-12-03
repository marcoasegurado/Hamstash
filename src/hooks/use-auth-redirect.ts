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

    // The reset screen owns the session it creates from the email link. Sending
    // the user to Home, or to Login before the link is read, would break it.
    if (segments[1] === 'reset-password') return;

    const isInAuthGroup = segments[0] === '(auth)';

    if (!session && !isInAuthGroup) {
      router.replace('/login');
    } else if (session && isInAuthGroup) {
      router.replace('/');
    }
  }, [enabled, session, segments, router]);
}
