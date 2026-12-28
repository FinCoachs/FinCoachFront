import type { Colors } from '../constants/theme';

/**
 * Mémoïse une fabrique de styles par palette : StyleSheet.create ne s'exécute
 * qu'une fois par thème, et non à chaque rendu de chaque composant.
 */
export const createThemedStyles = <T>(factory: (colors: Colors) => T) => {
  const cache = new WeakMap<Colors, T>();
  return (colors: Colors): T => {
    const cached = cache.get(colors);
    if (cached) return cached;
    const styles = factory(colors);
    cache.set(colors, styles);
    return styles;
  };
};
