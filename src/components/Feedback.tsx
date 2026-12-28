// Retours affichés à l'utilisateur : erreurs, états vides, confirmations.
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BORDER_RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import type { IconName } from '../types';
import { createThemedStyles } from '../utils/themedStyles';
import { Button } from './Button';

/** Message d'erreur d'un formulaire. N'affiche rien si `children` est vide. */
export const FormError = ({ children }: { children?: string }) => {
  const { colors } = useTheme();
  if (!children) return null;
  return (
    <Text style={getStyles(colors).formError} accessibilityRole="alert" accessibilityLiveRegion="assertive">
      {children}
    </Text>
  );
};

type ErrorBannerProps = { message: string; onRetry?: () => void; loading?: boolean };

/** Échec de chargement, à distinguer d'une liste réellement vide. */
export const ErrorBanner = ({ message, onRetry, loading = false }: ErrorBannerProps) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  if (!message) return null;
  return (
    <View style={styles.banner} accessibilityRole="alert">
      <Ionicons name="cloud-offline-outline" size={20} color={colors.danger} />
      <Text style={styles.bannerText}>{message}</Text>
      {onRetry && (
        <Button title="Réessayer" size="sm" variant="secondary" onPress={onRetry} loading={loading} />
      )}
    </View>
  );
};

type EmptyStateProps = { icon: IconName; title: string; hint?: string; children?: ReactNode };

export const EmptyState = ({ icon, title, hint, children }: EmptyStateProps) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <View style={styles.empty}>
      <Ionicons name={icon} size={44} color={colors.textSecondary} />
      <Text style={styles.emptyTitle}>{title}</Text>
      {!!hint && <Text style={styles.emptyHint}>{hint}</Text>}
      {children}
    </View>
  );
};

type ConfirmBoxProps = {
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  error?: string;
};

/** Demande de confirmation en place, sans boîte de dialogue système (absente sur le web). */
export const ConfirmBox = ({
  message,
  confirmLabel,
  onConfirm,
  onCancel,
  loading = false,
  error,
}: ConfirmBoxProps) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <View style={styles.confirm} accessibilityRole="alert">
      <Text style={styles.confirmText}>{message}</Text>
      <FormError>{error}</FormError>
      <View style={styles.confirmRow}>
        <Button
          title="Annuler"
          size="sm"
          variant="secondary"
          onPress={onCancel}
          disabled={loading}
          style={styles.confirmBtn}
        />
        <Button
          title={confirmLabel}
          size="sm"
          variant="danger"
          onPress={onConfirm}
          loading={loading}
          style={styles.confirmBtn}
        />
      </View>
    </View>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    formError: { fontSize: 13, lineHeight: 18, color: colors.danger, textAlign: 'center' },

    banner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      padding: 12,
      borderRadius: BORDER_RADIUS.md,
      borderWidth: 1,
      borderColor: `${colors.danger}40`,
      backgroundColor: `${colors.danger}12`,
    },
    bannerText: { flex: 1, fontSize: 13, lineHeight: 18, color: colors.textPrimary },

    empty: { alignItems: 'center', paddingVertical: SPACING.xl, paddingHorizontal: SPACING.lg, gap: 10 },
    emptyTitle: { fontSize: 15, fontWeight: '600', color: colors.textPrimary, textAlign: 'center' },
    emptyHint: { fontSize: 13, lineHeight: 19, color: colors.textSecondary, textAlign: 'center' },

    confirm: { gap: 12, padding: SPACING.md },
    confirmText: { fontSize: 14, lineHeight: 20, color: colors.textPrimary, textAlign: 'center' },
    confirmRow: { flexDirection: 'row', gap: 10 },
    confirmBtn: { flex: 1 },
  }),
);
