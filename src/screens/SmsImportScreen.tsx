import { usePreventRemove } from '@react-navigation/native';
import { AppHeader, Screen } from '../components';
import { ConsentStep, ErrorStep, ResultStep, WaitingStep } from '../components/sms/ImportStatus';
import { ReviewStep } from '../components/sms/ReviewStep';
import { SelectStep } from '../components/sms/SelectStep';
import { IMPORT_STEP, useSmsImport } from '../hooks/useSmsImport';
import type { StackProps } from '../navigation/types';

export const SmsImportScreen = ({ navigation }: StackProps<'SmsImport'>) => {
  const importer = useSmsImport();
  const { step, setStep, error, progress, result, retry, acceptAndRead } = importer;

  const close = () => navigation.goBack();
  const showSelect = () => setStep(IMPORT_STEP.SELECT);

  // Le retour ramène de la vérification à la sélection, et ne fait rien pendant l'import
  const isReview = step === IMPORT_STEP.REVIEW;
  usePreventRemove(isReview || step === IMPORT_STEP.IMPORTING, () => {
    if (isReview) showSelect();
  });

  return (
    <Screen edges={['top', 'bottom']}>
      <AppHeader
        title="Import SMS"
        subtitle={isReview ? "Vérifiez avant d'importer" : undefined}
        backIcon={isReview ? 'chevron-back' : 'close'}
        onBack={step === IMPORT_STEP.IMPORTING ? undefined : close}
      />
      {step === IMPORT_STEP.CONSENT && <ConsentStep onAccept={acceptAndRead} onDecline={close} />}
      {step === IMPORT_STEP.READING && <WaitingStep title="Analyse de vos SMS…" />}
      {step === IMPORT_STEP.ERROR && <ErrorStep message={error} onRetry={retry} />}
      {step === IMPORT_STEP.SELECT && (
        <SelectStep importer={importer} onContinue={() => setStep(IMPORT_STEP.REVIEW)} />
      )}
      {isReview && <ReviewStep importer={importer} />}
      {step === IMPORT_STEP.IMPORTING && <WaitingStep title="Import en cours…" progress={progress} />}
      {step === IMPORT_STEP.RESULT && result && (
        <ResultStep result={result} onRetry={showSelect} onClose={close} />
      )}
    </Screen>
  );
};
