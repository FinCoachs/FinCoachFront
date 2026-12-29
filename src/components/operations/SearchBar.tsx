import { StyleSheet, View } from 'react-native';
import { Field } from '../../ui/Field';
import { IconButton } from '../../ui/IconButton';

type Props = { value: string; onChange: (text: string) => void; onClose: () => void };

/** Recherche dans toutes les opérations, quel que soit le mois affiché. */
export const SearchBar = ({ value, onChange, onClose }: Props) => (
  <View style={styles.bar}>
    <View style={styles.field}>
      <Field
        label="Rechercher une opération"
        placeholder="Marché, loyer…"
        value={value}
        onChangeText={onChange}
        returnKeyType="search"
        autoCorrect={false}
        autoFocus
      />
    </View>
    <View style={styles.close}>
      <IconButton icon="close" label="Fermer la recherche" onPress={onClose} />
    </View>
  </View>
);

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, marginRight: -12 },
  field: { flex: 1, minWidth: 0 },
  // Centrée sur la zone de saisie, haute de 56
  close: { paddingBottom: 4 },
});
