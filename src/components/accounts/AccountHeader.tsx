import { useIsFocused } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GUTTER, TINTS } from '../../constants/theme';
import { TintedTheme } from '../../context/ThemeContext';
import type { Account } from '../../types';
import { Amount } from '../../ui/Amount';
import { Header } from '../../ui/Header';
import { Txt } from '../../ui/Txt';
import { maskNumber } from '../../utils/format';

type Props = { account: Account; onBack: () => void; children?: ReactNode };

/** En-tête à la couleur de l'opérateur, vive dans les deux thèmes : son texte reste sombre. */
export const AccountHeader = ({ account, onBack, children }: Props) => {
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const { name, kind, displayNumber, archived, balance, tint } = account;
  const details = [kind, displayNumber && maskNumber(displayNumber), archived && 'Archivé'];
  return (
    <TintedTheme>
      {focused && <StatusBar style="dark" />}
      <View style={[styles.header, { paddingTop: insets.top, backgroundColor: TINTS[tint].dark }]}>
        <Header title={name} onBack={onBack}>
          {children}
        </Header>
        <View style={styles.text}>
          <Txt type="small">{details.filter(Boolean).join(' · ')}</Txt>
          <Amount value={balance} type="amountLarge" />
        </View>
      </View>
    </TintedTheme>
  );
};

const styles = StyleSheet.create({
  header: { paddingBottom: 20 },
  text: { gap: 4, paddingHorizontal: GUTTER, paddingTop: 8 },
});
