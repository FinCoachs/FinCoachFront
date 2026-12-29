import { useState } from 'react';

/**
 * Garde l'élément affiché pendant que son écran se ferme après une suppression.
 * Sans cela, l'écran montrerait « n'existe plus » le temps de l'animation.
 */
export const useClosingCopy = <T>(found: T | undefined) => {
  const [last, setLast] = useState(found);
  const [closing, setClosing] = useState(false);
  if (found && found !== last) setLast(found);
  return { shown: found ?? (closing ? last : undefined), markClosing: () => setClosing(true) };
};
