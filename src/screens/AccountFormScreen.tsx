import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { LeaveSheet } from '../components/LeaveSheet';
import { OperatorSheet } from '../components/accounts/OperatorSheet';
import { type AccountType, KIND_OF_TYPE } from '../constants/accounts';
import { useAccounts } from '../context/AccountContext';
import { useAccountForm } from '../hooks/useAccountForm';
import { useLeaveGuard } from '../hooks/useLeaveGuard';
import type { StackProps } from '../navigation/types';
import type { Id } from '../types';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { ColorPicker } from '../ui/ColorPicker';
import { Field } from '../ui/Field';
import { Header } from '../ui/Header';
import { Note } from '../ui/Note';
import { OperatorBadge } from '../ui/OperatorBadge';
import { Body, Footer, Screen } from '../ui/Screen';
import { Segmented } from '../ui/Segmented';
import { SelectField } from '../ui/SelectField';
import { useToast } from '../ui/Toast';
import { Txt } from '../ui/Txt';
import { operatorLabel, withOperator, withType } from '../utils/accountForm';
import { MAX_DIGITS } from '../utils/amount';
import { formatAmount } from '../utils/format';

const TYPES = (['mobile_money', 'banque', 'especes'] as AccountType[]).map((value) => ({
  value,
  label: KIND_OF_TYPE[value],
}));

export const AccountFormScreen = ({ navigation, route }: StackProps<'AccountForm'>) => {
  const { allAccounts } = useAccounts();
  const { showToast } = useToast();
  const { id, returnTo } = route.params ?? {};
  const [edited] = useState(() => allAccounts.find((a) => a.id === id));
  const { draft, update, errors, changed, blocked, saving, error, save } = useAccountForm(edited);
  const [choosing, setChoosing] = useState(false);
  const [savedId, setSavedId] = useState<Id | null>(null);
  const guard = useLeaveGuard(changed && !savedId);
  const cash = draft.type === 'especes';

  // Le garde-fou doit être levé avant de quitter l'écran
  useEffect(() => {
    if (!savedId) return;
    if (returnTo === 'OperationForm') {
      navigation.popTo('OperationForm', { accountId: savedId }, { merge: true });
    } else if (returnTo) {
      navigation.popTo('Transfer', { [returnTo]: savedId }, { merge: true });
    } else {
      navigation.goBack();
    }
  }, [savedId, returnTo, navigation]);

  const submit = async () => {
    const saved = await save();
    if (!saved) return;
    showToast({ text: edited ? 'Modifications enregistrées.' : 'Compte ajouté.' });
    setSavedId(saved);
  };

  return (
    <Screen
      footer={
        <Footer raised>
          <Button
            label={edited ? 'Enregistrer' : 'Ajouter ce compte'}
            onPress={submit}
            disabled={blocked}
            loading={saving}
          />
        </Footer>
      }
    >
      <Header
        title={edited ? 'Modifier le compte' : 'Ajouter un compte'}
        close
        onBack={() => navigation.goBack()}
      />
      <Banner variant="error" text={error} action="Réessayer" onAction={submit} busy={saving} />
      <Body form>
        <View style={styles.type}>
          <Txt type="smallMedium" color="textSecondary" aria-hidden>
            Type de compte
          </Txt>
          <Segmented
            options={TYPES}
            value={draft.type}
            onChange={(type) => update((prev) => withType(prev, type))}
            label="Type de compte"
          />
        </View>
        {!cash && (
          <SelectField
            label="Opérateur"
            value={draft.operator && operatorLabel(draft.operator)}
            placeholder="Choisir un opérateur"
            leading={
              draft.operator && <OperatorBadge name={operatorLabel(draft.operator)} tint={draft.tint} />
            }
            onPress={() => setChoosing(true)}
          />
        )}
        <Field
          label="Nom du compte"
          placeholder={cash ? 'Espèces' : 'MTN MoMo'}
          value={draft.name}
          onChangeText={(name) => update((prev) => ({ ...prev, name }))}
          error={errors.name}
          maxLength={60}
          autoCapitalize="words"
        />
        {!cash && (
          <Field
            label="Numéro (facultatif)"
            placeholder="8 caractères minimum"
            value={draft.numero}
            onChangeText={(numero) => update((prev) => ({ ...prev, numero }))}
            error={errors.numero}
            keyboardType={draft.type === 'mobile_money' ? 'number-pad' : 'default'}
            autoCapitalize="characters"
            maxLength={34}
          />
        )}
        {edited ? (
          <Note>{'Le solde se change depuis le compte, avec «\u00a0Corriger le solde\u00a0».'}</Note>
        ) : (
          <Field
            label="Solde actuel"
            placeholder="0"
            value={draft.balance && formatAmount(Number(draft.balance))}
            onChangeText={(text) =>
              update((prev) => ({ ...prev, balance: text.replace(/\D/g, '').slice(0, MAX_DIGITS) }))
            }
            keyboardType="number-pad"
            suffix="FCFA"
            help={cash ? undefined : 'Le montant affiché aujourd’hui par votre opérateur ou votre banque.'}
          />
        )}
        <ColorPicker value={draft.tint} onChange={(tint) => update((prev) => ({ ...prev, tint }))} vivid />
      </Body>
      <OperatorSheet
        visible={choosing}
        type={draft.type}
        value={draft.operator}
        onChange={(operator) => update((prev) => withOperator(prev, operator))}
        onClose={() => setChoosing(false)}
      />
      <LeaveSheet guard={guard} />
    </Screen>
  );
};

const styles = StyleSheet.create({ type: { gap: 8 } });
