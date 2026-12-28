import { useState } from 'react';
import { useAuth, useUser } from '../../context/AuthContext';
import { type FormErrors, useForm } from '../../hooks/useForm';
import { getErrorMessage } from '../../services/api';
import { logError } from '../../services/logger';
import { authApi } from '../../services/resources';
import { isEmail } from '../../utils/validation';
import { Button } from '../Button';
import { FormError } from '../Feedback';
import { Input } from '../Input';

export const EditProfileForm = ({ onDone }: { onDone: () => void }) => {
  const user = useUser();
  const { updateUser } = useAuth();
  const { values, bind, check } = useForm({ name: user.fullName, email: user.email });
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState('');

  const handleSave = async () => {
    const errors: FormErrors<typeof values> = {};
    if (!values.name.trim())   errors.name  = 'Le nom est requis';
    if (!isEmail(values.email)) errors.email = "L'adresse e-mail n'est pas valide";
    if (!check(errors)) return;

    setSaving(true);
    setError('');
    try {
      updateUser(await authApi.updateInfo({ name: values.name.trim(), email: values.email.trim() }));
      onDone();
    } catch (e) {
      logError('profile', e);
      setError(getErrorMessage(e, 'Impossible de mettre à jour le profil.'));
      setSaving(false);
    }
  };

  return (
    <>
      <Input label="Nom complet" autoCapitalize="words" autoComplete="name" {...bind('name')} />
      <Input label="E-mail" keyboardType="email-address" autoComplete="email" {...bind('email')} />
      <FormError>{error}</FormError>
      <Button title="Enregistrer" size="sm" onPress={handleSave} loading={saving} />
    </>
  );
};
