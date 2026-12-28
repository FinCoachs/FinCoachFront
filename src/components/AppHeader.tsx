import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { createThemedStyles } from '../utils/themedStyles';
import { IconButton } from './IconButton';

type Props = {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backIcon?: 'chevron-back' | 'close';
  children?: ReactNode;
};

/** En-tête commun : [retour] titre + sous-titre [actions]. */
export const AppHeader = ({ title, subtitle, onBack, backIcon = 'chevron-back', children }: Props) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <View style={styles.header}>
      {onBack && (
        <IconButton
          icon={backIcon}
          size={20}
          color={colors.textPrimary}
          label={backIcon === 'close' ? 'Fermer' : 'Retour'}
          onPress={onBack}
        />
      )}
      <View style={styles.titles}>
        <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
          {title}
        </Text>
        {!!subtitle && (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>
      {children}
    </View>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      minHeight: 60,
      paddingHorizontal: SPACING.marginX,
      paddingVertical: 8,
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.divider,
    },
    titles: { flex: 1, gap: 2 },
    title: { fontSize: 20, fontWeight: '700', letterSpacing: -0.3, color: colors.textPrimary },
    subtitle: { fontSize: 12, color: colors.textSecondary },
  }),
);
