import { useState } from 'react';
import { CategorySheet } from '../components/budgets/CategorySheet';
import { CategoryGroup } from '../components/onboarding/CategoryGroup';
import { STEPS, StepHeader } from '../components/onboarding/StepHeader';
import { StepIntro } from '../components/onboarding/StepIntro';
import { useFinishOnboarding } from '../hooks/useFinishOnboarding';
import { useStartCategories } from '../hooks/useStartCategories';
import type { StackProps } from '../navigation/types';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { Body, Footer, Screen } from '../ui/Screen';
import { StepBar } from '../ui/StepBar';

export const StartCategoriesScreen = ({ navigation }: StackProps<'StartCategories'>) => {
  const { finish, busy, error } = useFinishOnboarding();
  const form = useStartCategories();
  const [adding, setAdding] = useState(false);

  return (
    <Screen
      footer={
        <Footer raised>
          <Button
            label="Terminer"
            onPress={() => finish(form.chosen)}
            loading={busy}
            disabled={!form.valid || !form.ready}
          />
        </Footer>
      }
    >
      <StepHeader onBack={() => navigation.goBack()} onSkipAll={() => finish()} busy={busy} />
      <Banner variant="error" text={error} />
      <Body form>
        <StepBar step={6} total={STEPS} />
        <StepIntro
          title="Vos catégories"
          text="Décochez celles qui ne vous servent pas. Tout se modifie plus tard."
        />
        <CategoryGroup
          title="Dépenses"
          group={form.expenses}
          error="Gardez au moins une catégorie de dépense."
          disabled={busy}
          onToggle={form.toggle}
        />
        <CategoryGroup
          title="Revenus"
          group={form.incomes}
          error="Gardez au moins une catégorie de revenu."
          disabled={busy}
          onToggle={form.toggle}
        />
        <Button
          label="Ajouter une catégorie"
          icon="add"
          variant="outline"
          onPress={() => setAdding(true)}
          disabled={busy}
        />
      </Body>
      <CategorySheet
        visible={adding}
        draftOnly={{ names: form.names, onAdd: form.add }}
        onClose={() => setAdding(false)}
      />
    </Screen>
  );
};
