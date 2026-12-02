import { useEffect, useRef } from 'react';

import { useDataVersion } from './use-data-version';

/**
 * Runs `refresh` whenever any screen writes data (a new transaction, a deleted
 * category, a saved allowance...). The first render is skipped because each
 * hook already loads its own data on mount.
 */
export function useDataRefresh(refresh: () => void): void {
  const version = useDataVersion();
  const isFirstRender = useRef(true);
  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    refreshRef.current();
  }, [version]);
}
