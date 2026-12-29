import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ICON_NAMES, type IconChoice } from '../constants/categories';
import { GUTTER, RADIUS, TINTS, type Tint } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { type Glyph, Icon } from './Icon';
import { Press } from './Press';
import { Txt } from './Txt';

type Props = {
  value: Glyph;
  onChange: (icon: Glyph) => void;
  /** Couleur de l'icône choisie. */
  tint: Tint;
};

const CHOICES = Object.keys(ICON_NAMES) as IconChoice[];
const nameOf = (icon: Glyph) => (icon in ICON_NAMES ? ICON_NAMES[icon as IconChoice] : 'Autre');

/** Choix d'une icône. Celle de départ ouvre la rangée : elle est toujours visible. */
export const IconPicker = ({ value, onChange, tint }: Props) => {
  const { colors, isDark } = useTheme();
  const [first] = useState(value);
  const icons: Glyph[] = [first, ...CHOICES.filter((icon) => icon !== first)];
  return (
    <View>
      <Txt type="smallMedium" color="textSecondary">
        Icône
      </Txt>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="radiogroup"
        accessibilityLabel="Icône"
        style={styles.scroll}
        contentContainerStyle={styles.row}
      >
        {icons.map((icon) => {
          const selected = icon === value;
          return (
            <Press
              key={icon}
              onPress={() => onChange(icon)}
              accessibilityRole="radio"
              accessibilityLabel={nameOf(icon)}
              accessibilityState={{ checked: selected }}
              style={styles.zone}
            >
              <View
                style={[
                  styles.box,
                  {
                    backgroundColor: colors.surfaceHigh,
                    borderColor: selected ? colors.primary : colors.surfaceHigh,
                  },
                ]}
              >
                <Icon
                  name={icon}
                  size={20}
                  color="textSecondary"
                  tint={selected ? TINTS[tint][isDark ? 'dark' : 'light'] : undefined}
                />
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
  row: { paddingHorizontal: 12 },
  zone: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  box: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderRadius: RADIUS.field,
  },
});
