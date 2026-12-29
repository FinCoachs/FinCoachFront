import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { useLock } from '../../context/LockContext';
import { useCodeChange } from '../../hooks/useCodeChange';
import { askBiometrics, getBiometrics } from '../../services/deviceSecurity';
import { Card, Rows } from '../../ui/Card';
import { Note } from '../../ui/Note';
import { Section } from '../../ui/Screen';
import { SettingRow } from '../../ui/SettingRow';
import { DELAYS } from '../../utils/lock';
import { CodeSheet } from './CodeSheet';
import { DelaySheet } from './DelaySheet';

/** Code demandé à l'ouverture, avec l'empreinte ou le visage et le délai. */
export const LockSection = () => {
  const { lock, updateLock } = useLock();
  const change = useCodeChange();
  const [choosing, setChoosing] = useState(false);
  const [sensor, setSensor] = useState(false);

  useEffect(() => {
    getBiometrics().then((kind) => setSensor(!!kind));
  }, []);

  const toggleBiometrics = async () => {
    // Un essai avant d'activer : le capteur doit reconnaître la personne qui le demande
    if (lock?.biometrics || (await askBiometrics()) === 'accepted') {
      updateLock({ biometrics: !lock?.biometrics });
    }
  };

  return (
    <Section title="Verrouillage">
      <Card>
        <Rows>
          <SettingRow
            icon="lock-closed"
            label="Code de verrouillage"
            detail="Demandé à l’ouverture"
            on={!!lock}
            onPress={() => change.start(lock ? 'remove' : 'activate')}
            disabled={lock === undefined}
          />
          {lock && (
            <SettingRow icon="create" label="Changer le code" onPress={() => change.start('change')} />
          )}
          {lock && (
            <SettingRow
              icon="finger-print"
              label="Empreinte ou visage"
              detail={sensor ? undefined : 'Aucun n’est enregistré sur ce téléphone.'}
              on={sensor && lock.biometrics}
              onPress={toggleBiometrics}
              disabled={!sensor}
            />
          )}
          {lock && (
            <SettingRow
              icon="time"
              label="Délai"
              value={DELAYS.find((d) => d.ms === lock.delayMs)?.label}
              onPress={() => setChoosing(true)}
            />
          )}
        </Rows>
      </Card>
      {lock && Platform.OS === 'android' && (
        <Note>Tant que le code est activé, Android bloque aussi les captures d’écran.</Note>
      )}
      <CodeSheet change={change} />
      <DelaySheet
        visible={choosing}
        delayMs={lock?.delayMs ?? 0}
        onChange={(delayMs) => updateLock({ delayMs })}
        onClose={() => setChoosing(false)}
      />
    </Section>
  );
};
