import { StyleSheet, View } from 'react-native';
import { RADIUS, type Tint } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { CategoryIcon } from './CategoryIcon';
import type { Glyph } from './Icon';
import { Press } from './Press';
import { Txt } from './Txt';

type Props = {
  label: string;
  icon: Glyph;
  tint?: Tint | null;
  selected?: boolean;
  onPress: () => void;
};

/** Choix d'une catégorie, dans une grille de quatre par ligne. */
export const CategoryTile = ({ label, icon, tint, selected = false, onPress }: Props) => {
  const { colors } = useTheme();
  return (
    <Press
      onPress={onPress}
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      aria-pressed={selected}
      style={styles.tile}
    >
      <View style={[styles.ring, { borderColor: selected ? colors.primary : 'transparent' }]}>
        <CategoryIcon icon={icon} tint={tint} />
      </View>
      <Txt
        type="caption"
        color={selected ? 'text' : 'textSecondary'}
        align="center"
        android_hyphenationFrequency="full"
      >
        {label}
      </Txt>
    </Press>
  );
};

/** Grille de tuiles : quatre colonnes égales. */
export const TileGrid = ({ children }: { children: React.ReactNode }) => (
  <View style={styles.grid}>{children}</View>
);

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 8 },
  tile: { width: '25%', minHeight: 84, alignItems: 'center', gap: 4, paddingHorizontal: 4 },
  ring: { padding: 2, borderWidth: 2, borderRadius: RADIUS.field + 4 },
});
