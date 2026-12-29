import { Button } from '../../ui/Button';
import { PointList } from '../../ui/PointList';
import { Txt } from '../../ui/Txt';

/** Onglet Coach quand l'envoi des données n'est pas autorisé. */
export const CoachOff = ({ onActivate }: { onActivate: () => void }) => (
  <>
    <Txt type="heading">Le coach répond à vos questions à partir de vos chiffres.</Txt>
    <PointList
      points={[
        {
          icon: 'pie-chart',
          color: 'income',
          title: 'Il explique',
          text: 'Pourquoi un budget est dépassé, où part votre argent.',
        },
        {
          icon: 'bulb',
          color: 'warning',
          title: 'Il conseille',
          text: 'Comment tenir un plafond ou mettre de côté.',
        },
        {
          icon: 'lock-closed',
          title: 'Il ne modifie rien',
          text: 'Aucune opération n’est créée ni changée.',
        },
      ]}
    />
    <Button label="Activer le coach" onPress={onActivate} />
  </>
);
