import { StyleSheet, View } from 'react-native';
import { Amount } from '../../ui/Amount';
import { Skeleton } from '../../ui/Skeleton';
import { Txt } from '../../ui/Txt';

type Props = { income: number; expense: number };

/** Différence, revenus et dépenses de la période, hors transferts et corrections. */
export const PeriodSummary = ({ income, expense }: Props) => (
  <View>
    <Txt type="small" color="textSecondary">
      Différence
    </Txt>
    <Amount value={income - expense} type="amount" signed={income !== expense} />
    <View style={styles.row}>
      <View style={styles.half}>
        <Txt type="small" color="textSecondary">
          Revenus
        </Txt>
        <Amount value={income} signed={income > 0} color={income > 0 ? 'income' : 'text'} />
      </View>
      <View style={styles.half}>
        <Txt type="small" color="textSecondary">
          Dépenses
        </Txt>
        <Amount value={-expense} signed={expense > 0} />
      </View>
    </View>
  </View>
);

export const PeriodSummarySkeleton = () => (
  <View style={styles.skeleton}>
    <Skeleton width={96} height={16} />
    <Skeleton width={200} height={32} />
    <View style={styles.row}>
      <View style={styles.half}>
        <Skeleton width="80%" height={40} />
      </View>
      <View style={styles.half}>
        <Skeleton width="80%" height={40} />
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 16, paddingTop: 12 },
  half: { flex: 1, minWidth: 0 },
  skeleton: { gap: 12 },
});
