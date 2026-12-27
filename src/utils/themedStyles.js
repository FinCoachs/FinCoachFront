/**
 * Mémoïse une fabrique de styles par palette : StyleSheet.create ne s'exécute
 * qu'une fois par thème, et non à chaque rendu de chaque composant.
 */
export const createThemedStyles = (factory) => {
  const cache = new WeakMap();
  return (colors) => {
    if (!cache.has(colors)) cache.set(colors, factory(colors));
    return cache.get(colors);
  };
};
