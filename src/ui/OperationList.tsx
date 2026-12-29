import { StyleSheet, View } from 'react-native';
import { useCategories } from '../context/CategoriesContext';
import type { Transaction } from '../types';
import type { DaySection } from '../utils/transactions';
import { Amount } from './Amount';
import { Card, Rows } from './Card';
import { OperationRow } from './OperationRow';
import { Txt } from './Txt';

type HeadProps = { section: DaySection; totals?: boolean };

/** Titre d'un jour, avec son total si on le demande. */
export const DayHead = ({ section, totals = false }: HeadProps) => (
  <View style={styles.head}>
    <Txt type="smallMedium" color="textSecondary" accessibilityRole="header">
      {section.title}
    </Txt>
    {totals && <Amount value={section.total} type="smallMedium" color="textSecondary" signed align="right" />}
  </View>
);

type Props = { sections: DaySection[]; onOpen: (tx: Transaction) => void; totals?: boolean };

/** Quelques opérations groupées par jour, dans une carte. Pour une longue liste, voir l'écran Opérations. */
export const OperationList = ({ sections, onOpen, totals = false }: Props) => {
  const { styleOf } = useCategories();
  return (
    <Card>
      {sections.map((section) => (
        <View key={section.key} style={styles.day}>
          <DayHead section={section} totals={totals} />
          <Rows>
            {section.data.map((tx) => (
              <OperationRow key={tx.id} tx={tx} style={styleOf(tx.categorie_id)} onPress={() => onOpen(tx)} />
            ))}
          </Rows>
        </View>
      ))}
    </Card>
  );
};

const styles = StyleSheet.create({
  day: { paddingTop: 16 },
  head: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
});
