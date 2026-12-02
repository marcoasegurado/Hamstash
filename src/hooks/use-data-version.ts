import { useSyncExternalStore } from 'react';

import { getDataVersion, subscribeToDataChanges } from '@/lib/data-events';

/** Increments every time user data is written, so screens can react to it. */
export function useDataVersion(): number {
  return useSyncExternalStore(subscribeToDataChanges, getDataVersion, getDataVersion);
}
