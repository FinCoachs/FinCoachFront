import { usePreventRemove } from '@react-navigation/native';
import { useTransactions } from '../context/TransactionsContext';
import { useAccountDeletion } from '../hooks/useAccountDeletion';
import { useGoogleAuth } from '../hooks/useGoogleAuth';
import type { StackProps } from '../navigation/types';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { Header } from '../ui/Header';
import { Body, Footer, Screen } from '../ui/Screen';
import { Txt } from '../ui/Txt';
import { plural } from '../utils/format';

/** Seconde étape : mot de passe ou Google, puis plus de retour possible. */
export const ConfirmDeletionScreen = ({ navigation }: StackProps<'ConfirmDeletion'>) => {
  const google = useGoogleAuth();
  const form = useAccountDeletion(google.getAccessToken);
  const { transactions } = useTransactions();
  const { withGoogle, busy } = form;
  const count = transactions.length;
  const label = withGoogle ? 'Confirmer avec Google et supprimer' : 'Supprimer définitivement';

  // Pendant la suppression, la réponse doit pouvoir s'afficher
  usePreventRemove(busy, () => {});

  return (
    <Screen
      footer={
        <Footer raised>
          <Button
            label={busy ? 'Suppression…' : label}
            variant="danger"
            onPress={form.confirm}
            loading={busy}
            disabled={withGoogle ? !google.available : !form.password}
          />
          <Button
            label="Garder mon compte"
            variant="text"
            onPress={() => navigation.popTo('PrivacyData')}
            disabled={busy}
          />
        </Footer>
      }
    >
      <Header title="Supprimer mon compte" wrap onBack={busy ? undefined : () => navigation.goBack()} />
      <Banner variant="error" text={form.error} />
      <Body form>
        <Txt>
          Pour confirmer, {withGoogle ? 'reconnectez-vous avec Google.' : 'saisissez votre mot de passe.'}{' '}
          {count > 1
            ? `Vos ${plural(count, 'opération')} seront effacées aussitôt.`
            : 'Vos données seront effacées aussitôt.'}
        </Txt>
        {!withGoogle && (
          <Field
            label="Mot de passe"
            value={form.password}
            onChangeText={form.setPassword}
            error={form.refused}
            secret
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="done"
          />
        )}
      </Body>
    </Screen>
  );
};
