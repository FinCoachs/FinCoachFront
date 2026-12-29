import { useState } from 'react';
import type { Category, Id } from '../../types';
import { Button } from '../../ui/Button';
import { CategoryTile, TileGrid } from '../../ui/CategoryTile';
import { Sheet } from '../../ui/Sheet';
import { Txt } from '../../ui/Txt';
import { plural } from '../../utils/format';

type Props = {
  visible: boolean;
  category: Category;
  count: number;
  /** D'autres opérations, trop anciennes pour être chargées, peuvent exister. */
  uncertain: boolean;
  targets: Category[];
  busy: boolean;
  error: string;
  onMove: (target: Category) => void;
  onClose: () => void;
};

const question = (count: number, uncertain: boolean) => {
  if (count === 0) return 'D’anciennes opérations peuvent utiliser cette catégorie. Les déplacer vers…';
  const known = uncertain ? `Au moins ${plural(count, 'opération')}` : plural(count, 'opération');
  return count === 1
    ? `${known} utilise cette catégorie. La déplacer vers…`
    : `${known} utilisent cette catégorie. Les déplacer vers…`;
};

/** Avant de supprimer une catégorie : où ranger ses opérations. */
export const MoveSheet = ({
  visible,
  category,
  count,
  uncertain,
  targets,
  busy,
  error,
  onMove,
  onClose,
}: Props) => {
  const [targetId, setTargetId] = useState<Id | null>(null);
  const target = targets.find((c) => c.id === targetId);
  const hint = targets.length ? 'Choisissez une catégorie' : 'Créez d’abord une autre catégorie';
  return (
    <Sheet
      visible={visible}
      title={`Supprimer «\u00a0${category.libelle}\u00a0» ?`}
      onClose={onClose}
      footer={
        <>
          <Txt type="small" color="textSecondary">
            Rien n’est effacé : seules les opérations changent de catégorie.
          </Txt>
          {!!error && (
            <Txt type="small" color="danger" accessibilityLiveRegion="polite">
              {error}
            </Txt>
          )}
          <Button
            label={target ? `Déplacer vers ${target.libelle}` : hint}
            onPress={() => target && onMove(target)}
            disabled={!target}
            loading={busy}
          />
        </>
      }
    >
      <Txt color="textSecondary" style={{ paddingBottom: 16 }}>
        {question(count, uncertain)}
      </Txt>
      <TileGrid>
        {targets.map((c) => (
          <CategoryTile
            key={c.id}
            label={c.libelle}
            icon={c.icon}
            tint={c.tint}
            selected={c.id === targetId}
            onPress={() => setTargetId(c.id)}
          />
        ))}
      </TileGrid>
    </Sheet>
  );
};
