import { useState } from 'react';
import { ConsentSection } from '../components/data/ConsentSection';
import { ExportSheet } from '../components/data/ExportSheet';
import { LegalSection } from '../components/data/LegalSection';
import type { StackProps } from '../navigation/types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Header } from '../ui/Header';
import { Body, Screen, Section } from '../ui/Screen';
import { SettingRow } from '../ui/SettingRow';
import { useToast } from '../ui/Toast';

export const PrivacyDataScreen = ({ navigation }: StackProps<'PrivacyData'>) => {
  const { showToast } = useToast();
  const [exporting, setExporting] = useState(false);

  return (
    <Screen>
      <Header title="Confidentialité et données" wrap onBack={() => navigation.goBack()} />
      <Body form>
        <ConsentSection
          onExplain={(kind) => navigation.navigate(kind === 'sms' ? 'SmsImport' : 'CoachConsent')}
        />
        <Section title="Mes données">
          <Card>
            <SettingRow icon="download" label="Exporter mes données" onPress={() => setExporting(true)} />
          </Card>
        </Section>
        <LegalSection />
        <Button
          label="Supprimer mon compte"
          variant="danger"
          onPress={() => navigation.navigate('DeleteAccount')}
        />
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
