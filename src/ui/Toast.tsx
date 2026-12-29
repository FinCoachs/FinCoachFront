import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DURATION, GUTTER, RADIUS } from '../constants/theme';
import { createStrictContext } from '../context/createStrictContext';
import { useTheme } from '../context/ThemeContext';
import { useReduceMotion } from '../hooks/useReduceMotion';
import { Icon } from './Icon';
import { TextButton } from './TextButton';
import { Txt } from './Txt';

type ToastOptions = {
  text: string;
  error?: boolean;
  /** « Annuler », « Réessayer ». */
  action?: string;
  onAction?: () => void;
  /** Hauteur occupée en bas de l'écran, zone du système comprise : bouton fixe, barre d'onglets. */
  above?: number;
};
type ToastValue = { showToast: (toast: ToastOptions) => void; hideToast: () => void };

const [ToastContextProvider, useToastValue] = createStrictContext<ToastValue>('useToast');
export const useToast = useToastValue;

const ToastView = ({ toast, onHide }: { toast: ToastOptions; onHide: () => void }) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: reduceMotion ? 0 : DURATION.move,
      easing: Easing.bezier(0.2, 0.8, 0.2, 1),
      useNativeDriver: true,
    }).start();
  }, [progress, reduceMotion]);

  useEffect(() => {
    const timer = setTimeout(onHide, DURATION.toast);
    return () => clearTimeout(timer);
  }, [onHide]);

  const { text, error = false, action, onAction, above } = toast;
  return (
    <Animated.View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.toast,
        {
          bottom: above === undefined ? Math.max(insets.bottom, 16) + 16 : above + 12,
          backgroundColor: colors.surfaceHigh,
          boxShadow: colors.cardShadow,
          opacity: progress,
          transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }],
        },
      ]}
    >
      <Icon
        name={error ? 'alert-circle' : 'checkmark-circle'}
        size={20}
        color={error ? 'danger' : 'income'}
      />
      <Txt type="small" style={styles.text}>
        {text}
      </Txt>
      {!!action && (
        <TextButton
          label={action}
          onPress={() => {
            onHide();
            onAction?.();
          }}
        />
      )}
    </Animated.View>
  );
};

/** Message bref de 5 secondes. Un nouveau message remplace le précédent. */
export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toast, setToast] = useState<(ToastOptions & { key: number }) | null>(null);

  const showToast = useCallback(
    (next: ToastOptions) => setToast((prev) => ({ ...next, key: (prev?.key ?? 0) + 1 })),
    [],
  );
  const hideToast = useCallback(() => setToast(null), []);
  const value = useMemo(() => ({ showToast, hideToast }), [showToast, hideToast]);

  return (
    <ToastContextProvider value={value}>
      {children}
      {toast && <ToastView key={toast.key} toast={toast} onHide={hideToast} />}
    </ToastContextProvider>
  );
};

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: GUTTER,
    right: GUTTER,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 48,
    paddingLeft: 16,
    paddingRight: 4,
    borderRadius: RADIUS.field,
  },
  text: { flex: 1, minWidth: 0, paddingVertical: 12 },
});
