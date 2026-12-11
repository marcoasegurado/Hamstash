import type { AuthError, Session } from '@supabase/supabase-js';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { clearOtherUsersCache, clearUserCache } from '@/lib/offline-cache';
import { clearOtherUserQueues, clearUserQueue } from '@/lib/offline-queue';
import { cancelAllReminders } from '@/lib/notifications';
import { RECOVERY_REDIRECT_URL } from '@/lib/password-recovery';
import { supabase } from '@/lib/supabase';
import { looksLikeEmail, normalizeUsername } from '@/lib/validation';

export type AuthResult = {
  error: string | null;
  /** True when Supabase requires the user to confirm their email before logging in. */
  needsEmailConfirmation?: boolean;
};

type SignUpInput = {
  username: string;
  /** Kept for password recovery; never used to log in. */
  email: string;
  password: string;
};

type AuthContextValue = {
  session: Session | null;
  isLoading: boolean;
  /** Accepts a username, or an email for accounts created before usernames. */
  signIn: (usernameOrEmail: string, password: string) => Promise<AuthResult>;
  signUp: (input: SignUpInput) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  /**
   * Sends a reset link to the account's real email. Accepts a username or an
   * email, and never reveals whether the account exists.
   */
  requestPasswordReset: (usernameOrEmail: string) => Promise<AuthResult>;
  /** Sets a new password for the session created by the reset link. */
  updatePassword: (newPassword: string) => Promise<AuthResult>;
  /** Confirms the current password, then saves the new one. */
  changePassword: (currentPassword: string, newPassword: string) => Promise<AuthResult>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const UNREACHABLE_ERROR = 'Can’t reach the server. Check your internet connection and try again.';

/** Turns Supabase's technical errors into short, friendly messages. */
function messageFor(error: AuthError): string {
  const text = error.message.toLowerCase();

  if (error.code === 'invalid_credentials' || text.includes('invalid login credentials')) {
    return 'Username or password is incorrect.';
  }
  if (error.code === 'email_not_confirmed' || text.includes('email not confirmed')) {
    return 'Please confirm your email first — check your inbox.';
  }
  // The profile trigger rejects a duplicate username while creating the account.
  if (text.includes('profiles_username_key') || text.includes('database error saving new user')) {
    return 'That username is taken. Try another one.';
  }
  if (error.code === 'user_already_exists' || text.includes('already registered')) {
    return 'That email already has an account. Try logging in instead.';
  }
  if (text.includes('password should be at least')) {
    return 'Password must be at least 6 characters.';
  }
  if (text.includes('unable to validate email') || text.includes('invalid email')) {
    return 'That email address doesn’t look right.';
  }
  if (text.includes('network') || text.includes('fetch')) {
    return UNREACHABLE_ERROR;
  }

  return error.message;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!isActive) return;
        if (error) {
          console.warn('Could not restore the saved session:', error.message);
        }
        setSession(data.session);
      })
      .catch((error: unknown) => {
        console.warn('Could not restore the saved session:', error);
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      isActive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Saved data is per account: drop anything left behind by another user.
  useEffect(() => {
    const userId = session?.user.id;
    if (userId) {
      void clearOtherUsersCache(userId);
      void clearOtherUserQueues(userId);
    }
  }, [session?.user.id]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isLoading,
      signIn: async (usernameOrEmail, password) => {
        const identifier = usernameOrEmail.trim();
        let email = identifier;

        // Supabase signs in with an email, so a username is resolved first.
        if (!looksLikeEmail(identifier)) {
          const { data, error } = await supabase.rpc('email_for_username', {
            p_username: normalizeUsername(identifier),
          });

          if (error) {
            console.warn('Username lookup failed:', error.message);
            // PGRST202 means the profiles migration has not been run yet.
            if (error.code === 'PGRST202' || error.message.includes('schema cache')) {
              return { error: 'Login is not set up on the server yet. Run the latest Supabase migration.' };
            }
            return { error: UNREACHABLE_ERROR };
          }
          if (!data) {
            // Same message as a wrong password, so usernames can't be probed.
            return { error: 'Username or password is incorrect.' };
          }

          email = data;
        }

        const { error } = await supabase.auth.signInWithPassword({ email, password });
        return { error: error ? messageFor(error) : null };
      },
      signUp: async ({ username, email, password }) => {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          // The database trigger copies this into `profiles`.
          options: { data: { username: normalizeUsername(username) } },
        });
        if (error) return { error: messageFor(error) };

        // With email confirmation on, Supabase returns a user but no session.
        return { error: null, needsEmailConfirmation: !data.session };
      },
      signOut: async () => {
        const userId = session?.user.id ?? null;
        const { error } = await supabase.auth.signOut();
        if (error) console.warn('Sign out failed:', error.message);
        // Reminders name this account's allowance, so they must not outlive it.
        await cancelAllReminders();
        // Never leave another account's numbers on the phone.
        if (userId) {
          await clearUserCache(userId);
          await clearUserQueue(userId);
        }
      },
      requestPasswordReset: async (usernameOrEmail) => {
        const identifier = usernameOrEmail.trim();
        let email = identifier;

        if (!looksLikeEmail(identifier)) {
          const { data, error } = await supabase.rpc('email_for_username', {
            p_username: normalizeUsername(identifier),
          });

          if (error) {
            console.warn('Username lookup failed:', error.message);
            if (error.code === 'PGRST202' || error.message.includes('schema cache')) {
              return {
                error:
                  'Password recovery is not set up on the server yet. Run the latest Supabase migration.',
              };
            }
            return { error: UNREACHABLE_ERROR };
          }

          // Unknown username: answer as if the link was sent, so accounts can't be probed.
          if (!data) return { error: null };

          email = data;
        }

        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: RECOVERY_REDIRECT_URL,
        });

        if (!error) return { error: null };

        const text = error.message.toLowerCase();
        if (text.includes('network') || text.includes('fetch')) {
          return { error: UNREACHABLE_ERROR };
        }
        if (error.status === 429 || text.includes('rate limit') || text.includes('too many')) {
          return { error: 'Too many requests. Please wait a few minutes and try again.' };
        }

        // "User not found" and similar stay silent for the same reason as above.
        return { error: null };
      },
      updatePassword: async (newPassword) => {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        return { error: error ? messageFor(error) : null };
      },
      changePassword: async (currentPassword, newPassword) => {
        const email = session?.user.email;
        if (!email) return { error: 'You need to be logged in to change your password.' };

        // Supabase has no "check this password" call, so signing in again is the proof.
        const { error: verifyError } = await supabase.auth.signInWithPassword({
          email,
          password: currentPassword,
        });

        if (verifyError) {
          const text = verifyError.message.toLowerCase();
          if (
            verifyError.code === 'invalid_credentials' ||
            text.includes('invalid login credentials')
          ) {
            return { error: 'Current password is incorrect.' };
          }
          return { error: messageFor(verifyError) };
        }

        const { error } = await supabase.auth.updateUser({ password: newPassword });
        return { error: error ? messageFor(error) : null };
      },
    }),
    [session, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return context;
}
