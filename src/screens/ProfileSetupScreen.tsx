import { useCallback } from 'react';
import { BackHandler } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { STEPS, StepHeader } from '../components/onboarding/StepHeader';
import { StepIntro } from '../components/onboarding/StepIntro';
import { MAX_STATUS, OTHER } from '../constants/financialProfile';
import { useFinishOnboarding } from '../hooks/useFinishOnboarding';
import { useProfileQuestions } from '../hooks/useProfileQuestions';
import type { StackProps } from '../navigation/types';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { Card, Rows } from '../ui/Card';
import { ChoiceRow } from '../ui/ChoiceRow';
import { Field } from '../ui/Field';
import { Body, Footer, Screen } from '../ui/Screen';
import { SlideIn } from '../ui/SlideIn';
import { StepBar } from '../ui/StepBar';

export const ProfileSetupScreen = ({ navigation }: StackProps<'ProfileSetup'>) => {
  const { finish, ...ending } = useFinishOnboarding();
  const form = useProfileQuestions(() => navigation.navigate('StartAccounts'));
  const { question, answer, previous } = form;
  const free = answer === OTHER;
  const busy = form.saving || ending.busy;

  const skipAll = async () => {
    if (await form.save()) finish();
  };

  // La touche retour d'Android revient à la question d'avant
  useFocusEffect(
    useCallback(() => {
      if (!previous) return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        previous();
        return true;
      });
      return () => sub.remove();
    }, [previous]),
  );

  return (
    <Screen
      footer={
        <Footer>
          {free && <Button label="Continuer" onPress={form.next} disabled={!form.status.trim()} />}
          <Button label="Passer" onPress={form.skip} variant="text" disabled={busy} loading={busy} />
        </Footer>
      }
    >
      <StepHeader onBack={previous} onSkipAll={skipAll} busy={busy} />
      <Banner variant="error" text={form.error || ending.error} />
      <Body form>
        <StepBar step={form.step} total={STEPS} />
        <SlideIn key={question.key} back={form.back} style={{ gap: 24 }}>
          <StepIntro title={question.title} text={question.why} />
          <Card>
            <Rows>
              {question.choices.map(({ id, label }) => (
                <ChoiceRow
                  key={id}
                  label={label}
                  selected={answer === id}
                  onPress={() => form.choose(id)}
                  disabled={busy}
                />
              ))}
            </Rows>
          </Card>
          {free && (
            <Field
              label="Précisez votre situation"
              placeholder="Par exemple : retraitée"
              value={form.status}
              onChangeText={form.setStatus}
              help={`${form.status.length} sur ${MAX_STATUS} caractères`}
              maxLength={MAX_STATUS}
              autoCapitalize="sentences"
              autoFocus
              returnKeyType="done"
            />
          )}
        </SlideIn>
      </Body>
    </Screen>
  );
};
