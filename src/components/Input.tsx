import { type Ref, useState } from 'react';
import {
  type StyleProp,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BORDER_RADIUS, NO_WEB_OUTLINE, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import type { IconName } from '../types';
import { createThemedStyles } from '../utils/themedStyles';
import { IconButton } from './IconButton';

type Props = Omit<TextInputProps, 'style'> & {
  ref?: Ref<TextInput>;
  label: string;
  showLabel?: boolean;
  icon?: IconName;
  suffix?: string;
  hint?: string;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
};

/**
 * Champ de saisie. `label` est toujours lu par les lecteurs d'écran ;
 * `showLabel={false}` le masque visuellement. Les autres props vont au TextInput.
 */
export const Input = ({
  label,
  showLabel = true,
  icon,
  suffix,
  hint,
  error,
  secureTextEntry = false,
  containerStyle,
  maxLength = 255,
  ...inputProps
}: Props) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [isFocused, setIsFocused] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      {showLabel && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.field, isFocused && styles.focused, !!error && styles.invalid]}>
        {icon && <Ionicons name={icon} size={20} color={colors.textSecondary} />}
        <TextInput
          autoCapitalize="none"
          placeholderTextColor={colors.placeholder}
          maxLength={maxLength}
          {...inputProps}
          style={styles.input}
          secureTextEntry={secureTextEntry && !isVisible}
          accessibilityLabel={label}
          accessibilityHint={error || hint}
          onFocus={(e) => {
            setIsFocused(true);
            inputProps.onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            inputProps.onBlur?.(e);
          }}
        />
        {suffix && <Text style={styles.suffix}>{suffix}</Text>}
        {secureTextEntry && (
          <IconButton
            plain
            icon={isVisible ? 'eye-off-outline' : 'eye-outline'}
            size={20}
            label={isVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            onPress={() => setIsVisible((v) => !v)}
          />
        )}
      </View>
      {hint && !error && <Text style={styles.hint}>{hint}</Text>}
      {!!error && (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </View>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    container: { gap: 6 },
    label: {
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.5,
      textTransform: 'uppercase',
      color: colors.textSecondary,
      marginLeft: 4,
    },
    field: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      minHeight: 54,
      paddingHorizontal: SPACING.md,
      backgroundColor: colors.inputBg,
      borderRadius: BORDER_RADIUS.md,
      borderWidth: 1.5,
      borderColor: colors.borderLight,
    },
    focused: { borderColor: colors.primary },
    invalid: { borderColor: colors.danger },
    input: {
      flex: 1,
      fontSize: 15,
      color: colors.textPrimary,
      paddingVertical: 12,
      ...NO_WEB_OUTLINE,
    },
    suffix: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
    hint: { fontSize: 12, color: colors.textSecondary, marginLeft: 4 },
    error: { fontSize: 12, color: colors.danger, marginLeft: 4 },
  }),
);
