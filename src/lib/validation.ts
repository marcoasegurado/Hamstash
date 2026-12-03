const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;

export const MIN_PASSWORD_LENGTH = 6;
export const USERNAME_RULES = 'Use 3–20 characters: a–z, 0–9 or _';

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

export function isValidUsername(username: string): boolean {
  return USERNAME_PATTERN.test(normalizeUsername(username));
}

/** Anything with an @ is an email: old accounts still log in with theirs. */
export function looksLikeEmail(value: string): boolean {
  return value.includes('@');
}
