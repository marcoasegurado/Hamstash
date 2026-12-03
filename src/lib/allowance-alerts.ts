import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Which allowance warning notifications were already sent in the current
 * allowance period (PLAN.md step 20). Stored per phone so the 20% and 10%
 * alerts never repeat, and forgotten when a new allowance starts.
 */
export type AllowanceAlertState = {
  /** The allowance row id, so a new period starts from a clean slate. */
  periodKey: string;
  levels: Array<'low' | 'critical'>;
};

const KEY_PREFIX = '@hamstash/allowance-alerts/v1';

function keyFor(userId: string): string {
  return `${KEY_PREFIX}/${userId}`;
}

export async function readAllowanceAlertState(
  userId: string,
): Promise<AllowanceAlertState | null> {
  try {
    const raw = await AsyncStorage.getItem(keyFor(userId));
    if (!raw) return null;

    const stored = JSON.parse(raw) as Partial<AllowanceAlertState>;
    if (typeof stored.periodKey !== 'string' || !Array.isArray(stored.levels)) return null;

    const levels = stored.levels.filter(
      (level): level is 'low' | 'critical' => level === 'low' || level === 'critical',
    );

    return { periodKey: stored.periodKey, levels };
  } catch (error) {
    console.warn('Reading the allowance alert state failed:', error);
    return null;
  }
}

export async function writeAllowanceAlertState(
  userId: string,
  state: AllowanceAlertState,
): Promise<void> {
  try {
    await AsyncStorage.setItem(keyFor(userId), JSON.stringify(state));
  } catch (error) {
    console.warn('Saving the allowance alert state failed:', error);
  }
}
