import { useState } from 'react';
import { useConsents } from '../../context/ConsentContext';
import { getErrorMessage } from '../../services/api';
import { logError } from '../../services/logger';
import { canReadSms } from '../../services/smsReader';
import { Card, Rows } from '../../ui/Card';
import { ConfirmSheet } from '../../ui/ConfirmSheet';
import type { Glyph } from '../../ui/Icon';
import { Section } from '../../ui/Screen';
import { SettingRow } from '../../ui/SettingRow';
import { useToast } from '../../ui/Toast';
import { type ConsentKind, consentLabel } from '../../utils/consents';

type Item = { kind: ConsentKind; icon: Glyph; label: string; stop: string; effect: string };

const SMS: Item = {
  kind: 'sms',
  icon: 'chatbox-ellipses',
  label: 'Lecture des SMS',
  stop: 'Arrêter la lecture des SMS ?',
  effect: 'Aucun nouveau SMS ne sera lu. Vos opérations déjà enregistrées restent.',
};
const COACH: Item = {
  kind: 'coach',
  icon: 'chatbubbles',
  label: 'Envoi des données au coach',
  stop: 'Arrêter l’envoi au coach ?',
  effect: 'Plus aucune donnée ne sera envoyée. Le coach ne répondra plus tant que vous ne l’autorisez pas.',
};

/** `onExplain` : jamais demandé, l'accord se donne là où son usage est expliqué. */
export const ConsentSection = ({ onExplain }: { onExplain: (kind: ConsentKind) => void }) => {
  const { consents, ready, give, withdraw } = useConsents();
  const { showToast } = useToast();
  const [asking, setAsking] = useState(false);
  const [item, setItem] = useState(COACH); // gardé pendant que le panneau redescend
  const [saving, setSaving] = useState(false);
  // iOS ne laisse aucune application lire les SMS
  const items = canReadSms || consents.sms ? [SMS, COACH] : [COACH];

  const allow = async (kind: ConsentKind) => {
    setSaving(true);
    try {
      await give(kind);
      showToast({ text: 'Autorisation accordée.' });
    } catch (e) {
      logError('consent', e);
      showToast({
        error: true,
        text: getErrorMessage(e, 'Le service ne répond pas. Réessayez dans un instant.'),
      });
    }
    setSaving(false);
  };

  const press = (pressed: Item) => {
    const consent = consents[pressed.kind];
    if (!consent) return onExplain(pressed.kind);
    if (!consent.granted) return allow(pressed.kind);
    setItem(pressed);
    setAsking(true);
  };

  const confirm = () => {
    setAsking(false);
    // Déjà appliqué sur le téléphone : sans réseau, le serveur l'apprendra au prochain lancement
    withdraw(item.kind).catch((e) => logError('consent', e));
    showToast({ text: 'Autorisation retirée.' });
  };

  return (
    <Section title="Consentements">
      <Card>
        <Rows>
          {items.map((row) => (
            <SettingRow
              key={row.kind}
              icon={row.icon}
              label={row.label}
              detail={consentLabel(consents[row.kind])}
              on={!!consents[row.kind]?.granted}
              disabled={!ready || saving}
              onPress={() => press(row)}
            />
          ))}
        </Rows>
      </Card>
      <ConfirmSheet
        visible={asking}
        title={item.stop}
        text={item.effect}
        keep="Garder l’autorisation"
        onKeep={() => setAsking(false)}
        keepFirst
        confirm="Retirer"
        onConfirm={confirm}
      />
    </Section>
  );
};
