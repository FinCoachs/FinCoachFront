import { StyleSheet, View } from 'react-native';
import type { CategoryStyle } from '../constants/categories';
import { TX_TYPE, isExpense, isIncome, isTransfer } from '../constants/transactions';
import { useMoney } from '../context/PrivacyContext';
import type { Transaction } from '../types';
import { Amount } from './Amount';
import { CategoryIcon } from './CategoryIcon';
import { Press } from './Press';
import { Txt } from './Txt';

type Props = { tx: Transaction; style: CategoryStyle; onPress: () => void };

/** « MTN MoMo → Espèces », avec les frais sous le montant. */
const TransferRow = ({ tx, onPress }: Omit<Props, 'style'>) => {
  const { money, spoken } = useMoney();
  const to = tx.toAccount?.name ?? 'Compte supprimé';
  const from = tx.source || 'Compte supprimé';
  const fees = tx.fees ? `Frais ${money(tx.fees)}` : '';
  return (
    <Press
      onPress={onPress}
      accessibilityLabel={[
        'Transfert',
        `de ${from} vers ${to}`,
        spoken(tx.montant),
        tx.fees && `frais ${spoken(tx.fees)}`,
      ]
        .filter(Boolean)
        .join(', ')}
      style={styles.row}
    >
      <CategoryIcon icon="swap-horizontal" color="transfer" />
      <View style={styles.text}>
        <Txt clip>{from}</Txt>
        <Txt clip>→ {to}</Txt>
      </View>
      <View style={styles.right}>
        <Amount value={tx.montant} align="right" />
        {!!fees && (
          <Txt type="small" color="textSecondary" tabular>
            {fees}
          </Txt>
        )}
      </View>
    </Press>
  );
};

/** Une opération. Une dépense reste dans la couleur du texte : seul le revenu est coloré. */
export const OperationRow = ({ tx, style, onPress }: Props) => {
  const { spoken } = useMoney();
  if (isTransfer(tx)) return <TransferRow tx={tx} onPress={onPress} />;

  const correction = tx.type === TX_TYPE.CORRECTION;
  const value = isExpense(tx) ? -tx.montant : tx.montant;
  const kind = correction ? 'Hors statistiques' : tx.categorie || 'Sans catégorie';
  const detail = [kind, tx.source].filter(Boolean).join(' · ');
  const sign = value > 0 ? '+' : '−';

  return (
    <Press
      onPress={onPress}
      accessibilityLabel={[
        tx.name,
        `${sign}${spoken(Math.abs(value))}`,
        kind,
        tx.source,
        tx.viaSms && 'importée d’un SMS',
      ]
        .filter(Boolean)
        .join(', ')}
      style={styles.row}
    >
      {correction ? <CategoryIcon icon="create" /> : <CategoryIcon {...style} />}
      <View style={styles.text}>
        <View style={styles.line}>
          <Txt clip>{tx.name}</Txt>
          <View style={styles.right}>
            <Amount value={value} signed align="right" color={isIncome(tx) ? 'income' : 'text'} />
          </View>
        </View>
        <View style={styles.line}>
          <Txt type="small" color="textSecondary" clip>
            {detail}
          </Txt>
          {tx.viaSms && (
            <Txt type="caption" color="textSecondary" style={styles.sms}>
              via SMS
            </Txt>
          )}
        </View>
      </View>
    </Press>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 72, paddingVertical: 12 },
  text: { flex: 1, minWidth: 0 },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  right: { flexShrink: 0, alignItems: 'flex-end' },
  sms: { flexShrink: 0, lineHeight: 20 },
});
