import { useState } from 'react';
import { Button } from '../../ui/Button';
import { Sheet } from '../../ui/Sheet';
import { EmailField } from './EmailField';

type Props = {
  visible: boolean;
  email: string;
  saving: boolean;
  error: string;
  onType: () => void;
  onSave: (email: string) => void;
  onSignOut: () => void;
  onClose: () => void;
};

/** Le compte existe déjà : on corrige son adresse, ou on en change. */
export const AddressSheet = ({
  visible,
  email,
  saving,
  error,
  onType,
  onSave,
  onSignOut,
  onClose,
}: Props) => {
  const [value, setValue] = useState(email);
  const save = () => onSave(value);
  return (
    <Sheet
      visible={visible}
      title="Modifier l’adresse"
      onClose={onClose}
      footer={
        <>
          <Button label="Envoyer un nouveau code" onPress={save} loading={saving} />
          <Button label="Se déconnecter" onPress={onSignOut} variant="text" disabled={saving} />
        </>
      }
    >
      <EmailField
        value={value}
        onChange={(next) => {
          setValue(next);
          onType();
        }}
        error={error}
        returnKeyType="send"
        onSubmitEditing={save}
      />
    </Sheet>
  );
};
