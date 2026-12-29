import { ActivityIndicator, Image, type ImageSourcePropType, StyleSheet } from 'react-native';
import { type ColorName, type Colors, RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { type Glyph, Icon } from './Icon';
import { Press } from './Press';
import { Txt } from './Txt';

type Variant = 'primary' | 'outline' | 'text' | 'danger';

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  /** 48 de haut au lieu de 52. */
  small?: boolean;
  icon?: Glyph;
  /** Logo d'un service, à la place de l'icône. */
  image?: ImageSourcePropType;
  loading?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
};

const INK: Record<Variant, ColorName> = {
  primary: 'onPrimary',
  outline: 'text',
  text: 'primary',
  danger: 'danger',
};

const box = (variant: Variant, off: boolean, c: Colors) => {
  if (variant === 'primary') return { backgroundColor: off ? c.surfaceHigh : c.primary };
  if (variant === 'text') return null;
  const line = variant === 'danger' ? c.danger : c.fieldBorder;
  return { borderWidth: 1, borderColor: off ? c.surfaceHigh : line };
};

/** Un seul bouton « primary » par écran. */
export const Button = ({
  label,
  onPress,
  variant = 'primary',
  small = false,
  icon,
  image,
  loading = false,
  disabled = false,
  accessibilityHint,
}: Props) => {
  const { colors } = useTheme();
  const ink = disabled ? 'textSecondary' : INK[variant];
  return (
    <Press
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={[styles.button, { minHeight: small ? 48 : 52 }, box(variant, disabled, colors)]}
    >
      {loading && <ActivityIndicator size="small" color={colors[ink]} />}
      {icon && !loading && <Icon name={icon} size={20} color={ink} />}
      {image && !loading && <Image source={image} style={styles.image} accessible={false} />}
      <Txt type="bodyStrong" color={ink} align="center" style={styles.label}>
        {label}
      </Txt>
    </Press>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: RADIUS.field,
  },
  image: { width: 20, height: 20, resizeMode: 'contain' },
  label: { flexShrink: 1 },
});
