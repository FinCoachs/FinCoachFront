import { Header } from '../../ui/Header';
import { TextButton } from '../../ui/TextButton';

type Props = { onBack?: () => void; onSkipAll: () => void; busy: boolean };

/** En-tête commun aux premiers pas. « Tout passer » crée quand même les catégories de départ. */
export const StepHeader = ({ onBack, onSkipAll, busy }: Props) => (
  <Header title="Premiers pas" onBack={onBack}>
    <TextButton label="Tout passer" onPress={onSkipAll} disabled={busy} />
  </Header>
);

/** Quatre questions, les comptes, puis les catégories. */
export const STEPS = 6;
