import { useState } from 'react';
import { ExportSheet } from '../components/data/ExportSheet';
import { LossList } from '../components/data/LossList';
import { useUser } from '../context/AuthContext';
import { useDeletionLosses } from '../hooks/useDeletionLosses';
import type { StackProps } from '../navigation/types';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { Header } from '../ui/Header';
import { Body, Footer, Screen, Section } from '../ui/Screen';
import { useToast } from '../ui/Toast';
import { Txt } from '../ui/Txt';

/** Première étape : ce qui sera perdu, et de quoi en garder une copie. */
export const DeleteAccountScreen = ({ navigation }: StackProps<'DeleteAccount'>) => {
  // Le serveur actuel ne sait ni vérifier le mot de passe ni supprimer un compte
  const possible = useUser().hasPassword !== undefined;
  const { losses, loading } = useDeletionLosses();
  const { showToast } = useToast();
  const [exporting, setExporting] = useState(false);

  return (
    <Screen
      footer={
        <Footer raised>
          <Button
            label="Continuer"
            variant="danger"
            onPress={() => navigation.navigate('ConfirmDeletion')}
            disabled={!possible || loading}
          />
        </Footer>
      }
    >
      <Header title="Supprimer mon compte" wrap onBack={() => navigation.goBack()} />
      <Banner
        variant="warning"
        text={
          possible
            ? null
            : 'La suppression n’est pas encore possible depuis l’application. Votre compte et vos données restent en place.'
        }
      />
      <Body form>
        <Txt>
          Votre compte FinCoach et tout ce qu’il contient seront effacés. Cette action est définitive.
        </Txt>
        <Section title="Ce qui sera effacé">
          <LossList losses={losses} loading={loading} />
        </Section>
        <Section title="Avant de partir">
          <Txt color="textSecondary">
            Vos données ne pourront pas être retrouvées. Exportez-les si vous voulez en garder une copie.
          </Txt>
          <Button label="Exporter mes données" variant="outline" onPress={() => setExporting(true)} />
        </Section>
      </Body>
      <ExportSheet
        visible={exporting}
        onClose={() => setExporting(false)}
        onDone={(text) => {
          setExporting(false);
          showToast({ text });
        }}
      />
    </Screen>
  );
};
