import { StyleSheet, View } from 'react-native';
import { type ColorName, GUTTER } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { type Glyph, Icon } from './Icon';
import { TextButton } from './TextButton';
import { Txt } from './Txt';

type Variant = 'info' | 'warning' | 'error' | 'offline';

const LOOK: Record<Variant, { icon: Glyph; color: ColorName }> = {
  info: { icon: 'information-circle', color: 'transfer' },
  warning: { icon: 'warning', color: 'warning' },
  error: { icon: 'alert-circle', color: 'danger' },
  offline: { icon: 'cloud-offline', color: 'textSecondary' },
};

type Props = {
  text?: string | null;
  variant?: Variant;
  action?: string;
  onAction?: () => void;
  busy?: boolean;
};

/** Message de toute la largeur, sous l'en-tête : il reste tant que la situation dure. */
export const Banner = ({ text, variant = 'info', action, onAction, busy = false }: Props) => {
  const { colors } = useTheme();
  if (!text) return null;
  const { icon, color } = LOOK[variant];
  const button = !!action && !!onAction;
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.banner, { backgroundColor: colors.surfaceHigh, paddingRight: button ? 4 : GUTTER }]}
    >
      <Icon name={icon} size={20} color={color} />
      <Txt type="small" style={styles.text}>
        {text}
      </Txt>
      {button && <TextButton label={action} onPress={onAction} disabled={busy} />}
    </View>
  );
};

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingLeft: GUTTER },
  text: { flex: 1, minWidth: 0, paddingVertical: 12 },
});
