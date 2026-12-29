import { useState } from 'react';
import type { Account, Id } from '../../types';
import { OperatorBadge } from '../../ui/OperatorBadge';
import { SelectField } from '../../ui/SelectField';
import { AccountSheet } from './AccountSheet';

type Props = {
  accounts: Account[];
  account: Account | undefined;
  onChange: (id: Id) => void;
  onCreate: () => void;
  onOpen?: () => void;
  help?: string | null;
  warning?: string | null;
};

/** Champ « Compte » et son panneau de choix. */
export const AccountPicker = ({ accounts, account, onChange, onCreate, onOpen, ...messages }: Props) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <SelectField
        label="Compte"
        value={account?.name ?? null}
        placeholder="Choisir un compte"
        leading={account && <OperatorBadge name={account.name} tint={account.tint} />}
        onPress={() => {
          onOpen?.();
          setOpen(true);
        }}
        {...messages}
      />
      <AccountSheet
        visible={open}
        accounts={accounts}
        selectedId={account?.id}
        onChange={onChange}
        onCreate={onCreate}
        onClose={() => setOpen(false)}
      />
    </>
  );
};
