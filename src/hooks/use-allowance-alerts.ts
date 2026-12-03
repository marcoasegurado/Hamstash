import { useEffect, useRef, useState } from 'react';

import { getAllowanceWarningLevel, type AllowanceSummary } from '@/lib/allowance';
import { readAllowanceAlertState, writeAllowanceAlertState } from '@/lib/allowance-alerts';
import { getReminderPermission, notifyAllowanceLevel } from '@/lib/notifications';

import { useAuth } from './use-auth';

type UseAllowanceAlertsInput = {
  summary: AllowanceSummary | null;
  /** The current allowance row id; a new row means a new period. */
  periodKey: string | null;
};

/**
 * Sends one local notification the first time the allowance drops below 20%
 * and below 10% in a period (PLAN.md step 20). The levels already sent are
 * kept on the phone per period, so a refresh never repeats them.
 */
export function useAllowanceAlerts({ summary, periodKey }: UseAllowanceAlertsInput): void {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;

  // One check at a time. A change that lands mid-check is queued (see `nonce`).
  const isBusy = useRef(false);
  const isQueued = useRef(false);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (!userId || !summary || !periodKey) return;

    const level = getAllowanceWarningLevel(summary);
    if (level === 'ok') return;

    if (isBusy.current) {
      isQueued.current = true;
      return;
    }

    // Overspending crosses the 10% line too, so it uses the critical slot.
    const threshold = level === 'low' ? 'low' : 'critical';

    isBusy.current = true;

    void (async () => {
      try {
        const stored = await readAllowanceAlertState(userId);
        const sent = stored?.periodKey === periodKey ? stored.levels : [];
        if (sent.includes(threshold)) return;

        if ((await getReminderPermission()) !== 'granted') return;

        await notifyAllowanceLevel(level, summary.left);
        await writeAllowanceAlertState(userId, {
          periodKey,
          levels: [...sent, threshold],
        });
      } finally {
        isBusy.current = false;

        if (isQueued.current) {
          isQueued.current = false;
          setNonce((value) => value + 1);
        }
      }
    })();
  }, [nonce, periodKey, summary, userId]);
}
