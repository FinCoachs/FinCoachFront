import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AccountHeader } from '../components/accounts/AccountHeader';
import { BalanceFixSheet } from '../components/accounts/BalanceFixSheet';
import { useAccounts } from '../context/AccountContext';
import { useTransactions } from '../context/TransactionsContext';
import { useClosingCopy } from '../hooks/useClosingCopy';
import type { StackProps } from '../navigation/types';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';
import type { Account, Transaction } from '../types';
import { Amount } from '../ui/Amount';
import { BalanceChart } from '../ui/BalanceChart';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { Card, Rows } from '../ui/Card';
import { ConfirmSheet } from '../ui/ConfirmSheet';
import { EmptyState } from '../ui/EmptyState';
import { Header } from '../ui/Header';
import { IconButton } from '../ui/IconButton';
import { OperationList } from '../ui/OperationList';
import { Body, Footer, Screen, Section } from '../ui/Screen';
import { SettingRow } from '../ui/SettingRow';
import { Sheet } from '../ui/Sheet';
import { ListSkeleton, Skeleton } from '../ui/Skeleton';
import { useToast } from '../ui/Toast';
import { Txt } from '../ui/Txt';
import { accountMonth, balanceHistory, operationsOf } from '../utils/accountHistory';
import { addDays, monthName, shortDay } from '../utils/date';
import { plural } from '../utils/format';
import { groupByDay } from '../utils/transactions';

const DAYS = 30;
const SHOWN_COUNT = 20;

type HistoryProps = { account: Account; operations: Transaction[]; onOpen: (tx: Transaction) => void };

const History = ({ account, operations, onOpen }: HistoryProps) => {
  const now = new Date();
  const points = useMemo(
    () => balanceHistory(account.balance, operations, account.id, DAYS),
    [account.balance, account.id, operations],
  );
  const { received, spent } = useMemo(() => accountMonth(operations, account.id), [operations, account.id]);
  const sections = useMemo(() => groupByDay(operations.slice(0, SHOWN_COUNT)), [operations]);
  const month = monthName(now);

  return (
    <>
      <Section title="Solde sur 30 jours">
        <Card style={styles.chart}>
          <BalanceChart points={points} start={shortDay(addDays(now, 1 - DAYS))} end={shortDay(now)} />
        </Card>
        <View style={styles.month}>
          <View style={styles.half}>
            <Txt type="small" color="textSecondary">
              Entrées en {month}
            </Txt>
            <Amount value={received} signed={received > 0} color={received > 0 ? 'income' : 'text'} />
          </View>
          <View style={styles.half}>
            <Txt type="small" color="textSecondary">
              Sorties en {month}
            </Txt>
            <Amount value={-spent} signed={spent > 0} />
          </View>
        </View>
      </Section>
      <Section title="Opérations">
        <OperationList sections={sections} onOpen={onOpen} />
      </Section>
    </>
  );
};

type Panel = 'menu' | 'balance' | 'archive' | 'delete';

