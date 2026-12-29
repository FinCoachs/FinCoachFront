import { StyleSheet, View } from 'react-native';
import { type ColorName, RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { type Glyph, Icon } from './Icon';
import { Press } from './Press';
import { Txt } from './Txt';

type Props = {
  icon: Glyph;
  /** Nom lu par le lecteur d'écran. */
  label: string;
  onPress: () => void;
  color?: ColorName;
  badge?: number;
  disabled?: boolean;
};

export const IconButton = ({ icon, label, onPress, color = 'text', badge = 0, disabled = false }: Props) => {
  const { colors } = useTheme();
  return (
    <Press
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={styles.button}
    >
      <Icon name={icon} color={disabled ? 'fieldBorder' : color} />
      {badge > 0 && (
        <View style={[styles.badge, { backgroundColor: colors.warning }]}>
          <Txt type="caption" color="background" align="center" maxFontSizeMultiplier={1}>
            {badge > 9 ? '9+' : badge}
          </Txt>
        </View>
      )}
    </Press>
  );
};

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.field,
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: RADIUS.full,
  },
});
