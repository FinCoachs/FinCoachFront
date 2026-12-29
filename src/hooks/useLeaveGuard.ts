import { useState } from 'react';
import { type NavigationAction, useNavigation, usePreventRemove } from '@react-navigation/native';

/**
 * Demande confirmation avant de quitter un écran dont la saisie serait perdue,
 * avec la flèche, le geste ou la touche retour. À relier à `ConfirmSheet`.
 */
export const useLeaveGuard = (dirty: boolean) => {
  const navigation = useNavigation();
  const [pending, setPending] = useState<NavigationAction | null>(null);

  usePreventRemove(dirty, ({ data }) => setPending(data.action));

  return {
    asking: pending !== null,
    stay: () => setPending(null),
    leave: () => {
      if (pending) navigation.dispatch(pending);
      setPending(null);
    },
  };
};
