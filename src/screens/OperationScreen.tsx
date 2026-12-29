import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { TX_TYPE, type EntryType, isExpense, isIncome, isTransfer } from '../constants/transactions';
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
import { ConfirmSheet } from '../ui/ConfirmSheet';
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
  const { transactions, ready, error, reload, deleteTransaction, verifyTransaction } = useTransactions();
  const { showToast } = useToast();
  const [footerHeight, setFooterHeight] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState<'delete' | 'verify' | null>(null);
  // Copie affichée pendant que l'écran se ferme, une fois l'opération supprimée
  const found = transactions.find((t) => t.id === route.params.id);
  const [last, setLast] = useState(found);
  if (found && found !== last) setLast(found);
  const [deleted, setDeleted] = useState(false);
  const tx = found ?? (deleted ? last : undefined);

  const remove = async () => {
    if (!tx) return;
    setBusy('delete');
    try {
      setDeleted(true);
      await deleteTransaction(tx.id);
      showToast({ text: 'Opération supprimée.' });
      navigation.goBack();
    } catch (e) {
      logError('transactions', e);
      setConfirming(false);
      showToast({
        text: 'Suppression impossible. Réessayez.',
        error: true,
        action: 'Réessayer',
        onAction: () => setConfirming(true),
        above: footerHeight,
      });
    } finally {
      setBusy(null);
    }
  };

  const verify = async () => {
    if (!tx) return;
    setBusy('verify');
    try {
      await verifyTransaction(tx.id);
      showToast({ text: 'Opération vérifiée.', above: footerHeight });
    } catch (e) {
      logError('transactions', e);
      showToast({ text: 'Vérification impossible. Réessayez.', error: true, above: footerHeight });
    } finally {
      setBusy(null);
    }
  };

  const duplicate = () => {
    if (!tx) return;
    navigation.navigate('OperationForm', {
      type: tx.type as EntryType,
      montant: tx.montant,
      categoryId: tx.categorie_id,
      accountId: tx.compte_id,
      description: tx.name === tx.categorie ? '' : tx.name,
    });
  };

  const footer = tx && (
    <Footer raised onHeight={setFooterHeight}>
      {tx.viaSms && !tx.verified && (
        <Button label="Marquer comme vérifiée" onPress={verify} loading={busy === 'verify'} />
      )}
      {(isExpense(tx) || isIncome(tx)) && (
        <Button label="Dupliquer" variant="outline" onPress={duplicate} disabled={!!busy} />
      )}
      <Button
        label="Supprimer"
        variant="danger"
        small
        onPress={() => setConfirming(true)}
        disabled={!!busy}
      />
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
      <ConfirmSheet
        visible={confirming}
        title="Supprimer cette opération ?"
        text="Le solde du compte sera recalculé."
        keep="Garder l’opération"
        onKeep={() => setConfirming(false)}
        confirm="Supprimer"
        onConfirm={remove}
        busy={busy === 'delete'}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  head: { gap: 12 },
  amount: { gap: 4 },
  skeletonCard: { gap: 16, paddingVertical: 16 },
});
