import { StyleSheet, View } from 'react-native';
import { RADIUS } from '../constants/theme';
import { useMoney } from '../context/PrivacyContext';
import { useTheme } from '../context/ThemeContext';
import type { Account } from '../types';
import { Amount } from './Amount';
import { OperatorBadge } from './OperatorBadge';
import { Press } from './Press';
import { Txt } from './Txt';

type Props = { account: Account; onPress: () => void };

/** Carte d'un compte, dans une rangée qui défile. */
export const AccountCard = ({ account, onPress }: Props) => {
  const { colors } = useTheme();
  const { spoken } = useMoney();
  const { name, balance, tint } = account;
  return (
    <Press
      onPress={onPress}
      accessibilityLabel={`${name}, ${spoken(balance)}`}
      style={[styles.card, { backgroundColor: colors.card, boxShadow: colors.cardShadow }]}
    >
      <View style={styles.top}>
        <OperatorBadge name={name} tint={tint} />
        <Txt type="smallMedium" color="textSecondary" numberOfLines={1} style={styles.name}>
          {name}
        </Txt>
      </View>
      <Amount value={balance} color={balance < 0 ? 'danger' : 'text'} />
    </Press>
  );
};

const styles = StyleSheet.create({
  card: {
    minWidth: 148,
    maxWidth: 240,
    minHeight: 96,
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: RADIUS.card,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  // La largeur de la carte suit le montant : le nom s'y adapte et se tronque
  name: { flex: 1, width: 0 },
});
