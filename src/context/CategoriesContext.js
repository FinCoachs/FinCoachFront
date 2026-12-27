import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import { COLOR_OPTIONS } from '../constants/categories';
import { useRemoteList } from '../hooks/useRemoteList';
import { categoriesApi } from '../services/resources';
import { STORAGE_KEYS, readJson, writeJson } from '../services/storage';

const CategoriesContext = createContext(null);

// L'API ne stocke pas la couleur : elle est gardée sur l'appareil.
const saveColor = async (id, color) => {
  const colors = await readJson(STORAGE_KEYS.CATEGORY_COLORS, {});
  await writeJson(STORAGE_KEYS.CATEGORY_COLORS, { ...colors, [id]: color });
};

const defaultColor = (index) => COLOR_OPTIONS[index % COLOR_OPTIONS.length];

const fetchCategories = async () => {
  const [list, colors] = await Promise.all([
    categoriesApi.list(),
    readJson(STORAGE_KEYS.CATEGORY_COLORS, {}),
  ]);
  return list.map((c, i) => ({ ...c, color: colors[c.id] ?? defaultColor(i) }));
};

export const CategoriesProvider = ({ children }) => {
  const { items, loading, error, reload, mutate } =
    useRemoteList(fetchCategories, 'Impossible de charger vos catégories.');

  const itemsRef = useRef(items);
  useEffect(() => { itemsRef.current = items; }, [items]);

  useEffect(() => { reload(); }, [reload]);

  /** Renvoie la catégorie créée ; rejette si le serveur la refuse. */
  const addCategory = useCallback(async ({ libelle, plafond, color }) => {
    // Le backend refuse un plafond à 0 : « sans limite » se transmet par null
    const created = await categoriesApi.create({ libelle, plafond: plafond || null });
    const category = { ...created, color: color ?? defaultColor(itemsRef.current.length) };
    await saveColor(category.id, category.color);
    mutate((prev) => [...prev, category]);
    return category;
  }, [mutate]);

  // Mise à jour immédiate de l'écran, annulée si le serveur refuse.
  const updateCategory = useCallback(async (id, { libelle, plafond, color }) => {
    const previous = itemsRef.current.find((c) => c.id === id);
    const replace  = (next) => mutate((prev) => prev.map((c) => (c.id === id ? next : c)));

    replace({ ...previous, libelle, plafond: plafond ?? 0, color });
    try {
      // À la modification, le backend ignore null : 0 retire le plafond
      await categoriesApi.update(id, { libelle, plafond: plafond ?? 0 });
      await saveColor(id, color);
    } catch (e) {
      replace(previous);
      throw e;
    }
  }, [mutate]);

  const deleteCategory = useCallback(async (id) => {
    await categoriesApi.remove(id);
    mutate((prev) => prev.filter((c) => c.id !== id));
  }, [mutate]);

  const value = useMemo(
    () => ({ categories: items, loading, error, reload, addCategory, updateCategory, deleteCategory }),
    [items, loading, error, reload, addCategory, updateCategory, deleteCategory],
  );

  return <CategoriesContext.Provider value={value}>{children}</CategoriesContext.Provider>;
};

export const useCategories = () => useContext(CategoriesContext);
