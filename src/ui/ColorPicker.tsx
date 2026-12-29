import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { GUTTER, ON_TINT, RADIUS, TINTS, TINT_NAMES, type Tint } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { Icon } from './Icon';
import { Press } from './Press';
import { Txt } from './Txt';

type Props = {
  value: Tint;
  onChange: (tint: Tint) => void;
  /** Teintes vives des opérateurs, identiques dans les deux thèmes. */
  vivid?: boolean;
};

/** Choix d'une teinte. Celle de départ ouvre la rangée : elle est toujours visible. */
export const ColorPicker = ({ value, onChange, vivid = false }: Props) => {
  const { colors, isDark } = useTheme();
  const [first] = useState(value);
  const names = [first, ...TINT_NAMES.filter((name) => name !== first)];
  return (
    <View>
      <Txt type="smallMedium" color="textSecondary">
        Couleur
      </Txt>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="radiogroup"
        accessibilityLabel="Couleur"
        style={styles.scroll}
        contentContainerStyle={styles.row}
      >
        {names.map((name) => {
          const selected = name === value;
          const { label, dark, light } = TINTS[name];
          return (
            <Press
              key={name}
              onPress={() => onChange(name)}
              accessibilityRole="radio"
              accessibilityLabel={label}
              accessibilityState={{ checked: selected }}
              style={styles.zone}
            >
              <View style={[styles.ring, { borderColor: selected ? colors.text : 'transparent' }]}>
                <View style={[styles.swatch, { backgroundColor: vivid || isDark ? dark : light }]}>
                  {selected && <Icon name="checkmark" size={20} tint={vivid ? ON_TINT : colors.background} />}
                </View>
              </View>
            </Press>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  scroll: { marginHorizontal: -GUTTER },
  row: { paddingHorizontal: 8 },
  zone: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  ring: { padding: 2, borderWidth: 2, borderRadius: RADIUS.badge + 4 },
  swatch: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.badge,
  },
});
