import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useDevices } from '../../hooks/useDevices';
import type { ApiDevice } from '../../services/resources';
import { Banner } from '../../ui/Banner';
import { Button } from '../../ui/Button';
import { Card, Rows } from '../../ui/Card';
import { ConfirmSheet } from '../../ui/ConfirmSheet';
import { Icon } from '../../ui/Icon';
import { Note } from '../../ui/Note';
import { Section } from '../../ui/Screen';
import { ListSkeleton } from '../../ui/Skeleton';
import { TextButton } from '../../ui/TextButton';
import { Txt } from '../../ui/Txt';
import { activityLabel } from '../../utils/date';
import { plural } from '../../utils/format';

/** Un appareil à déconnecter, ou tous les autres. */
type Target = ApiDevice | 'others';

const DeviceRow = ({ device, onDisconnect }: { device: ApiDevice; onDisconnect: () => void }) => (
  <View style={styles.row}>
    <Icon name="phone-portrait" color="textSecondary" />
    <View style={styles.text}>
      <Txt>{device.nom}</Txt>
      <Txt type="small" color="textSecondary">
        {device.actuel ? 'Cet appareil, actif maintenant' : activityLabel(device.actif_le)}
      </Txt>
    </View>
    {!device.actuel && (
      <TextButton
        label="Déconnecter"
        accessibilityLabel={`Déconnecter ${device.nom}`}
        onPress={onDisconnect}
        flush
      />
    )}
  </View>
);

export const DevicesSection = () => {
  const { devices, alone, loadError, load, error, clearError, busy, disconnect } = useDevices();
  const [target, setTarget] = useState<Target | null>(null);
  // Garde le texte affiché pendant que le panneau redescend
  const [shown, setShown] = useState<Target>('others');
  if (target && target !== shown) setShown(target);

  const others = devices?.filter((d) => !d.actuel).length ?? 0;
  const close = () => {
    setTarget(null);
    clearError();
  };

  return (
    <Section title="Appareils connectés">
      {loadError ? (
        <Banner variant="error" text={loadError} action="Réessayer" onAction={load} />
      ) : !devices ? (
        <ListSkeleton count={2} />
      ) : (
        <Card>
          <Rows>
            {devices.map((device) => (
              <DeviceRow key={device.id} device={device} onDisconnect={() => setTarget(device)} />
            ))}
          </Rows>
        </Card>
      )}
      {alone && (
        <Note>
          Le serveur ne liste pas encore vos autres appareils. Changer de mot de passe les déconnecte tous.
        </Note>
      )}
      {others > 1 && (
        <Button label="Déconnecter tous les autres" variant="outline" onPress={() => setTarget('others')} />
      )}
      <ConfirmSheet
        visible={target !== null}
        title={
          shown === 'others' ? `Déconnecter ${plural(others, 'appareil')} ?` : 'Déconnecter cet appareil ?'
        }
        text={
          shown === 'others'
            ? 'Seul ce téléphone restera connecté à votre compte.'
            : `${shown.nom} devra se reconnecter pour ouvrir votre compte.`
        }
        keep="Annuler"
        onKeep={close}
        confirm="Déconnecter"
        onConfirm={async () => {
          if (await disconnect(target === 'others' ? undefined : target?.id)) close();
        }}
        busy={busy}
        error={error}
      />
    </Section>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, minHeight: 72 },
  text: { flexGrow: 1, flexShrink: 1, flexBasis: 140, paddingVertical: 8 },
});
