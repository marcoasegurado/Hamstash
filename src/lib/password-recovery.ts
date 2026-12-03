/**
 * Password recovery (PLAN.md step 18).
 *
 * Supabase emails a link that comes back to RECOVERY_REDIRECT_URL. Depending on
 * the project's flow it carries either a `code` (PKCE) or the session tokens in
 * the URL fragment (implicit). A native app has no browser to read that for us,
 * so the reset screen parses the raw URL itself.
 */

/** Must also be listed in Supabase → Authentication → URL Configuration. */
export const RECOVERY_REDIRECT_URL = 'hamstash://reset-password';

export type RecoveryLink =
  | { kind: 'tokens'; accessToken: string; refreshToken: string }
  | { kind: 'code'; code: string }
  | { kind: 'error' }
  | { kind: 'none' };

type Params = Record<string, string>;

function decode(value: string): string {
  try {
    return decodeURIComponent(value.replace(/\+/g, ' '));
  } catch {
    return value;
  }
}

function readParams(raw: string): Params {
  const params: Params = {};

  for (const pair of raw.split('&')) {
    if (!pair) continue;

    const separator = pair.indexOf('=');
    const key = separator === -1 ? pair : pair.slice(0, separator);
    const value = separator === -1 ? '' : pair.slice(separator + 1);
    params[decode(key)] = decode(value);
  }

  return params;
}

/** Reads the fragment when there is one, otherwise the query string. */
export function parseRecoveryLink(url: string | null | undefined): RecoveryLink {
  if (!url) return { kind: 'none' };

  const hashIndex = url.indexOf('#');
  const fragment = hashIndex >= 0 ? url.slice(hashIndex + 1) : '';

  const queryIndex = url.indexOf('?');
  const query = queryIndex >= 0 ? (url.slice(queryIndex + 1).split('#')[0] ?? '') : '';

  const params = readParams(fragment || query);

  // Supabase reports an expired or already-used link this way.
  if (params.error || params.error_code) return { kind: 'error' };

  const accessToken = params.access_token;
  const refreshToken = params.refresh_token;
  if (accessToken && refreshToken) {
    return { kind: 'tokens', accessToken, refreshToken };
  }

  if (params.code) return { kind: 'code', code: params.code };

  return { kind: 'none' };
}
