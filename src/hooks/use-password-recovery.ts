import { useCallback, useEffect, useRef, useState } from 'react';

import { supabase } from '@/lib/supabase';

import { useAuth } from './use-auth';
import { useRecoveryLink } from './use-recovery-link';

export type PasswordRecoveryStatus = 'checking' | 'invalid' | 'ready' | 'done';

/** A link tapped while the app is open can arrive just after the screen mounts. */
const LINK_GRACE_MS = 700;

type LinkSessionState = 'idle' | 'active' | 'failed';

/**
 * Turns the link from the reset email into a short-lived session, then saves
 * the new password. Keeps the reset screen free of Supabase calls.
 */
export function usePasswordRecovery() {
  const { updatePassword, signOut } = useAuth();
  const { link, isChecking } = useRecoveryLink();

  const [sessionState, setSessionState] = useState<LinkSessionState>('idle');
  const [isGraceOver, setIsGraceOver] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handledLink = useRef<string | null>(null);
  // Written from callbacks only, so the cleanup below always reads a settled value.
  const hasRecoverySession = useRef(false);
  const hasSavedPassword = useRef(false);

  // Leaving without saving would otherwise leave the recovery session active.
  useEffect(() => {
    return () => {
      if (hasRecoverySession.current && !hasSavedPassword.current) void signOut();
    };
  }, [signOut]);

  useEffect(() => {
    if (isChecking) return;

    if (link.kind === 'none') {
      // Still no link after a moment: this is not a reset link.
      const timer = setTimeout(() => {
        setIsGraceOver(true);
      }, LINK_GRACE_MS);

      return () => {
        clearTimeout(timer);
      };
    }

    if (link.kind === 'error') return;

    const signature = link.kind === 'tokens' ? link.accessToken : link.code;
    if (handledLink.current === signature) return;
    handledLink.current = signature;

    void (async () => {
      const result =
        link.kind === 'tokens'
          ? await supabase.auth.setSession({
              access_token: link.accessToken,
              refresh_token: link.refreshToken,
            })
          : await supabase.auth.exchangeCodeForSession(link.code);

      if (result.error) {
        console.warn('The reset link could not be used:', result.error.message);
        setSessionState('failed');
        return;
      }

      hasRecoverySession.current = true;
      setSessionState('active');
    })();
  }, [link, isChecking]);

  const savePassword = useCallback(
    async (password: string) => {
      setIsSubmitting(true);
      setError(null);

      const result = await updatePassword(password);

      if (result.error) {
        setError(result.error);
        setIsSubmitting(false);
        return;
      }

      // A recovery session is not a normal login, so the user logs in again.
      hasSavedPassword.current = true;
      await signOut();
      setIsSubmitting(false);
      setIsSaved(true);
    },
    [signOut, updatePassword],
  );

  // Derived, so nothing has to be reset when a late link finally arrives.
  let status: PasswordRecoveryStatus = 'checking';
  if (isSaved) {
    status = 'done';
  } else if (link.kind === 'error' || sessionState === 'failed') {
    status = 'invalid';
  } else if (link.kind === 'none') {
    status = isGraceOver ? 'invalid' : 'checking';
  } else if (sessionState === 'active') {
    status = 'ready';
  }

  return { status, error, isSubmitting, savePassword };
}
