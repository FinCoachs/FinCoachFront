import { useEffect, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomSheet, CategoryForm } from '../components';
import { AddAccountSheet } from '../components/dashboard/AddAccountSheet';
import { AccountPicker } from '../components/operations/AccountPicker';
import { CategoryPicker } from '../components/operations/CategoryPicker';
import { TAB_BAR_HEIGHT } from '../constants/theme';
import { TX_TYPE } from '../constants/transactions';
import { useCategories } from '../context/CategoriesContext';
import { useMoney } from '../context/PrivacyContext';
import { useLeaveGuard } from '../hooks/useLeaveGuard';
import { useOperationForm } from '../hooks/useOperationForm';
import type { StackProps } from '../navigation/types';
import { logError } from '../services/logger';
import type { Transaction } from '../types';
import { AmountInput } from '../ui/AmountInput';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { ConfirmSheet } from '../ui/ConfirmSheet';
import { DateField } from '../ui/DateField';
import { Field } from '../ui/Field';
import { Header } from '../ui/Header';
import { NumPad } from '../ui/NumPad';
import { Body, Footer, Screen } from '../ui/Screen';
import { Segmented } from '../ui/Segmented';
import { useToast } from '../ui/Toast';

const MAX_DESCRIPTION = 200;
const TYPES = [
  { value: TX_TYPE.EXPENSE, label: 'Dépense' },
  { value: TX_TYPE.INCOME, label: 'Revenu' },
];

export const OperationFormScreen = ({ navigation, route }: StackProps<'OperationForm'>) => {
  const { showToast } = useToast();
  const { money } = useMoney();
  const { addCategory } = useCategories();
  const start = route.params;
  const form = useOperationForm({
    type: start?.type ?? TX_TYPE.EXPENSE,
    digits: start?.montant ? String(start.montant) : '',
    categoryId: start?.categoryId ?? null,
    accountId: start?.accountId ?? null,
    description: start?.description ?? '',
  });
  const { draft, patch, montant, expense, account, balance, saving } = form;

  // Copie d'une opération : le montant est déjà là, on montre tout le formulaire
  const [pad, setPad] = useState(!start?.montant);
  const [creating, setCreating] = useState<'account' | 'category' | null>(null);
  const [done, setDone] = useState(false);
  const [footerHeight, setFooterHeight] = useState(0);
  const insets = useSafeAreaInsets();
  const guard = useLeaveGuard(form.changed && !done);
  const closePad = () => setPad(false);

  // Le garde-fou doit être levé avant de quitter l'écran
  useEffect(() => {
    if (done) navigation.goBack();
  }, [done, navigation]);

  const undo = async (id: Transaction['id']) => {
    try {
      await form.undo(id);
    } catch (e) {
      logError('transactions', e);
      showToast({ text: 'Impossible d’annuler. L’opération est toujours enregistrée.', error: true });
    }
  };

  const submit = async (another = false) => {
    const created = await form.save();
    if (!created) return;
    showToast({
      text: expense ? 'Dépense enregistrée.' : 'Revenu enregistré.',
      action: 'Annuler',
      onAction: () => undo(created.id),
      // Après « Enregistrer », on revient sur un onglet
      above: another ? footerHeight : TAB_BAR_HEIGHT + insets.bottom,
    });
    if (another) {
      form.restart();
      setPad(true);
    } else {
      setDone(true);
    }
  };

  const balanceText = `${montant ? 'Solde après l’opération' : 'Solde actuel'}\u00a0: ${money(balance)}`;
  const blocked = !montant || !account || form.pending;

  return (
    <Screen
      footer={
        <Footer raised onHeight={setFooterHeight}>
          {pad && <NumPad onKey={form.pressKey} />}
          <Button
            label={expense ? 'Enregistrer la dépense' : 'Enregistrer le revenu'}
            onPress={() => submit()}
            disabled={blocked}
            loading={saving}
          />
          {!pad && (
            <Button
              label="Enregistrer et ajouter une autre"
              variant="text"
              small
              onPress={() => submit(true)}
              disabled={blocked || saving}
            />
          )}
        </Footer>
      }
    >
      <Header title="Nouvelle opération" close onBack={() => navigation.goBack()} />
      <Banner variant="error" text={form.error} action="Réessayer" onAction={() => submit()} busy={saving} />
      <Banner variant="error" text={form.loadError} action="Réessayer" onAction={form.reload} />

      <Body form>
        <Segmented options={TYPES} value={draft.type} onChange={form.setType} label="Type d’opération" />
        <AmountInput value={montant} active={pad} onPress={() => setPad(true)} />
        <CategoryPicker
          suggestions={form.suggestions}
          all={form.choices}
          value={draft.categoryId}
          onChange={(categoryId) => patch({ categoryId })}
          onCreate={() => setCreating('category')}
          onOpen={closePad}
          pending={form.pending}
          error={form.missingCategory ? 'Choisissez une catégorie.' : null}
          preview={form.preview}
        />
        <AccountPicker
          accounts={form.accounts}
          account={account}
          onChange={(accountId) => patch({ accountId })}
          onCreate={() => setCreating('account')}
          onOpen={closePad}
          help={account && balance >= 0 ? balanceText : null}
          warning={account && balance < 0 ? balanceText : null}
        />
        <DateField value={draft.date} onChange={(date) => patch({ date })} onOpen={closePad} />
        <Field
          label="Description (facultative)"
          placeholder="Marché, loyer, forfait…"
          value={draft.description}
          onChangeText={(description) => patch({ description })}
          onFocus={closePad}
          maxLength={MAX_DESCRIPTION}
          autoCapitalize="sentences"
          returnKeyType="done"
        />
      </Body>

      <ConfirmSheet
        visible={guard.asking}
        title="Quitter sans enregistrer ?"
        text="Vos modifications seront perdues."
        keep="Continuer la saisie"
        onKeep={guard.stay}
        keepFirst
        confirm="Quitter"
        onConfirm={guard.leave}
      />
      <BottomSheet
        visible={creating === 'category'}
        title="Nouvelle catégorie"
        onClose={() => setCreating(null)}
      >
        <CategoryForm
          onSubmit={async (fields) => {
            const created = await addCategory({ ...fields, type: draft.type });
            patch({ categoryId: created.id });
            setCreating(null);
          }}
        />
      </BottomSheet>
      <AddAccountSheet visible={creating === 'account'} onClose={() => setCreating(null)} />
    </Screen>
  );
};
