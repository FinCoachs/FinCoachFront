import { StyleSheet, View } from 'react-native';
import { RADIUS, type Tint } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { Card } from './Card';
import { Icon } from './Icon';
import { OperatorBadge } from './OperatorBadge';
import { Press } from './Press';
import { Txt } from './Txt';

type Props = {
  name: string;
  tint: Tint;
  selected: boolean;
  /** Compte déjà créé : il ne se décoche plus. */
  created?: boolean;
  /** Sa création vient d'échouer. */
  failed?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

/** Case à cocher d'une grille d'opérateurs. */
export const OperatorTile = ({
  name,
  tint,
  selected,
  created = false,
  failed = false,
  disabled = false,
  onPress,
}: Props) => {
  const { colors } = useTheme();
  const edge = failed ? colors.danger : colors.primary;
  const suffix = created ? ', compte créé' : failed ? ', échec de la création' : '';
  return (
    <Press
      onPress={onPress}
      disabled={created || disabled}
      accessibilityRole="checkbox"
      accessibilityLabel={name + suffix}
      accessibilityState={{ checked: selected || created, disabled: created || disabled }}
      style={styles.tile}
    >
      <Card
        style={[
          styles.card,
          { gap: created ? 4 : 8 },
          (failed || (selected && !created)) && { boxShadow: `inset 0 0 0 2px ${edge}` },
        ]}
      >
        <OperatorBadge name={name} tint={tint} size={40} />
        <Txt type={selected ? 'smallStrong' : 'smallMedium'} align="center">
          {name}
        </Txt>
        {created && (
          <Txt type="caption" color="textSecondary">
            Créé
          </Txt>
        )}
        {(selected || created) && (
          <View style={styles.sign} aria-hidden>
            <Icon
              name={failed ? 'alert-circle' : 'checkmark'}
              size={20}
              color={failed ? 'danger' : 'primary'}
            />
          </View>
        )}
      </Card>
    </Press>
  );
};

const styles = StyleSheet.create({
  // Trois par ligne, avec 8 entre deux
  tile: { width: '31.5%', flexGrow: 1, borderRadius: RADIUS.card },
  card: {
    flex: 1,
    minHeight: 104,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  sign: { position: 'absolute', top: 8, right: 8 },
});
