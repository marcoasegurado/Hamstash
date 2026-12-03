import * as Linking from 'expo-linking';
import { useEffect, useMemo, useState } from 'react';

import { parseRecoveryLink, type RecoveryLink } from '@/lib/password-recovery';

type RecoveryLinkState = {
  link: RecoveryLink;
  /** True while the URL that opened the app is still being read. */
  isChecking: boolean;
};

/**
 * Reads the reset link that opened the app. Supabase puts the tokens after the
 * `#`, which expo-router does not expose as route params, so the raw URL is
 * read here instead.
 */
export function useRecoveryLink(): RecoveryLinkState {
  const [url, setUrl] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    let isActive = true;

    void Linking.getInitialURL()
      .then((initial) => {
        // A link tapped while the app was already open wins over the launch URL.
        if (isActive) setUrl((current) => current ?? initial);
      })
      .catch(() => undefined)
      .finally(() => {
        if (isActive) setIsChecking(false);
      });

    const subscription = Linking.addEventListener('url', ({ url: next }) => {
      setUrl(next);
    });

    return () => {
      isActive = false;
      subscription.remove();
    };
  }, []);

  const link = useMemo(() => parseRecoveryLink(url), [url]);

  return { link, isChecking };
}
