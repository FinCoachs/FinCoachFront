import { type ReactNode, useCallback, useEffect, useMemo, useRef } from 'react';
import { COLOR_OPTIONS } from '../constants/categories';
import { type Reload, useRemoteList } from '../hooks/useRemoteList';
import { categoriesApi } from '../services/resources';
import { STORAGE_KEYS, readJson, writeJson } from '../services/storage';
import type { Category, CategoryFields, Id } from '../types';
import { createStrictContext } from './createStrictContext';

type CategoriesValue = {
  categories: Category[];
  loading: boolean;
  error: string;
  reload: Reload;
  addCategory: (fields: CategoryFields) => Promise<Category>;
  updateCategory: (id: Id, fields: CategoryFields) => Promise<void>;
  deleteCategory: (id: Id) => Promise<void>;
};

const [CategoriesContextProvider, useCategoriesValue] = createStrictContext<CategoriesValue>('useCategories');

// L'API ne stocke pas la couleur : elle est gardée sur l'appareil.
type SavedColors = Record<Id, string>;

const readColors = () => readJson<SavedColors>(STORAGE_KEYS.CATEGORY_COLORS, {});

const saveColor = async (id: Id, color: string) => {
  const colors = await readColors();
  await writeJson(STORAGE_KEYS.CATEGORY_COLORS, { ...colors, [id]: color });
};

const defaultColor = (index: number) => COLOR_OPTIONS[index % COLOR_OPTIONS.length];

const fetchCategories = async () => {
  const [list, colors] = await Promise.all([categoriesApi.list(), readColors()]);
  return list.map((c, i) => ({ ...c, color: colors[c.id] ?? defaultColor(i) }));
};

export const CategoriesProvider = ({ children }: { children: ReactNode }) => {
  const { items, loading, error, reload, mutate } = useRemoteList(
    fetchCategories,
    'Impossible de charger vos catégories.',
  );

  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    reload();
  }, [reload]);

  /** Renvoie la catégorie créée ; rejette si le serveur la refuse. */
  const addCategory = useCallback(
    async ({ libelle, plafond, color }: CategoryFields) => {
      // Le backend refuse un plafond à 0 : « sans limite » se transmet par null
      const created = await categoriesApi.create({ libelle, plafond: plafond || null });
      const category = { ...created, color };
      await saveColor(category.id, category.color);
      mutate((prev) => [...prev, category]);
      return category;
    },
    [mutate],
  );

  // Mise à jour immédiate de l'écran, annulée si le serveur refuse.
  const updateCategory = useCallback(
    async (id: Id, { libelle, plafond, color }: CategoryFields) => {
      const previous = itemsRef.current.find((c) => c.id === id);
      if (!previous) return;
      const replace = (next: Category) => mutate((prev) => prev.map((c) => (c.id === id ? next : c)));

      replace({ ...previous, libelle, plafond: plafond ?? 0, color });
      try {
        // À la modification, le backend ignore null : 0 retire le plafond
        await categoriesApi.update(id, { libelle, plafond: plafond ?? 0 });
        await saveColor(id, color);
      } catch (e) {
        replace(previous);
        throw e;
      }
    },
    [mutate],
  );

  const deleteCategory = useCallback(
    async (id: Id) => {
      await categoriesApi.remove(id);
      mutate((prev) => prev.filter((c) => c.id !== id));
    },
    [mutate],
  );

  const value = useMemo(
    () => ({ categories: items, loading, error, reload, addCategory, updateCategory, deleteCategory }),
    [items, loading, error, reload, addCategory, updateCategory, deleteCategory],
  );

  return <CategoriesContextProvider value={value}>{children}</CategoriesContextProvider>;
};

export const useCategories = useCategoriesValue;
