import { StyleSheet, View } from 'react-native';
import { usePasswordChange } from '../../hooks/usePasswordChange';
import { Button } from '../../ui/Button';
import { Field } from '../../ui/Field';
import { FieldMessage } from '../../ui/FieldMessage';
import { Sheet } from '../../ui/Sheet';
import { MIN_PASSWORD } from '../../utils/validation';

type Props = { visible: boolean; title: string; onClose: () => void };

export const PasswordChangeSheet = ({ visible, title, onClose }: Props) => (
  <Sheet visible={visible} title={title} onClose={onClose}>
    <Fields onDone={onClose} />
  </Sheet>
);

/** Monté avec le panneau : la saisie ne reste pas en mémoire une fois fermé. */
const Fields = ({ onDone }: { onDone: () => void }) => {
  const form = usePasswordChange(onDone);
  const input = { secret: true, autoCapitalize: 'none', autoCorrect: false } as const;
  return (
    <View style={styles.fields}>
      {!form.defining && (
        <Field
          {...input}
          label="Mot de passe actuel"
          value={form.current}
          onChangeText={form.setCurrent}
          error={form.errors.current}
          help={
            form.optional
              ? 'Laissez vide si vous n’en avez jamais choisi, avec votre compte Google.'
              : undefined
          }
          autoComplete="current-password"
          textContentType="password"
          autoFocus
          returnKeyType="next"
        />
      )}
      <Field
        {...input}
        label="Nouveau mot de passe"
        value={form.password}
        onChangeText={form.setPassword}
        error={form.errors.password}
        help={`${MIN_PASSWORD} caractères au moins. Vos autres appareils seront déconnectés.`}
        autoComplete="new-password"
        textContentType="newPassword"
        autoFocus={form.defining}
        returnKeyType="go"
        onSubmitEditing={form.save}
      />
      <FieldMessage error={form.error} />
      <View style={styles.button}>
        <Button label="Enregistrer le mot de passe" onPress={form.save} loading={form.saving} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({ fields: { gap: 16 }, button: { paddingTop: 8 } });
