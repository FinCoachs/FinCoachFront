import { StyleSheet, View } from 'react-native';
import type { Account, Id } from '../../types';
import { AccountRow } from '../../ui/AccountRow';
import { Button } from '../../ui/Button';
import { Rows } from '../../ui/Card';
import { Sheet } from '../../ui/Sheet';

type Props = {
  visible: boolean;
  accounts: Account[];
  selectedId?: Id | null;
  onChange: (id: Id) => void;
  onCreate: () => void;
  onClose: () => void;
};

/** Panneau « Choisir un compte ». */
export const AccountSheet = ({ visible, accounts, selectedId, onChange, onCreate, onClose }: Props) => (
  <Sheet visible={visible} title="Choisir un compte" onClose={onClose}>
    <Rows>
      {accounts.map((account) => (
        <AccountRow
          key={account.id}
          account={account}
          choice
          selected={account.id === selectedId}
          onPress={() => {
            onChange(account.id);
            onClose();
          }}
        />
      ))}
    </Rows>
    <View style={styles.add}>
      <Button
        label="Ajouter un compte"
        variant="outline"
        icon="add"
        onPress={() => {
          onClose();
          onCreate();
        }}
      />
    </View>
  </Sheet>
);

const styles = StyleSheet.create({ add: { paddingTop: 8 } });
