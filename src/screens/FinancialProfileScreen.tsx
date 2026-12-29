import { useState } from 'react';
import { AnswerSheet } from '../components/profile/AnswerSheet';
import { PROFILE_QUESTIONS, type ProfileQuestion } from '../constants/financialProfile';
import { useFinancialProfile } from '../hooks/useFinancialProfile';
import type { StackProps } from '../navigation/types';
import { Button } from '../ui/Button';
import { Card, Rows } from '../ui/Card';
import { ConfirmSheet } from '../ui/ConfirmSheet';
import { Header } from '../ui/Header';
import { Body, Screen } from '../ui/Screen';
import { SettingRow } from '../ui/SettingRow';
import { Txt } from '../ui/Txt';
import { answerLabel } from '../utils/financialProfile';
import { plural } from '../utils/format';

export const FinancialProfileScreen = ({ navigation }: StackProps<'FinancialProfile'>) => {
  const { profile, count, saving, error, clearError, answer, clear } = useFinancialProfile();
  const [asked, setAsked] = useState<ProfileQuestion | null>(null);
  const [clearing, setClearing] = useState(false);

  const close = () => {
    setAsked(null);
    setClearing(false);
    clearError();
  };

  return (
    <Screen>
      <Header title="Mon profil financier" onBack={() => navigation.goBack()} />
      <Body form>
        <Txt color="textSecondary">Ces réponses servent uniquement à adapter les conseils du coach.</Txt>
        <Card>
          <Rows>
            {PROFILE_QUESTIONS.map((question) => (
              <SettingRow
                key={question.key}
                icon={question.icon}
                label={question.title}
                detail={answerLabel(question, profile[question.key]) ?? 'Non renseigné'}
                onPress={() => setAsked(question)}
              />
            ))}
          </Rows>
        </Card>
        <Button
          label="Effacer mes réponses"
          variant="danger"
          onPress={() => setClearing(true)}
          disabled={!count}
        />
      </Body>
      <AnswerSheet
        question={asked}
        answer={asked && profile[asked.key]}
        saving={saving}
        error={error}
        onAnswer={async (value) => {
          if (asked && (await answer(asked.key, value))) close();
        }}
        onClose={close}
      />
      <ConfirmSheet
        visible={clearing}
        title="Effacer mes réponses ?"
        text={`Le coach ne tiendra plus compte de vos ${count > 1 ? plural(count, 'réponse') : 'réponses'}. Vous pourrez répondre à nouveau à tout moment.`}
        keep="Garder mes réponses"
        onKeep={close}
        keepFirst
        confirm="Effacer"
        onConfirm={async () => {
          if (await clear()) close();
        }}
        busy={saving}
        error={error}
      />
    </Screen>
  );
};
