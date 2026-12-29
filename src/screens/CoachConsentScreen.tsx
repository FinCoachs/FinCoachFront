import { useEffect, useRef, useState } from 'react';
import { AI_PROVIDER } from '../constants/legal';
import { useConsents } from '../context/ConsentContext';
import type { StackProps } from '../navigation/types';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { Header } from '../ui/Header';
import { PointList } from '../ui/PointList';
import { Body, Footer, Screen } from '../ui/Screen';
import { Txt } from '../ui/Txt';

/** Accord demandé une seule fois, avant le premier message au coach. */
export const CoachConsentScreen = ({ navigation }: StackProps<'CoachConsent'>) => {
  const { consents, give, withdraw } = useConsents();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const asked = useRef(!consents.coach);

  // Quitter l'écran sans répondre vaut « Non merci » : la question ne revient pas toute seule
  useEffect(
    () =>
      navigation.addListener('beforeRemove', () => {
        if (asked.current) withdraw('coach').catch((e) => logError('consent', e));
        asked.current = false;
      }),
    [navigation, withdraw],
  );

  const activate = async () => {
    setSaving(true);
    setError('');
    try {
      await give('coach');
      asked.current = false;
      navigation.goBack();
    } catch (e) {
      logError('consent', e);
      setError(getErrorMessage(e, 'Le service ne répond pas. Réessayez dans un instant.'));
      setSaving(false);
    }
  };

  return (
    <Screen
      footer={
        <Footer raised>
          <Button label="Activer le coach" onPress={activate} loading={saving} />
          <Button label="Non merci" variant="text" onPress={() => navigation.goBack()} disabled={saving} />
        </Footer>
      }
    >
      <Header title="Activer le coach" close onBack={() => navigation.goBack()} />
      <Banner variant="error" text={error} />
      <Body form>
        <Txt>
          Pour répondre avec vos chiffres, le coach a besoin de lire vos données. Voici ce que cela veut dire.
        </Txt>
        <PointList
          points={[
            {
              icon: 'document-text',
              color: 'income',
              title: 'Ce qui est transmis',
              text: 'Vos soldes, vos opérations et votre profil financier.',
            },
            { icon: 'send', color: 'transfer', title: 'À qui', text: AI_PROVIDER },
            {
              icon: 'bulb',
              color: 'warning',
              title: 'Dans quel but',
              text: 'Répondre à vos questions et préparer vos conseils.',
            },
            {
              icon: 'refresh',
              title: 'Changer d’avis',
              text: 'À tout moment, dans Profil, Confidentialité et données. L’envoi s’arrête aussitôt.',
            },
          ]}
        />
        <Txt type="small" color="textSecondary">
          Le coach ne crée ni ne modifie aucune opération.
        </Txt>
      </Body>
    </Screen>
  );
};
