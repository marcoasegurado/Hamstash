import { notifyDataChanged } from '@/lib/data-events';
import { toDateOnly } from '@/lib/dates';
import { supabase } from '@/lib/supabase';

let running: Promise<number> | null = null;

/**
 * Creates every recurring transaction that is due up to the phone's local
 * today. The database guarantees each occurrence is inserted only once, so it
 * is safe to call on login and whenever the app returns to the foreground.
 */
export function runDueRecurring(): Promise<number> {
  // A resume and a login can land together; share the same request.
  if (running) return running;

  running = (async () => {
    try {
      const { data, error } = await supabase.rpc('run_due_recurring', {
        p_today: toDateOnly(new Date()),
      });

      if (error) {
        // PGRST202 means the step 22 migration has not been run yet.
        const missingFunction =
          error.code === 'PGRST202' || error.message.includes('schema cache');
        if (!missingFunction) {
          console.warn('Running recurring transactions failed:', error.message);
        }
        return 0;
      }

      const created = Number(data ?? 0);
      if (created > 0) notifyDataChanged();
      return Number.isFinite(created) ? created : 0;
    } catch (error) {
      console.warn('Running recurring transactions failed:', error);
      return 0;
    } finally {
      running = null;
    }
  })();

  return running;
}
