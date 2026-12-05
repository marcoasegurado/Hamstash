/**
 * Offline reads (PLAN.md step 17, stage 1): the last successful response of
 * each screen is saved in AsyncStorage keyed by user, so a failed fetch can
 * fall back to it instead of showing an error screen. Writes are still online
 * only — stage 2 is not built yet.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY_PREFIX = '@hamstash/offline/v1';

export const CACHE_KEYS = {
  allowance: 'allowance',
  categories: 'categories',
  recentTransactions: 'recent-transactions',
  history: 'history',
  recurring: 'recurring',
} as const;

function cacheKey(userId: string, name: string): string {
  return `${KEY_PREFIX}/${userId}/${name}`;
}

export async function readCache<T>(userId: string, name: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(cacheKey(userId, name));
    return raw ? (JSON.parse(raw) as T) : null;
  } catch (error) {
    console.warn(`Reading the ${name} cache failed:`, error);
    return null;
  }
}

export async function writeCache<T>(userId: string, name: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(cacheKey(userId, name), JSON.stringify(value));
  } catch (error) {
    console.warn(`Saving the ${name} cache failed:`, error);
  }
}

async function keysForUser(userId: string): Promise<string[]> {
  const keys = await AsyncStorage.getAllKeys();
  const prefix = `${KEY_PREFIX}/${userId}/`;
  return keys.filter((key) => key.startsWith(prefix));
}

/** Removes everything cached for one account (called on logout). */
export async function clearUserCache(userId: string): Promise<void> {
  try {
    const keys = await keysForUser(userId);
    if (keys.length > 0) await AsyncStorage.multiRemove(keys);
  } catch (error) {
    console.warn('Clearing the offline cache failed:', error);
  }
}

/** Drops other accounts' saved data so it never leaks across users on one phone. */
export async function clearOtherUsersCache(userId: string): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const mine = `${KEY_PREFIX}/${userId}/`;
    const others = keys.filter(
      (key) => key.startsWith(`${KEY_PREFIX}/`) && !key.startsWith(mine),
    );
    if (others.length > 0) await AsyncStorage.multiRemove(others);
  } catch (error) {
    console.warn('Clearing other accounts’ offline cache failed:', error);
  }
}

/**
 * Supabase reports "no internet" as a fetch failure without a PostgREST error
 * code. Detecting it lets the UI say "Offline" instead of blaming the server.
 */
export function isNetworkFailure(
  error: { message?: string; code?: string } | null | undefined,
): boolean {
  if (!error) return false;
  const message = (error.message ?? '').toLowerCase();
  return (
    message.includes('network request failed') ||
    message.includes('failed to fetch') ||
    message.includes('fetch failed') ||
    message.includes('network error') ||
    message.includes('timed out') ||
    message.includes('timeout')
  );
}
