import { StyleSheet, View } from 'react-native';
import { type ColorName, RADIUS, TINTS, type Tint } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { type Glyph, Icon } from './Icon';

type Props = {
  icon: Glyph;
  /** Teinte d'une catégorie. */
  tint?: Tint | null;
  /** Couleur du thème, pour ce qui n'est pas une catégorie : transfert, conseil. */
  color?: ColorName;
};

/** Icône dans un carré adouci de 40. */
export const CategoryIcon = ({ icon, tint, color = 'textSecondary' }: Props) => {
  const { colors, isDark } = useTheme();
  return (
    <View style={[styles.box, { backgroundColor: colors.surfaceHigh }]}>
      <Icon
        name={icon}
        size={20}
        color={color}
        tint={tint ? TINTS[tint][isDark ? 'dark' : 'light'] : undefined}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  box: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.field },
});
