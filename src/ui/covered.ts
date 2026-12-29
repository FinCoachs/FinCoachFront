import { createContext, useContext } from 'react';

/**
 * Vrai pendant que l'écran de déverrouillage est affiché. Les panneaux sont des
 * fenêtres du système, dessinées par-dessus tout : ils s'effacent d'eux-mêmes.
 */
const CoveredContext = createContext(false);

export const CoveredProvider = CoveredContext.Provider;
export const useCovered = () => useContext(CoveredContext);
