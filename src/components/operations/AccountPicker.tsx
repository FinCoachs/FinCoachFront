import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Account, Id } from '../../types';
import { AccountRow } from '../../ui/AccountRow';
import { Button } from '../../ui/Button';
import { Rows } from '../../ui/Card';
import { OperatorBadge } from '../../ui/OperatorBadge';
import { SelectField } from '../../ui/SelectField';
import { Sheet } from '../../ui/Sheet';

type Props = {
  label?: string;
  accounts: Account[];
  account: Account | undefined;
  onChange: (id: Id) => void;
  onCreate: () => void;
  onOpen?: () => void;
  /** Compte déjà pris de l'autre côté d'un transfert. */
  excludedId?: Id | null;
  help?: string | null;
  warning?: string | null;
  error?: string | null;
};

export const AccountPicker = ({
  label = 'Compte',
  accounts,
  account,
  onChange,
  onCreate,
  onOpen,
  excludedId,
  ...messages
}: Props) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <SelectField
        label={label}
        value={account?.name ?? null}
        placeholder="Choisir un compte"
        leading={account && <OperatorBadge name={account.name} tint={account.tint} />}
        onPress={() => {
          onOpen?.();
          setOpen(true);
        }}
        {...messages}
      />
      <Sheet visible={open} title="Choisir un compte" onClose={() => setOpen(false)}>
        <Rows>
          {accounts.map((a) => (
            <AccountRow
              key={a.id}
              account={a}
              choice
              selected={a.id === account?.id}
              disabled={a.id === excludedId}
              onPress={() => {
                onChange(a.id);
                setOpen(false);
              }}
            />
          ))}
        </Rows>
        <View style={styles.add}>
          <Button
            label="Ajouter un compte"
            variant="outline"
            icon="add"
            onPress={() => {
              setOpen(false);
              onCreate();
            }}
          />
        </View>
      </Sheet>
    </>
  );
};

const styles = StyleSheet.create({ add: { paddingTop: 8 } });
