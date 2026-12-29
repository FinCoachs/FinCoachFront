import { useEffect, useState } from 'react';
import { LeaveSheet } from '../components/LeaveSheet';
import { AccountSheet } from '../components/operations/AccountSheet';
import { TransferAccounts } from '../components/operations/TransferAccounts';
import { useTransactions } from '../context/TransactionsContext';
import { useLeaveGuard } from '../hooks/useLeaveGuard';
import { type TransferAmount, useTransferForm } from '../hooks/useTransferForm';
import { useUndoOperation } from '../hooks/useUndoOperation';
import type { StackProps } from '../navigation/types';
import { AmountInput } from '../ui/AmountInput';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { DateField } from '../ui/DateField';
import { Field } from '../ui/Field';
import { Header } from '../ui/Header';
import { NumberField } from '../ui/NumberField';
import { NumPad } from '../ui/NumPad';
import { Body, Footer, Screen } from '../ui/Screen';
import { ListSkeleton } from '../ui/Skeleton';
import { useToast } from '../ui/Toast';

const MAX_NOTE = 200;

export const TransferScreen = ({ navigation, route }: StackProps<'Transfer'>) => {
  const { showToast } = useToast();
  const { transactions } = useTransactions();
  const undo = useUndoOperation();
  const start = route.params;
  // Valeurs d'avant la modification : elles ne suivent pas l'enregistrement
  const [edited] = useState(() => transactions.find((t) => t.id === start?.id));
  const form = useTransferForm(start ?? {}, edited);
  const { draft, patch, saving } = form;

  const [pad, setPad] = useState<TransferAmount | null>(edited || start?.montant ? null : 'digits');
  const [picking, setPicking] = useState<'from' | 'to' | null>(null);
  const [done, setDone] = useState(false);
  const guard = useLeaveGuard(form.changed && !done);
  const closePad = () => setPad(null);

  // Compte qui vient d'être créé depuis cette saisie
  const { fromId, toId } = start ?? {};
  const [seen, setSeen] = useState({ fromId, toId });
  if (seen.fromId !== fromId || seen.toId !== toId) {
    setSeen({ fromId, toId });
    if (seen.fromId !== fromId) patch({ fromId });
    if (seen.toId !== toId) patch({ toId });
  }

  // Le garde-fou doit être levé avant de quitter l'écran
  useEffect(() => {
    if (done) navigation.goBack();
  }, [done, navigation]);

  const submit = async () => {
    const saved = await form.save();
    if (!saved) return;
    showToast(
      edited
        ? { text: 'Modifications enregistrées.' }
        : { text: 'Transfert enregistré.', action: 'Annuler', onAction: () => undo(saved.id) },
    );
    setDone(true);
  };

  return (
    <Screen
      footer={
        <Footer raised>
          {pad && <NumPad onKey={(key) => form.pressKey(pad, key)} />}
          <Button
            label={edited ? 'Enregistrer les modifications' : 'Enregistrer le transfert'}
            onPress={submit}
            disabled={form.blocked}
            loading={saving}
          />
        </Footer>
      }
    >
      <Header title="Transfert" close onBack={() => navigation.goBack()} />
      <Banner variant="error" text={form.error} action="Réessayer" onAction={submit} busy={saving} />
      <Banner variant="error" text={form.loadError} action="Réessayer" onAction={form.reload} />

      <Body form>
        {form.pending ? (
          <Card>
            <ListSkeleton count={2} />
          </Card>
        ) : (
          <TransferAccounts
            from={form.from}
            to={form.to}
            balances={form.balances}
            after={form.montant > 0 && !form.same}
            same={form.same}
            short={form.short}
            onPick={(side) => {
              closePad();
              setPicking(side);
            }}
            onSwap={form.swap}
          />
        )}
        <AmountInput value={form.montant} active={pad === 'digits'} onPress={() => setPad('digits')} />
        <NumberField
          label="Frais (facultatifs)"
          value={form.fees}
          active={pad === 'feesDigits'}
          onPress={() => setPad('feesDigits')}
          help="Seuls les frais comptent comme une dépense."
        />
        <DateField value={draft.date} onChange={(date) => patch({ date })} onOpen={closePad} />
        <Field
          label="Note (facultative)"
          placeholder="Retrait au point MTN…"
          value={draft.note}
          onChangeText={(note) => patch({ note })}
          onFocus={closePad}
          maxLength={MAX_NOTE}
          autoCapitalize="sentences"
          returnKeyType="done"
        />
      </Body>

      <AccountSheet
        visible={picking !== null}
        accounts={form.accounts}
        selectedId={picking === 'to' ? form.to?.id : form.from?.id}
        onChange={(id) => patch(picking === 'to' ? { toId: id } : { fromId: id })}
        onCreate={() =>
          navigation.navigate('AccountForm', { returnTo: picking === 'to' ? 'toId' : 'fromId' })
        }
        onClose={() => setPicking(null)}
      />
      <LeaveSheet guard={guard} />
    </Screen>
  );
};
