import { StyleSheet, View } from 'react-native';
import { useMoney } from '../../context/PrivacyContext';
import { Amount } from '../../ui/Amount';
import { Icon } from '../../ui/Icon';
import { Press } from '../../ui/Press';
import { Skeleton } from '../../ui/Skeleton';
import { Txt } from '../../ui/Txt';
import { monthName } from '../../utils/date';

type Props = {
  balance: number;
  /** Null si les opérations n'ont pas pu être lues : mieux vaut rien qu'un faux zéro. */
  movements: { income: number; expense: number } | null;
  onPress: () => void;
};

/** Solde total et mouvements du mois. Un appui ouvre les statistiques. */
export const BalanceSummary = ({ balance, movements, onPress }: Props) => {
  const { spoken } = useMoney();
  const month = monthName(new Date());
  // « en août », « en octobre » : le nom du mois suit toujours « en »
  const received = `Reçu en ${month}`;
  const spent = `Dépensé en ${month}`;
  return (
    <Press
      onPress={onPress}
      accessibilityLabel={[
        `Solde total, ${spoken(balance)}`,
        movements && `${received}, ${spoken(movements.income)}`,
        movements && `${spent}, ${spoken(movements.expense)}`,
      ]
        .filter(Boolean)
        .join('. ')}
      accessibilityHint="Ouvre les statistiques"
      style={styles.summary}
    >
      <View style={styles.label}>
        <Txt type="small" color="textSecondary">
          Solde total
        </Txt>
        <Icon name="chevron-forward" size={20} color="textSecondary" />
      </View>
      <Amount value={balance} type="amountLarge" color={balance < 0 ? 'danger' : 'text'} />
      {movements && (
        <View style={styles.columns}>
          <View style={styles.column}>
            <Txt type="small" color="textSecondary">
              {received}
            </Txt>
            <Amount value={movements.income} signed color={movements.income > 0 ? 'income' : 'text'} />
          </View>
          <View style={styles.column}>
            <Txt type="small" color="textSecondary">
              {spent}
            </Txt>
            <Amount value={-movements.expense} signed />
          </View>
        </View>
      )}
    </Press>
  );
};

export const BalanceSkeleton = () => (
  <View style={styles.skeleton}>
    <Skeleton width={80} />
    <Skeleton width={240} height={40} />
    <View style={styles.columns}>
      <View style={styles.column}>
        <Skeleton width="80%" height={40} />
      </View>
      <View style={styles.column}>
        <Skeleton width="80%" height={40} />
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  summary: { gap: 4 },
  label: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  columns: { flexDirection: 'row', gap: 16, paddingTop: 12 },
  column: { flex: 1, minWidth: 0, justifyContent: 'flex-end' },
  skeleton: { gap: 12 },
});
