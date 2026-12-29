import { StyleSheet, View } from 'react-native';
import { useMoney } from '../../context/PrivacyContext';
import type { Category } from '../../types';
import { CategoryIcon } from '../../ui/CategoryIcon';
import { Press } from '../../ui/Press';
import { TextButton } from '../../ui/TextButton';
import { Txt } from '../../ui/Txt';

type Props = {
  category: Category;
  /** Dépensé ou reçu pendant le mois affiché. */
  total: number;
  onPress: () => void;
  /** Absent quand la catégorie ne peut pas recevoir de plafond. */
  onSetLimit?: () => void;
};

/** Catégorie sans plafond, avec son total du mois. */
export const CategoryRow = ({ category, total, onPress, onSetLimit }: Props) => {
  const { money, spoken } = useMoney();
  const { libelle, icon, tint } = category;
  return (
    <View style={styles.row}>
      <Press onPress={onPress} accessibilityLabel={`${libelle}, ${spoken(total)}`} style={styles.main}>
        <CategoryIcon icon={icon} tint={tint} />
        <View style={styles.text}>
          <Txt>{libelle}</Txt>
          <Txt type="small" color="textSecondary">
            {money(total)}
          </Txt>
        </View>
      </Press>
      {onSetLimit && (
        <TextButton
          label="Fixer un plafond"
          flush
          accessibilityLabel={`Fixer un plafond pour ${libelle}`}
          onPress={onSetLimit}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  // Avec une grande police, l'action passe sous le nom
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8, minHeight: 72 },
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 140,
    minHeight: 72,
    gap: 12,
    paddingVertical: 8,
  },
  text: { flex: 1, minWidth: 0 },
});
