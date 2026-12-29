import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from './Button';
import { Sheet } from './Sheet';
import { Txt } from './Txt';

type Props = {
  visible: boolean;
  title: string;
  text?: ReactNode;
  /** Action qui ne change rien, proposée en premier. */
  keep: string;
  onKeep: () => void;
  confirm: string;
  onConfirm: () => void;
  /** Met en avant l'action qui ne change rien : « Continuer la saisie ». */
  keepFirst?: boolean;
  busy?: boolean;
  error?: string;
  children?: ReactNode;
};

/** Demande de confirmation avant une action qu'on ne peut pas annuler. */
export const ConfirmSheet = ({
  visible,
  title,
  text,
  keep,
  onKeep,
  confirm,
  onConfirm,
  keepFirst = false,
  busy = false,
  error,
  children,
}: Props) => (
  <Sheet visible={visible} title={title} onClose={onKeep} closable={false}>
    {!!text && <Txt color="textSecondary">{text}</Txt>}
    {children}
    {!!error && (
      <Txt type="small" color="danger" accessibilityLiveRegion="polite" style={styles.error}>
        {error}
      </Txt>
    )}
    <View style={styles.buttons}>
      <Button label={keep} variant={keepFirst ? 'primary' : 'outline'} onPress={onKeep} disabled={busy} />
      <Button label={confirm} variant="danger" onPress={onConfirm} loading={busy} />
    </View>
  </Sheet>
);

const styles = StyleSheet.create({
  buttons: { gap: 8, paddingTop: 24 },
  error: { paddingTop: 12 },
});
