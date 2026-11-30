import type { AuthError, Session } from '@supabase/supabase-js';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { supabase } from '@/lib/supabase';

type AuthResult = {
  error: string | null;
  /** True when Supabase requires the user to confirm their email before logging in. */
  needsEmailConfirmation?: boolean;
};

type AuthContextValue = {
  session: Session | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/** Turns Supabase's technical errors into short, friendly messages. */
function messageFor(error: AuthError): string {
  const text = error.message.toLowerCase();

  if (error.code === 'invalid_credentials' || text.includes('invalid login credentials')) {
    return 'Email or password is incorrect.';
  }
  if (error.code === 'email_not_confirmed' || text.includes('email not confirmed')) {
    return 'Please confirm your email first — check your inbox.';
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
    return 'Can’t reach the server. Check your internet connection and try again.';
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

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isLoading,
      signIn: async (email, password) => {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        return { error: error ? messageFor(error) : null };
      },
      signUp: async (email, password) => {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) return { error: messageFor(error) };

        // With email confirmation on, Supabase returns a user but no session.
        return { error: null, needsEmailConfirmation: !data.session };
      },
      signOut: async () => {
        const { error } = await supabase.auth.signOut();
        if (error) console.warn('Sign out failed:', error.message);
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
