import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '../../ui/Button';
import { Field } from '../../ui/Field';
import { Sheet } from '../../ui/Sheet';
import { Txt } from '../../ui/Txt';

type Props = {
  visible: boolean;
  title?: string;
  /** Ce qui se passera une fois le mot de passe accepté. */
  text: string;
  action: string;
  saving: boolean;
  error: string;
  /** La saisie corrige l'erreur affichée. */
  onType: () => void;
  onSubmit: (password: string) => void;
  onClose: () => void;
};

/** « Confirmez votre mot de passe », avant un changement sensible. */
export const PasswordSheet = ({
  visible,
  title = 'Confirmez votre mot de passe',
  text,
  action,
  saving,
  error,
  onType,
  onSubmit,
  onClose,
}: Props) => {
  const [password, setPassword] = useState('');
  const [wasVisible, setWasVisible] = useState(visible);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    setPassword(''); // il ne reste pas en mémoire une fois le panneau fermé
  }
  const submit = () => {
    if (password && !saving) onSubmit(password);
  };

  return (
    <Sheet
      visible={visible}
      title={title}
      onClose={onClose}
      footer={<Button label={action} onPress={submit} loading={saving} disabled={!password} />}
    >
      <View style={styles.body}>
        <Txt color="textSecondary">{text}</Txt>
        <Field
          label="Mot de passe"
          value={password}
          onChangeText={(next) => {
            setPassword(next);
            onType();
          }}
          error={error}
          secret
          autoFocus
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          submitBehavior="submit"
          onSubmitEditing={submit}
        />
      </View>
    </Sheet>
  );
};

const styles = StyleSheet.create({ body: { gap: 16 } });
