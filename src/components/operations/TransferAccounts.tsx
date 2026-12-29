import { StyleSheet, View } from 'react-native';
import { RADIUS } from '../../constants/theme';
import { useMoney } from '../../context/PrivacyContext';
import { useTheme } from '../../context/ThemeContext';
import type { Account } from '../../types';
import { Card, Rows } from '../../ui/Card';
import { Icon } from '../../ui/Icon';
import { IconButton } from '../../ui/IconButton';
import { OperatorBadge } from '../../ui/OperatorBadge';
import { Press } from '../../ui/Press';
import { Txt } from '../../ui/Txt';

type SideProps = {
  label: 'De' | 'Vers';
  account?: Account;
  balance: number;
  after: boolean;
  onPress: () => void;
};

const Side = ({ label, account, balance, after, onPress }: SideProps) => {
  const { money, spoken } = useMoney();
  const title = after ? 'Solde après' : 'Solde';
  return (
    <Press
      onPress={onPress}
      accessibilityLabel={
        account ? `${label} : ${account.name}. ${title} : ${spoken(balance)}` : `${label} : choisir un compte`
      }
      style={styles.side}
    >
      {account && <OperatorBadge name={account.name} tint={account.tint} size={40} />}
      <View style={styles.text}>
        <Txt type="small" color="textSecondary">
          {label}
        </Txt>
        <Txt type="bodyStrong" color={account ? 'text' : 'placeholder'} clip>
          {account?.name ?? 'Choisir un compte'}
        </Txt>
        {account && (
          <Txt type="small" color={balance < 0 ? 'danger' : 'textSecondary'} tabular>
            {`${title}\u00a0: ${money(balance)}`}
          </Txt>
        )}
      </View>
    </Press>
  );
};

type Props = {
  from?: Account;
  to?: Account;
  /** Soldes une fois le transfert enregistré, ou soldes actuels sans montant. */
  balances: { from: number; to: number };
  after: boolean;
  /** Même compte des deux côtés. */
  same: boolean;
  /** Le compte de départ passe sous zéro. */
  short: boolean;
  onPick: (side: 'from' | 'to') => void;
  onSwap: () => void;
};

/** Compte de départ, compte d'arrivée, et le bouton qui les inverse. */
export const TransferAccounts = ({ from, to, balances, after, same, short, onPick, onSwap }: Props) => {
  const { colors } = useTheme();
  const message = same
    ? 'Choisissez deux comptes différents.'
    : short && from
      ? `Le solde de ${from.name} ne suffit pas. Vous pouvez enregistrer quand même.`
      : null;
  const color = same ? 'danger' : 'warning';
  return (
    <View style={styles.block}>
      <Card style={same && { boxShadow: `inset 0 0 0 2px ${colors.danger}` }}>
        <Rows>
          <Side
            label="De"
            account={from}
            balance={balances.from}
            after={after}
            onPress={() => onPick('from')}
          />
          <Side label="Vers" account={to} balance={balances.to} after={after} onPress={() => onPick('to')} />
        </Rows>
        <View style={[styles.swap, { backgroundColor: colors.surfaceHigh }]}>
          <IconButton icon="swap-vertical" label="Inverser les deux comptes" onPress={onSwap} />
        </View>
      </Card>
      {message && (
        <View style={styles.message} accessibilityLiveRegion="polite">
          <Icon name={same ? 'alert-circle' : 'warning'} size={20} color={color} />
          <Txt type="small" color={color} style={styles.text}>
            {message}
          </Txt>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  block: { gap: 8 },
  side: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 96,
    paddingVertical: 12,
    paddingRight: 56,
  },
  text: { flex: 1, minWidth: 0 },
  // À cheval sur le trait qui sépare les deux comptes
  swap: { position: 'absolute', right: 8, top: '50%', marginTop: -24, borderRadius: RADIUS.field },
  message: { flexDirection: 'row', gap: 8 },
});
