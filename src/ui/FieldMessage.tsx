import { StyleSheet, View } from 'react-native';
import { Icon } from './Icon';
import { Txt } from './Txt';

type Props = { error?: string | null; help?: string | null };

/** Ligne sous un champ : l'erreur, reliée au champ et lue dès qu'elle apparaît, sinon l'aide. */
export const FieldMessage = ({ error, help }: Props) => {
  if (!error && !help) return null;
  return (
    <View style={styles.row} accessibilityLiveRegion={error ? 'polite' : 'none'}>
      {!!error && <Icon name="alert-circle" size={20} color="danger" />}
      <Txt type="small" color={error ? 'danger' : 'textSecondary'} style={styles.text}>
        {error || help}
      </Txt>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  text: { flex: 1 },
});
