import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLock } from '../context/LockContext';
import { useTheme } from '../context/ThemeContext';
import { UnlockScreen } from '../screens';
import { Logo } from '../ui/Logo';
import { CoveredProvider } from '../ui/covered';

/** Cache la session sous le code, ou sous le logo dans la liste des applications récentes. */
export const LockGate = ({ children }: { children: ReactNode }) => {
  const { colors } = useTheme();
  const { lock, locked, hidden } = useLock();
  const covered = locked || hidden;
  return (
    <>
      <View
        style={styles.app}
        aria-hidden={covered}
        accessibilityElementsHidden={covered}
        importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'}
      >
        <CoveredProvider value={covered}>{children}</CoveredProvider>
      </View>
      {covered && (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background }]}>
          {locked && lock ? (
            <UnlockScreen lock={lock} />
          ) : (
            <View style={styles.logo}>
              <Logo size={96} symbol />
            </View>
          )}
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  app: { flex: 1 },
  logo: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
