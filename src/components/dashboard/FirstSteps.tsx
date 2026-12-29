import { StyleSheet, View } from 'react-native';
import { Button } from '../../ui/Button';
import { Card, Rows } from '../../ui/Card';
import { Section } from '../../ui/Screen';
import { SettingRow } from '../../ui/SettingRow';
import { Txt } from '../../ui/Txt';

export type Step = { label: string; done: boolean; onPress: () => void };

/** Trois premiers gestes d'un nouveau compte. La carte disparaît quand ils sont faits. */
export const FirstSteps = ({ steps }: { steps: Step[] }) => {
  const next = steps.find((step) => !step.done);
  if (!next) return null;
  const done = steps.filter((step) => step.done).length;
  return (
    <Section
      title="Premiers pas"
      action={
        <Txt type="small" color="textSecondary">
          {done} sur {steps.length}
        </Txt>
      }
    >
      <Card style={styles.card}>
        <Rows>
          {steps.map((step) => (
            <SettingRow
              key={step.label}
              icon={step.done ? 'checkmark-circle' : 'ellipse'}
              iconColor={step.done ? 'income' : 'textSecondary'}
              label={step.label}
              value={step.done ? 'Fait' : undefined}
              onPress={step.done ? undefined : step.onPress}
            />
          ))}
        </Rows>
        <View style={styles.button}>
          <Button label={next.label} onPress={next.onPress} />
        </View>
      </Card>
    </Section>
  );
};

const styles = StyleSheet.create({
  card: { paddingBottom: 16 },
  button: { paddingTop: 8 },
});
