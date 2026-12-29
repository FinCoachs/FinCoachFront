import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLOR_OPTIONS, MAX_CATEGORY_NAME } from '../constants/categories';
import { SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { getErrorMessage } from '../services/api';
import type { Category, CategoryFields } from '../types';
import { parseAmountInput } from '../utils/amount';
import { hasLimit } from '../utils/budget';
import { categoryLook, tintOfHex } from '../utils/categoryStyle';
import { Button } from './Button';
import { ColorPicker } from './ColorPicker';
import { FormError } from './Feedback';
import { Input } from './Input';

type Props = {
  initialValues?: Category;
  onSubmit: (fields: CategoryFields) => Promise<unknown>;
  withLimit?: boolean;
};

/**
 * Création ou modification d'une catégorie. `onSubmit` est asynchrone : s'il
 * échoue, la saisie est conservée et l'erreur affichée.
 */
export const CategoryForm = ({ initialValues, onSubmit, withLimit = true }: Props) => {
  const { colors } = useTheme();
  const isEdit = !!initialValues;

  const [libelle, setLibelle] = useState(initialValues?.libelle ?? '');
  const [plafond, setPlafond] = useState(
    initialValues && hasLimit(initialValues) ? String(initialValues.plafond) : '',
  );
  const [color, setColor] = useState(initialValues?.color.toLowerCase() ?? COLOR_OPTIONS[0]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const name = libelle.trim();

  const submit = async () => {
    if (!name || saving) return;
    setSaving(true);
    setError('');
    try {
      const look = categoryLook(name, initialValues);
      await onSubmit({
        ...look,
        libelle: name,
        plafond: parseAmountInput(plafond) || null,
        tint: tintOfHex(color) ?? look.tint,
      });
    } catch (e) {
      setError(getErrorMessage(e, "Impossible d'enregistrer la catégorie."));
      setSaving(false);
    }
  };

  return (
    <View style={styles.form}>
      <Input
        label="Nom"
        placeholder="Ex : Électricité"
        value={libelle}
        onChangeText={setLibelle}
        maxLength={MAX_CATEGORY_NAME}
        autoCapitalize="sentences"
        autoFocus={!isEdit}
        returnKeyType="done"
      />
      {withLimit && (
        <Input
          label="Plafond mensuel"
          placeholder="Vide = sans limite"
          value={plafond}
          onChangeText={(v) => setPlafond(v.replace(/\D/g, ''))}
          keyboardType="number-pad"
          maxLength={10}
          suffix="FCFA"
          hint="Une alerte vous prévient à l'approche du plafond."
        />
      )}
      <View style={styles.colors}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>Couleur</Text>
        <ColorPicker value={color} onChange={setColor} />
      </View>
      <FormError>{error}</FormError>
      <Button
        title={isEdit ? 'Enregistrer' : 'Créer la catégorie'}
        icon="checkmark-circle"
        onPress={submit}
        disabled={!name}
        loading={saving}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  form: { gap: SPACING.stackMd },
  colors: { gap: 8 },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase', marginLeft: 4 },
});
