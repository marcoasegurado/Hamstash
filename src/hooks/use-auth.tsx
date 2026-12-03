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
import { supabase } from '@/lib/supabase';
import { looksLikeEmail, normalizeUsername } from '@/lib/validation';

type AuthResult = {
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
    if (userId) void clearOtherUsersCache(userId);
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
        // Never leave another account's numbers on the phone.
        if (userId) await clearUserCache(userId);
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
