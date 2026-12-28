import { useState } from 'react';
import * as Crypto from 'expo-crypto';
import { useAccounts } from '../../context/AccountContext';
import { type FormErrors, useForm } from '../../hooks/useForm';
import { getErrorMessage } from '../../services/api';
import { logError } from '../../services/logger';
import { parseAmountInput } from '../../utils/amount';
import { makeAutoAccountNumber } from '../../utils/smsImport';
import { BottomSheet } from '../BottomSheet';
import { Button } from '../Button';
import { FormError } from '../Feedback';
import { Input } from '../Input';

// Contraintes de l'API sur les comptes
const MIN_NAME = 3;
const MIN_NUMBER = 8;

const AddAccountForm = ({ onDone }: { onDone: () => void }) => {
  const { addAccount } = useAccounts();
  const { values, bind, setField, check } = useForm({ name: '', numero: '', solde: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    const name = values.name.trim();
    const numero = values.numero.trim();
    const errors: FormErrors<typeof values> = {};
    if (name.length < MIN_NAME) errors.name = `Au moins ${MIN_NAME} caractères`;
    if (numero && numero.length < MIN_NUMBER)
      errors.numero = `Au moins ${MIN_NUMBER} caractères, ou laissez vide`;
    if (!check(errors)) return;

    setSaving(true);
    setError('');
    try {
      await addAccount({
        libelle: name,
        numero: numero || makeAutoAccountNumber('compte', Crypto.randomUUID()),
        solde_initial: parseAmountInput(values.solde),
      });
      onDone();
    } catch (e) {
      logError('accounts', e);
      setError(getErrorMessage(e, 'Impossible de créer le compte.'));
      setSaving(false);
    }
  };

  return (
    <>
      <Input
        label="Nom du compte"
        placeholder="Ex : BOA Bénin, MTN MoMo, Caisse…"
        icon="create-outline"
        autoCapitalize="words"
        maxLength={60}
        autoFocus
        {...bind('name')}
      />
      <Input
        label="Numéro (facultatif)"
        placeholder="8 caractères minimum"
        icon="card-outline"
        autoCapitalize="characters"
        maxLength={34}
        {...bind('numero')}
      />
      <Input
        label="Solde actuel (facultatif)"
        placeholder="0"
        icon="cash-outline"
        suffix="FCFA"
        keyboardType="number-pad"
        maxLength={12}
        {...bind('solde')}
        onChangeText={(v) => setField('solde', v.replace(/\D/g, ''))}
      />
      <FormError>{error}</FormError>
      <Button title="Ajouter ce compte" icon="checkmark-circle" onPress={handleSave} loading={saving} />
    </>
  );
};

export const AddAccountSheet = ({ visible, onClose }: { visible: boolean; onClose: () => void }) => (
  <BottomSheet visible={visible} title="Nouveau compte" onClose={onClose}>
    {visible && <AddAccountForm onDone={onClose} />}
  </BottomSheet>
);
