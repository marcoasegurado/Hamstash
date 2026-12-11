import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SavedToast } from '@/components/feedback/saved-toast';
import { MOTION } from '@/theme';
import type { TransactionType } from '@/types/models';

export type SavedToastPayload = {
  type: TransactionType;
  title: string;
  detail: string;
  amount: string;
  /** Omitted when the save cannot be undone (for example, an edit). */
  onUndo?: () => void;
};

type ToastContextValue = {
  showSavedToast: (payload: SavedToastPayload) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

/** Toast recipe: 180 ms in, 2.2 s visible, 160 ms out. */
const VISIBLE_MS = MOTION.toastVisible;
/** Time for the fade/slide out before the slip unmounts. */
const EXIT_MS = MOTION.toastExit;

/**
 * Hosts the v3 saved-toast below the status bar at the top of the screen. It
 * lives in the root layout so the toast survives the trip back from the
 * add-transaction screen.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<SavedToastPayload | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const dismiss = useCallback(() => {
    clearTimers();
    setIsVisible(false);
    timers.current.push(setTimeout(() => setToast(null), EXIT_MS));
  }, [clearTimers]);

  const showSavedToast = useCallback(
    (payload: SavedToastPayload) => {
      clearTimers();
      setToast(payload);
      setIsVisible(true);
      timers.current.push(setTimeout(dismiss, VISIBLE_MS));
    },
    [clearTimers, dismiss],
  );

  useEffect(() => clearTimers, [clearTimers]);

  const value = useMemo(() => ({ showSavedToast }), [showSavedToast]);

  const handleUndo = useCallback(() => {
    dismiss();
    toast?.onUndo?.();
  }, [dismiss, toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}

      {toast ? (
        <View
          style={[styles.host, { top: insets.top + 12 }]}
          pointerEvents={isVisible ? 'box-none' : 'none'}>
          <SavedToast
            type={toast.type}
            title={toast.title}
            detail={toast.detail}
            amount={toast.amount}
            onUndo={toast.onUndo ? handleUndo : undefined}
            visible={isVisible}
          />
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used inside ToastProvider.');
  }
  return context;
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: 20,
    right: 20,
    zIndex: 100,
    elevation: 100,
  },
});
