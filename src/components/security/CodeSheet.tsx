import { StyleSheet, View } from 'react-native';
import { useLock } from '../../context/LockContext';
import { useCodeCheck } from '../../hooks/useCodeCheck';
import type { useCodeChange } from '../../hooks/useCodeChange';
import { CodeField } from '../../ui/CodeField';
import { NumPad } from '../../ui/NumPad';
import { Sheet } from '../../ui/Sheet';
import { TextButton } from '../../ui/TextButton';
import { Txt } from '../../ui/Txt';
import type { Lock } from '../../utils/lock';
import { PasswordSheet } from '../profile/PasswordSheet';

type Change = ReturnType<typeof useCodeChange>;

/** Panneaux qui activent, changent ou retirent le code de verrouillage. */
export const CodeSheet = ({ change }: { change: Change }) => {
  const { lock } = useLock();
  const { step } = change;
  return (
    <>
      <PasswordSheet
        visible={step === 'password'}
        title="Confirmez votre identité"
        text={change.hint}
        action="Continuer"
        saving={change.saving}
        error={change.error}
        onType={change.clearError}
        onSubmit={change.checkPassword}
        onClose={change.close}
      />
      <Sheet
        visible={step !== null && step !== 'password'}
        title={change.title ?? 'Code de verrouillage'}
        onClose={change.close}
      >
        {step === 'current' && lock ? (
          <CurrentCode lock={lock} change={change} />
        ) : (
          <CodePad
            hint={change.hint}
            code={change.code}
            error={change.error}
            onKey={change.pressKey}
            label={change.title ?? undefined}
          />
        )}
      </Sheet>
    </>
  );
};

const CurrentCode = ({ lock, change }: { lock: Lock; change: Change }) => {
  const check = useCodeCheck(lock, change.onIdentified);
  return (
    <>
      <CodePad
        hint={check.blockedText || change.hint}
        code={check.code}
        error={check.error}
        onKey={check.pressKey}
        disabled={check.blocked}
        label="Code actuel"
      />
      {change.usePassword && (
        <View style={styles.other}>
          <TextButton label="Utiliser mon mot de passe" onPress={change.usePassword} />
        </View>
      )}
    </>
  );
};

type PadProps = {
  hint: string;
  code: string;
  error: string | null;
  onKey: (key: string) => void;
  disabled?: boolean;
  label?: string;
};

const CodePad = ({ hint, code, error, onKey, disabled, label }: PadProps) => (
  <View style={styles.pad}>
    <Txt type="small" color="textSecondary" tabular accessibilityLiveRegion="polite">
      {hint}
    </Txt>
    <View style={styles.code}>
      <CodeField value={code} error={error} disabled={disabled} label={label} masked />
    </View>
    <NumPad onKey={onKey} extra="none" disabled={disabled} />
  </View>
);

const styles = StyleSheet.create({
  pad: { gap: 16 },
  // La place de l'erreur est réservée : le pavé ne bouge pas sous le doigt
  code: { minHeight: 96 },
  other: { alignItems: 'center', paddingTop: 16 },
});
