import type { useLeaveGuard } from '../hooks/useLeaveGuard';
import { ConfirmSheet } from '../ui/ConfirmSheet';

/** « Quitter sans enregistrer ? », relié à `useLeaveGuard`. */
export const LeaveSheet = ({ guard }: { guard: ReturnType<typeof useLeaveGuard> }) => (
  <ConfirmSheet
    visible={guard.asking}
    title="Quitter sans enregistrer ?"
    text="Vos modifications seront perdues."
    keep="Continuer la saisie"
    onKeep={guard.stay}
    keepFirst
    confirm="Quitter"
    onConfirm={guard.leave}
  />
);
