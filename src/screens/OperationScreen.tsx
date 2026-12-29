import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { TX_TYPE, type EntryType, isExpense, isIncome, isTransfer } from '../constants/transactions';
import { DeleteOperationSheet } from '../components/operations/DeleteOperationSheet';
import { useCategories } from '../context/CategoriesContext';
import { useMoney } from '../context/PrivacyContext';
import { useTransactions } from '../context/TransactionsContext';
import type { StackProps } from '../navigation/types';
import { logError } from '../services/logger';
import type { Transaction } from '../types';
import { Amount } from '../ui/Amount';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { Card, Rows } from '../ui/Card';
import { CategoryIcon } from '../ui/CategoryIcon';
import { EmptyState } from '../ui/EmptyState';
import { Header } from '../ui/Header';
import { InfoRow } from '../ui/InfoRow';
import { Note } from '../ui/Note';
import { Body, Footer, Screen } from '../ui/Screen';
import { Skeleton } from '../ui/Skeleton';
import { useToast } from '../ui/Toast';
import { Txt } from '../ui/Txt';
import { longDate } from '../utils/date';

const originOf = (tx: Transaction) => {
  if (!tx.viaSms) return 'Saisie manuelle';
  return tx.verified ? 'Lue dans un SMS, vérifiée' : 'Lue dans un SMS, non vérifiée';
};

const OperationDetails = ({ tx }: { tx: Transaction }) => {
  const { money } = useMoney();
  const { styleOf } = useCategories();
  const transfer = isTransfer(tx);
  const correction = tx.type === TX_TYPE.CORRECTION;
  const from = tx.source || 'Compte supprimé';
  const to = tx.toAccount?.name ?? 'Compte supprimé';

  const icon = () => {
    if (transfer) return <CategoryIcon icon="swap-horizontal" color="transfer" />;
    if (correction) return <CategoryIcon icon="create" />;
    return <CategoryIcon {...styleOf(tx.categorie_id)} />;
  };

  return (
    <>
      <View style={styles.head}>
        {icon()}
        <View style={styles.amount}>
          <Amount
            value={isExpense(tx) ? -tx.montant : tx.montant}
            signed={!transfer}
            type="amount"
            color={isIncome(tx) ? 'income' : 'text'}
          />
          <Txt accessibilityRole="header">{transfer ? `${from} → ${to}` : tx.name}</Txt>
        </View>
      </View>
      <Card>
        <Rows>
          <InfoRow icon="calendar" label="Date" value={longDate(tx.date)} />
          {transfer && <InfoRow icon="wallet" label="De" value={from} />}
          {transfer && <InfoRow icon="wallet" label="Vers" value={to} />}
          {transfer && <InfoRow icon="card" label="Frais" value={money(tx.fees ?? 0)} />}
          {!transfer && (
            <InfoRow
              icon="grid"
              label="Catégorie"
              value={correction ? 'Correction' : tx.categorie || 'Sans catégorie'}
            />
          )}
          {!transfer && <InfoRow icon="wallet" label="Compte" value={from} />}
          {transfer && !!tx.description && (
            <InfoRow icon="document-text" label="Note" value={tx.description} />
          )}
          <InfoRow icon={tx.viaSms ? 'chatbox-ellipses' : 'create'} label="Origine" value={originOf(tx)} />
        </Rows>
      </Card>
      {tx.viaSms && !tx.verified && (
        <Note>
          Comparez le montant et la catégorie avec votre SMS, puis marquez l’opération comme vérifiée.
        </Note>
      )}
    </>
  );
};

const DetailsSkeleton = () => (
  <>
    <View style={styles.head}>
      <Skeleton width={40} height={40} />
      <Skeleton width={200} height={32} />
      <Skeleton width={160} height={20} />
    </View>
    <Card style={styles.skeletonCard}>
      {[0, 1, 2, 3].map((i) => (
        <Skeleton key={i} height={24} />
      ))}
    </Card>
  </>
);

export const OperationScreen = ({ navigation, route }: StackProps<'Operation'>) => {
  const { transactions, ready, error, reload, verifyTransaction } = useTransactions();
  const { showToast } = useToast();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  // Copie affichée pendant que l'écran se ferme, une fois l'opération supprimée
  const found = transactions.find((t) => t.id === route.params.id);
  const [last, setLast] = useState(found);
  if (found && found !== last) setLast(found);
  const [deleted, setDeleted] = useState(false);
  const tx = found ?? (deleted ? last : undefined);

  const verify = async () => {
    if (!tx) return;
    setBusy(true);
    try {
      await verifyTransaction(tx.id);
      showToast({ text: 'Opération vérifiée.' });
    } catch (e) {
      logError('transactions', e);
      showToast({ text: 'Vérification impossible. Réessayez.', error: true });
    } finally {
      setBusy(false);
    }
  };

  const edit = () => {
    if (!tx) return;
    navigation.navigate(isTransfer(tx) ? 'Transfer' : 'OperationForm', { id: tx.id });
  };

  const duplicate = () => {
    if (!tx) return;
    if (isTransfer(tx)) {
      const { montant, compte_id: fromId, toAccount } = tx;
      navigation.navigate('Transfer', { montant, fromId, toId: toAccount?.id });
      return;
    }
    navigation.navigate('OperationForm', {
      type: tx.type as EntryType,
      montant: tx.montant,
      categoryId: tx.categorie_id,
      accountId: tx.compte_id,
      description: tx.description,
    });
  };

  const toVerify = !!tx?.viaSms && !tx.verified;
  const footer = tx && (
    <Footer raised>
      {toVerify && <Button label="Marquer comme vérifiée" onPress={verify} loading={busy} />}
      {tx.type !== TX_TYPE.CORRECTION && (
        <View style={styles.actions}>
          <View style={styles.action}>
            <Button
              label="Modifier"
              variant={toVerify ? 'outline' : 'primary'}
              onPress={edit}
              disabled={busy}
            />
          </View>
          <View style={styles.action}>
            <Button label="Dupliquer" variant="outline" onPress={duplicate} disabled={busy} />
          </View>
        </View>
      )}
      <Button label="Supprimer" variant="danger" small onPress={() => setConfirming(true)} disabled={busy} />
    </Footer>
  );

  return (
    <Screen footer={footer}>
      <Header title="Détail" onBack={() => navigation.goBack()} />
      <Banner variant="error" text={error} action="Réessayer" onAction={() => reload({ force: true })} />
      <Body>
        {tx && <OperationDetails tx={tx} />}
        {!tx && !ready && !error && <DetailsSkeleton />}
        {!tx && ready && <EmptyState icon="swap-vertical" text="Cette opération n’existe plus." />}
      </Body>
      {tx && (
        <DeleteOperationSheet
          id={tx.id}
          visible={confirming}
          onOpen={() => setConfirming(true)}
          onClose={() => setConfirming(false)}
          onDeleting={() => setDeleted(true)}
          onDeleted={() => navigation.goBack()}
        />
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  head: { gap: 12 },
  actions: { flexDirection: 'row', gap: 8 },
  action: { flex: 1, minWidth: 0 },
  amount: { gap: 4 },
  skeletonCard: { gap: 16, paddingVertical: 16 },
});
