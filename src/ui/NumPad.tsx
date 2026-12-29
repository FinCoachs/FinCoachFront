import { StyleSheet, View } from 'react-native';
import { RADIUS } from '../constants/theme';
import { BACKSPACE } from '../utils/amount';
import { type Glyph, Icon } from './Icon';
import { Press } from './Press';
import { Txt } from './Txt';

export type NumPadExtra = { icon: Glyph; label: string; onPress: () => void };

type Props = {
  onKey: (key: string) => void;
  /** Touche en bas à gauche : « 000 » pour un montant, l'empreinte pour un code, ou rien. */
  extra?: NumPadExtra | 'zeros' | 'none';
  disabled?: boolean;
};

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

/** Pas de virgule : le franc CFA n'a pas de centimes. */
export const NumPad = ({ onKey, extra = 'zeros', disabled = false }: Props) => {
  const color = disabled ? 'fieldBorder' : 'text';

  const digit = (key: string, label = key) => (
    <Press
      key={key}
      onPress={() => onKey(key)}
      disabled={disabled}
      accessibilityLabel={label}
      style={styles.key}
    >
      <Txt type="title" color={color} style={styles.digit} maxFontSizeMultiplier={1.3}>
        {key}
      </Txt>
    </Press>
  );

  const corner = () => {
    if (extra === 'none') return <View style={styles.key} />;
    if (extra === 'zeros') return digit('000', 'Trois zéros');
    return (
      <Press onPress={extra.onPress} disabled={disabled} accessibilityLabel={extra.label} style={styles.key}>
        <Icon name={extra.icon} color={color} />
      </Press>
    );
  };

  return (
    <View style={styles.pad} accessibilityLabel="Pavé numérique">
      {DIGITS.map((key) => digit(key))}
      {corner()}
      {digit('0')}
      <Press
        onPress={() => onKey(BACKSPACE)}
        disabled={disabled}
        accessibilityLabel="Effacer"
        style={styles.key}
      >
        <Icon name="backspace" color={color} />
      </Press>
    </View>
  );
};

const styles = StyleSheet.create({
  pad: { flexDirection: 'row', flexWrap: 'wrap' },
  key: {
    width: '33.33%',
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.field,
  },
  digit: { fontFamily: 'Inter_600SemiBold' },
});
