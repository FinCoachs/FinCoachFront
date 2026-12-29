import { usePreventRemove } from '@react-navigation/native';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AddAccountSheet } from '../components/dashboard/AddAccountSheet';
import { useAccounts } from '../context/AccountContext';
import type { StackProps } from '../navigation/types';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';
import type { Id } from '../types';
import { AccountRow } from '../ui/AccountRow';
import { Amount } from '../ui/Amount';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { Card, Rows } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { Header } from '../ui/Header';
import { IconButton } from '../ui/IconButton';
import { Body, Footer, Screen } from '../ui/Screen';
import { SettingRow } from '../ui/SettingRow';
import { ListSkeleton, Skeleton } from '../ui/Skeleton';
import { SortableRows } from '../ui/SortableRows';
import { useToast } from '../ui/Toast';
import { Txt } from '../ui/Txt';
import { type AccountGroup, groupAccounts, moveItem, sortByOrder } from '../utils/accounts';

const GroupTitle = ({ title, total }: Pick<AccountGroup, 'title' | 'total'>) => (
  <View style={styles.groupTitle}>
    <Txt type="heading" accessibilityRole="header">
      {title}
    </Txt>
    <Amount value={total} color="textSecondary" align="right" />
  </View>
);

export const AccountsScreen = ({ navigation }: StackProps<'Accounts'>) => {
  const { accounts, archived, totalBalance, ready, error, reload, reorderAccounts } = useAccounts();
  const { showToast } = useToast();
  const [creating, setCreating] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  /** Ordre en cours de changement ; null hors de ce mode. */
  const [order, setOrder] = useState<Id[] | null>(null);
  const ordering = order !== null;

  const groups = useMemo(
    () => groupAccounts(order ? sortByOrder(accounts, order) : accounts),
    [accounts, order],
  );
  const orderOf = (next: AccountGroup[]) => next.flatMap((g) => g.accounts.map((a) => a.id));

  // La flèche et la touche retour quittent d'abord ce mode
  usePreventRemove(ordering, () => setOrder(null));

  const move = (group: AccountGroup, from: number, to: number) =>
    setOrder(
      orderOf(groups.map((g) => (g === group ? { ...g, accounts: moveItem(g.accounts, from, to) } : g))),
    );

  const saveOrder = async () => {
    if (!order) return;
    setSaving(true);
    try {
      await reorderAccounts(order);
      setOrder(null);
      showToast({ text: 'Ordre enregistré.' });
    } catch (e) {
      logError('accounts', e);
      showToast({ text: getErrorMessage(e, 'Impossible d’enregistrer l’ordre. Réessayez.'), error: true });
    } finally {
      setSaving(false);
    }
  };

  const openAccount = (id: Id) => navigation.navigate('Account', { id });
  const loading = !ready && !error;
  const empty = ready && accounts.length === 0;

  return (
    <Screen
      footer={
        <Footer raised>
          {ordering ? (
            <Button label="Enregistrer l’ordre" onPress={saveOrder} loading={saving} />
          ) : (
            <Button label="Ajouter un compte" onPress={() => setCreating(true)} disabled={loading} />
          )}
        </Footer>
      }
    >
      <Header title={ordering ? 'Changer l’ordre' : 'Mes comptes'} onBack={() => navigation.goBack()}>
        {!ordering && accounts.length > 1 && (
          <IconButton
            icon="reorder-three"
            label="Changer l’ordre"
            onPress={() => setOrder(orderOf(groups))}
          />
        )}
      </Header>
      <Banner variant="error" text={error} action="Réessayer" onAction={() => reload({ force: true })} />

      <Body scrollEnabled={!dragging}>
        {loading && (
          <>
            <View style={styles.total}>
              <Skeleton width={80} height={16} />
              <Skeleton width={240} height={40} />
            </View>
            <Card>
              <ListSkeleton count={4} />
            </Card>
          </>
        )}
        {ready && !ordering && (
          <View style={styles.total}>
            <Txt type="small" color="textSecondary">
              Solde total
            </Txt>
            <Amount value={totalBalance} type="amountLarge" />
          </View>
        )}
        {ordering && (
          <Txt type="small" color="textSecondary">
            Maintenez une ligne et glissez-la. Cet ordre s’applique aussi à l’accueil.
          </Txt>
        )}
        {empty && (
          <Card>
            <EmptyState
              icon="wallet"
              text="Aucun compte. Ajoutez-en un pour commencer à suivre vos opérations."
            />
          </Card>
        )}
        {groups.map((group) => (
          <View key={group.title} style={styles.group}>
            <GroupTitle title={group.title} total={group.total} />
            <Card>
              {ordering ? (
                <SortableRows
                  items={group.accounts}
                  keyOf={(a) => a.id}
                  onMove={(from, to) => move(group, from, to)}
                  onDragging={setDragging}
                  renderItem={(account, press) => <AccountRow account={account} sorting={press} />}
                />
              ) : (
                <Rows>
                  {group.accounts.map((account) => (
                    <AccountRow key={account.id} account={account} onPress={() => openAccount(account.id)} />
                  ))}
                </Rows>
              )}
            </Card>
          </View>
        ))}
        {!ordering && archived.length > 0 && (
          <Card>
            <Rows>
              <SettingRow
                icon="archive"
                label="Comptes archivés"
                value={String(archived.length)}
                arrow={showArchived ? 'up' : 'down'}
                onPress={() => setShowArchived(!showArchived)}
              />
              {showArchived &&
                archived.map((account) => (
                  <AccountRow key={account.id} account={account} onPress={() => openAccount(account.id)} />
                ))}
            </Rows>
          </Card>
        )}
      </Body>
      <AddAccountSheet visible={creating} onClose={() => setCreating(false)} />
    </Screen>
  );
};

const styles = StyleSheet.create({
  total: { gap: 4 },
  group: { gap: 16 },
  groupTitle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
});
