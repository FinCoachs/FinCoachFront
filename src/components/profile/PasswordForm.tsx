import { useState } from 'react';
import { Text } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { type FormErrors, useForm } from '../../hooks/useForm';
import { getErrorMessage } from '../../services/api';
import { logError } from '../../services/logger';
import { authApi } from '../../services/resources';
import { validateNewPassword } from '../../utils/validation';
import { Button } from '../Button';
import { FormError } from '../Feedback';
import { Input } from '../Input';

export const PasswordForm = () => {
  const { colors } = useTheme();
  const { values, bind, check, reset } = useForm({ current: '', password: '', confirmation: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    const errors: FormErrors<typeof values> = validateNewPassword(values.password, values.confirmation);
    if (!values.current) errors.current = 'Saisissez votre mot de passe actuel';
    if (!check(errors)) return;

    setSaving(true);
    setError('');
    setSaved(false);
    try {
      await authApi.updatePassword({
        current_password: values.current,
        password: values.password,
        password_confirmation: values.confirmation,
      });
      reset();
      setSaved(true);
    } catch (e) {
      logError('password', e);
      setError(getErrorMessage(e, 'Impossible de modifier le mot de passe.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Input
        label="Mot de passe actuel"
        secureTextEntry
        autoComplete="current-password"
        {...bind('current')}
      />
      <Input
        label="Nouveau mot de passe"
        placeholder="8 caractères minimum"
        secureTextEntry
        autoComplete="new-password"
        {...bind('password')}
      />
      <Input
        label="Confirmer le nouveau"
        secureTextEntry
        autoComplete="new-password"
        {...bind('confirmation')}
      />
      <FormError>{error}</FormError>
      {saved && (
        <Text
          style={{ color: colors.success, fontSize: 13, textAlign: 'center' }}
          accessibilityLiveRegion="polite"
        >
          Mot de passe modifié.
        </Text>
      )}
      <Button title="Modifier le mot de passe" size="sm" onPress={handleSave} loading={saving} />
    </>
  );
};
