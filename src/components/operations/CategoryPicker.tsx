import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { Category, Id } from '../../types';
import { BUDGET_LOOK, BudgetBar } from '../../ui/BudgetBar';
import { CategoryTile, TileGrid } from '../../ui/CategoryTile';
import { FieldMessage } from '../../ui/FieldMessage';
import { Icon } from '../../ui/Icon';
import { Sheet } from '../../ui/Sheet';
import { Skeleton } from '../../ui/Skeleton';
import { Txt } from '../../ui/Txt';
import { useMoney } from '../../context/PrivacyContext';
import type { BudgetPreview } from '../../utils/operationForm';

type Props = {
  suggestions: Category[];
  all: Category[];
  value: Id | null;
  onChange: (id: Id) => void;
  onCreate: () => void;
  onOpen?: () => void;
  pending?: boolean;
  error?: string | null;
  preview?: BudgetPreview | null;
};

/** « Alimentation : il restera 2 500 FCFA ce mois-ci », et la barre du budget. */
const BudgetHint = ({ preview }: { preview: BudgetPreview }) => {
  const { money } = useMoney();
  const { budget, left, state } = preview;
  const { icon, color } = BUDGET_LOOK[state];
  const text = left < 0 ? `plafond dépassé de ${money(-left)}` : `il restera ${money(left)} ce mois\u2011ci`;
  return (
    <View style={styles.hint} accessibilityLiveRegion="polite">
      <View style={styles.hintText}>
        {icon && <Icon name={icon} size={20} color={color} />}
        <Txt type="small" color={color} style={styles.fill}>
          {`${budget.libelle}\u00a0: ${text}`}
        </Txt>
      </View>
      <BudgetBar pct={budget.pct} onBackground />
    </View>
  );
};

/** Les catégories les plus utilisées, puis « Toutes » dans un panneau. */
export const CategoryPicker = ({
  suggestions,
  all,
  value,
  onChange,
  onCreate,
  onOpen,
  pending = false,
  error,
  preview,
}: Props) => {
  const [open, setOpen] = useState(false);

  const choose = (id: Id) => {
    onChange(id);
    setOpen(false);
  };
  const tile = ({ id, libelle, icon, tint }: Category) => (
    <CategoryTile
      key={id}
      label={libelle}
      icon={icon}
      tint={tint}
      selected={id === value}
      onPress={() => choose(id)}
    />
  );

  return (
    <View style={styles.field}>
      <Txt type="smallMedium" color="textSecondary">
        Catégorie
      </Txt>
      <TileGrid>
        {pending
          ? Array.from({ length: 8 }, (_, i) => (
              <View key={i} style={styles.skeleton}>
                <Skeleton width={40} height={40} radius={14} />
                <Skeleton width={56} height={12} />
              </View>
            ))
          : suggestions.map(tile)}
        {!pending && (
          <CategoryTile
            label="Toutes"
            icon="grid"
            onPress={() => {
              onOpen?.();
              setOpen(true);
            }}
          />
        )}
      </TileGrid>
      <FieldMessage error={error} />
      {preview && <BudgetHint preview={preview} />}

      <Sheet visible={open} title="Choisir une catégorie" onClose={() => setOpen(false)}>
        <TileGrid>
          {all.map(tile)}
          <CategoryTile
            label="Nouvelle catégorie"
            icon="add"
            onPress={() => {
              setOpen(false);
              onCreate();
            }}
          />
        </TileGrid>
      </Sheet>
    </View>
  );
};

const styles = StyleSheet.create({
  field: { gap: 8 },
  fill: { flex: 1 },
  skeleton: { width: '25%', height: 84, alignItems: 'center', gap: 8, paddingTop: 4 },
  hint: { gap: 12, paddingTop: 8 },
  hintText: { flexDirection: 'row', gap: 4 },
});
