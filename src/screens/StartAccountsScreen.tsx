import { StyleSheet, View } from 'react-native';
import { STEPS, StepHeader } from '../components/onboarding/StepHeader';
import { StepIntro } from '../components/onboarding/StepIntro';
import { useFinishOnboarding } from '../hooks/useFinishOnboarding';
import { useStartAccounts } from '../hooks/useStartAccounts';
import type { StackProps } from '../navigation/types';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { OperatorTile } from '../ui/OperatorTile';
import { Body, Footer, Screen } from '../ui/Screen';
import { StepBar } from '../ui/StepBar';
import { formatAmount } from '../utils/format';
import { OTHER_ACCOUNT } from '../utils/startAccounts';

export const StartAccountsScreen = ({ navigation }: StackProps<'StartAccounts'>) => {
  const { finish, ...ending } = useFinishOnboarding();
  const form = useStartAccounts(() => navigation.navigate('StartCategories'));
  const busy = form.busy || ending.busy;
  const waiting = form.empty || !form.ready;

  return (
    <Screen
      footer={
        <Footer raised>
          <Button
            label={form.retry ? 'Réessayer' : 'Continuer'}
            onPress={() => form.create(false)}
            loading={busy}
            disabled={waiting}
          />
          <Button
            label="Je ne connais pas mes soldes"
            onPress={() => form.create(true)}
            variant="text"
            disabled={busy || waiting}
          />
        </Footer>
      }
    >
      <StepHeader onBack={() => navigation.goBack()} onSkipAll={() => finish()} busy={busy} />
      <Banner variant="error" text={form.error || ending.error} />
      <Body form>
        <StepBar step={5} total={STEPS} />
        <StepIntro title="Vos comptes" text="Cochez ceux que vous utilisez, puis indiquez leur solde." />
        <View style={styles.grid}>
          {form.tiles.map(({ id, type: _type, ...tile }) => (
            <OperatorTile key={id} {...tile} disabled={busy} onPress={() => form.toggle(id)} />
          ))}
        </View>
        {form.fields.map(({ id, label, balance, error }) => (
          <View key={id} style={styles.account}>
            {id === OTHER_ACCOUNT.id && (
              <Field
                label="Nom du compte"
                placeholder="Par exemple : tontine"
                value={form.otherName}
                onChangeText={form.setOtherName}
                error={form.nameError}
                maxLength={30}
                autoCapitalize="sentences"
                disabled={busy}
              />
            )}
            <Field
              label={label}
              placeholder="0"
              value={balance && formatAmount(Number(balance))}
              onChangeText={(text) => form.write(id, text)}
              error={error}
              keyboardType="number-pad"
              suffix="FCFA"
              disabled={busy}
            />
          </View>
        ))}
      </Body>
    </Screen>
  );
};

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  account: { gap: 16 },
});
