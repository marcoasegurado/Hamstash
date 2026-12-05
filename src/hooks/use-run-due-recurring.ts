import { useCallback, useEffect } from 'react';

import { runDueRecurring } from '@/lib/recurring';

import { useAppResume } from './use-app-resume';
import { useAuth } from './use-auth';

/**
 * Fills in recurring transactions after login and whenever the app comes back
 * to the foreground. The database de-duplicates occurrences, so extra calls
 * are harmless.
 */
export function useRunDueRecurring(): void {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;

  useEffect(() => {
    if (!userId) return;
    void runDueRecurring();
  }, [userId]);

  const runOnResume = useCallback(() => {
    if (!userId) return;
    void runDueRecurring();
  }, [userId]);

  useAppResume(runOnResume);
}
