import { StyleSheet, View } from 'react-native';
import type { useCodeStep } from '../../hooks/useCodeStep';
import { CodeField } from '../../ui/CodeField';
import { Icon } from '../../ui/Icon';
import { TextButton } from '../../ui/TextButton';
import { Txt } from '../../ui/Txt';

type Props = {
  step: ReturnType<typeof useCodeStep>;
  /** Code accepté : le dit à la place des actions. */
  done?: string;
  onChangeAddress: () => void;
};

/** Code reçu par e-mail, avec ce qu'on peut faire s'il n'arrive pas. */
export const CodeStep = ({ step, done, onChangeAddress }: Props) => (
  <View style={styles.step}>
    <CodeField
      value={step.code}
      onChange={step.write}
      error={step.error}
      disabled={step.checking || !!done}
      autoFocus
    />
    {done ? (
      <View style={styles.done} accessibilityLiveRegion="polite">
        <Icon name="checkmark-circle" color="income" />
        <Txt type="bodyStrong">{done}</Txt>
      </View>
    ) : step.checking ? (
      <Txt type="small" color="textSecondary" accessibilityLiveRegion="polite" style={styles.status}>
        Vérification du code…
      </Txt>
    ) : (
      <View style={styles.actions}>
        {step.wait > 0 ? (
          <Txt type="small" color="textSecondary" tabular style={styles.line}>
            Renvoyer le code dans {step.wait}
            {'\u00a0'}s
          </Txt>
        ) : (
          <TextButton label="Renvoyer le code" onPress={step.resend} disabled={step.sending} />
        )}
        <TextButton label="Modifier l’adresse" onPress={onChangeAddress} />
      </View>
    )}
  </View>
);

const styles = StyleSheet.create({
  step: { gap: 16 },
  // Le texte des boutons s'aligne sur les cases du code
  actions: { alignItems: 'flex-start', marginLeft: -12 },
  done: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48 },
  status: { minHeight: 48, paddingVertical: 14 },
  line: { minHeight: 48, paddingVertical: 14, paddingHorizontal: 12 },
});
