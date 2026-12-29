import type { useLeaveGuard } from '../hooks/useLeaveGuard';
import { ConfirmSheet } from '../ui/ConfirmSheet';

type Props = {
  guard: ReturnType<typeof useLeaveGuard>;
  title?: string;
  text?: string;
  keep?: string;
};

/** « Quitter sans enregistrer ? », relié à `useLeaveGuard`. */
export const LeaveSheet = ({
  guard,
  title = 'Quitter sans enregistrer ?',
  text = 'Vos modifications seront perdues.',
  keep = 'Continuer la saisie',
}: Props) => (
  <ConfirmSheet
    visible={guard.asking}
    title={title}
    text={text}
    keep={keep}
    onKeep={guard.stay}
    keepFirst
    confirm="Quitter"
    onConfirm={guard.leave}
  />
);