export const AccountScreen = ({ navigation, route }: StackProps<'Account'>) => {
  const { allAccounts, ready, error, reload, archiveAccount, deleteAccount } = useAccounts();
  const { transactions, reload: reloadOperations, ...operationsCtx } = useTransactions();
  const { showToast } = useToast();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [busy, setBusy] = useState(false);
  const { shown: account, markClosing } = useClosingCopy(allAccounts.find((a) => a.id === route.params.id));
  const { id } = route.params;
  const operations = useMemo(() => operationsOf(transactions, id), [transactions, id]);
  const close = () => setPanel(null);

  const run = async (action: () => Promise<void>, failure: string) => {
    setBusy(true);
    try {
      await action();
    } catch (e) {
      logError('accounts', e);
      close();
      showToast({ text: getErrorMessage(e, failure), error: true });
    } finally {
      setBusy(false);
    }
  };

  const setArchived = (archived: boolean) =>
    run(async () => {
      await archiveAccount(id, archived);
      close();
      showToast(
        archived
          ? { text: 'Compte archivé.', action: 'Annuler', onAction: () => setArchived(false) }
          : { text: 'Compte remis en service.' },
      );
    }, 'Impossible de modifier ce compte. Réessayez.');

  const remove = () =>
    run(async () => {
      markClosing();
      await deleteAccount(id);
      reloadOperations({ force: true });
      showToast({ text: 'Compte supprimé.' });
      navigation.goBack();
    }, 'Suppression impossible. Réessayez.');

  if (!account) {
    return (
      <Screen>
        <Header title="Compte" onBack={() => navigation.goBack()} />
        <Banner variant="error" text={error} action="Réessayer" onAction={() => reload({ force: true })} />
        <Body>
          {ready && <EmptyState icon="wallet" text="Ce compte n’existe plus." />}
          {!ready && !error && <Skeleton height={200} />}
        </Body>
      </Screen>
    );
  }

  const { name, archived } = account;
  const count = operations.length;

  return (
    <Screen
      bleed
      footer={
        !archived && (
          <Footer raised>
            <View style={styles.actions}>
              <View style={styles.add}>
                <Button
                  label="Ajouter une opération"
                  onPress={() => navigation.navigate('OperationForm', { accountId: id })}
                />
              </View>
              <View style={styles.transfer}>
                <Button
                  label="Transférer"
                  variant="outline"
                  onPress={() => navigation.navigate('Transfer', { fromId: id })}
                />
              </View>
            </View>
          </Footer>
        )
      }
    >
      <AccountHeader account={account} onBack={() => navigation.goBack()}>
        <IconButton icon="ellipsis-vertical" label="Menu du compte" onPress={() => setPanel('menu')} />
      </AccountHeader>
      <Banner
        variant="error"
        text={operationsCtx.error}
        action="Réessayer"
        onAction={() => reloadOperations({ force: true })}
      />
      <Body>
        {!operationsCtx.ready && !operationsCtx.error && (
          <>
            <Skeleton height={200} />
            <Card>
              <ListSkeleton count={3} />
            </Card>
          </>
        )}
        {count > 0 && (
          <History
            account={account}
            operations={operations}
            onOpen={(tx) => navigation.navigate('Operation', { id: tx.id })}
          />
        )}
        {operationsCtx.ready && count === 0 && (
          <Card>
            <EmptyState icon="swap-vertical" text="Aucune opération sur ce compte" />
          </Card>
        )}
      </Body>

      <Sheet visible={panel === 'menu'} title={name} onClose={close}>
        <Rows>
          <SettingRow
            icon="create"
            label="Modifier"
            arrow="none"
            onPress={() => {
              close();
              navigation.navigate('AccountForm', { id });
            }}
          />
          {!archived && (
            <SettingRow
              icon="checkmark-done"
              label="Corriger le solde"
              arrow="none"
              onPress={() => setPanel('balance')}
            />
          )}
          <SettingRow
            icon="archive"
            label={archived ? 'Remettre en service' : 'Archiver'}
            arrow="none"
            onPress={() => (archived ? setArchived(false) : setPanel('archive'))}
          />
          <SettingRow
            icon="trash"
            iconColor="danger"
            label="Supprimer"
            arrow="none"
            onPress={() => setPanel('delete')}
          />
        </Rows>
      </Sheet>
      <BalanceFixSheet account={account} visible={panel === 'balance'} onClose={close} />
      <ConfirmSheet
        visible={panel === 'archive'}
        title={`Archiver «\u00a0${name}\u00a0» ?`}
        text={`Le compte quitte votre solde total. ${keptText(count)}`}
        confirm="Archiver le compte"
        gentle
        onConfirm={() => setArchived(true)}
        keep="Annuler"
        onKeep={close}
        busy={busy}
      />
      <ConfirmSheet
        visible={panel === 'delete'}
        title={`Supprimer «\u00a0${name}\u00a0» ?`}
        text={erasedText(count)}
        confirm="Supprimer"
        onConfirm={remove}
        keep={archived ? 'Annuler' : 'Archiver plutôt'}
        onKeep={archived ? close : () => setArchived(true)}
        onDismiss={close}
        busy={busy}
      />
    </Screen>
  );
};

const keptText = (count: number) => {
  if (count === 0) return '';
  return count === 1 ? 'Son opération est conservée.' : `Ses ${plural(count, 'opération')} sont conservées.`;
};

const erasedText = (count: number) => {
  if (count === 0) return 'Aucune opération n’y est enregistrée.';
  return count === 1 ? 'Son opération sera effacée.' : `Ses ${plural(count, 'opération')} seront effacées.`;
};

const styles = StyleSheet.create({
  chart: { paddingVertical: 16 },
  month: { flexDirection: 'row', gap: 16 },
  half: { flex: 1, minWidth: 0 },
  actions: { flexDirection: 'row', gap: 8 },
  add: { flexGrow: 3, flexShrink: 1, flexBasis: 0 },
  transfer: { flexGrow: 2, flexShrink: 1, flexBasis: 0 },
});
