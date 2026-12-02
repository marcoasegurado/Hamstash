import { useEffect } from 'react';
import { AppState } from 'react-native';

import { supabase } from '@/lib/supabase';

/**
 * supabase-js stops its token refresh timer while the app is backgrounded, so a
 * session that has been closed for a while looks expired when the app is
 * reopened. Restarting the timer also refreshes an expired token right away,
 * which keeps the user on Home instead of sending them back to Login.
 */
export function useSessionRefresh(): void {
  useEffect(() => {
    void supabase.auth.startAutoRefresh();

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void supabase.auth.startAutoRefresh();
      } else {
        void supabase.auth.stopAutoRefresh();
      }
    });

    return () => {
      subscription.remove();
      void supabase.auth.stopAutoRefresh();
    };
  }, []);
}
