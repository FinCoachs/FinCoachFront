import type { useStartCategories } from '../../hooks/useStartCategories';
import { Card, Rows } from '../../ui/Card';
import { ChoiceRow } from '../../ui/ChoiceRow';
import { FieldMessage } from '../../ui/FieldMessage';
import { Section } from '../../ui/Screen';
import { Txt } from '../../ui/Txt';

type Props = {
  title: string;
  group: ReturnType<typeof useStartCategories>['expenses'];
  /** Affiché quand plus rien n'est coché. */
  error: string;
  disabled: boolean;
  onToggle: (name: string) => void;
};

/** « Dépenses » ou « Revenus », avec le nombre de catégories gardées. */
export const CategoryGroup = ({ title, group, error, disabled, onToggle }: Props) => (
  <Section
    title={title}
    action={
      <Txt type="small" color="textSecondary" tabular>
        {group.count}
      </Txt>
    }
  >
    {group.empty && <FieldMessage error={error} />}
    <Card>
      <Rows>
        {group.rows.map(({ libelle, icon, tint, on, saved }) => (
          <ChoiceRow
            key={libelle}
            label={libelle}
            category={{ icon, tint }}
            multiple
            selected={on}
            onPress={() => onToggle(libelle)}
            disabled={disabled || saved}
          />
        ))}
      </Rows>
    </Card>
  </Section>
);
