import { useCallback, useEffect } from 'react';
import { Alert } from 'react-native';

import { subscribeToDataChanges } from '@/lib/data-events';
import { flushTransactionQueue } from '@/lib/offline-queue';

import { useAppResume } from './use-app-resume';
import { useAuth } from './use-auth';

type FlushOptions = {
  /** Show an alert when the server refused something (default: true). */
  announce?: boolean;
};

/** Accounts already told that the stored session expired. */
const warnedSessions = new Set<string>();

/**
 * Sends the entries saved while offline. `announce` keeps the retry attempts
 * made on focus silent and only reports a real problem once.
 */
export function useFlushOfflineQueue(): (options?: FlushOptions) => Promise<void> {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;

  return useCallback(
    async ({ announce = true }: FlushOptions = {}) => {
      if (!userId) return;

      const result = await flushTransactionQueue(userId);
      if (!announce) return;

      if (result.needsLogin && !warnedSessions.has(userId)) {
        warnedSessions.add(userId);
        Alert.alert(
          'Log in again to sync',
          'Your session ended before your saved entries could be sent. Log in again and they will sync on their own.',
        );
        return;
      }

      if (result.messages.length > 0) {
        Alert.alert('One entry could not sync', result.messages.join('\n\n'));
      }
    },
    [userId],
  );
}

/**
 * Replays the offline queue after login, when the app returns to the
 * foreground, and after any write (which is also how a failed save that is now
 * online again gets retried).
 */
export function useOfflineSync(): void {
  const flush = useFlushOfflineQueue();

  useEffect(() => {
    void flush();
  }, [flush]);

  useAppResume(() => {
    void flush();
  });

  useEffect(
    () =>
      subscribeToDataChanges(() => {
        void flush({ announce: false });
      }),
    [flush],
  );
}
