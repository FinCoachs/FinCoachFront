import { type ReactNode, useCallback, useEffect, useMemo, useRef } from 'react';
import { type CategoryStyle, FALLBACK_STYLE } from '../constants/categories';
import { TINTS } from '../constants/theme';
import { type Reload, useRemoteList } from '../hooks/useRemoteList';
import { type ApiCategory, categoriesApi } from '../services/resources';
import { STORAGE_KEYS, readJson, writeJson } from '../services/storage';
import type { Category, CategoryFields, Id } from '../types';
import type { Glyph } from '../ui/Icon';
import { type CategoryLook, categoryLook, isTint, tintOfHex } from '../utils/categoryStyle';
import { createStrictContext } from './createStrictContext';

type CategoriesValue = {
  categories: Category[];
  loading: boolean;
  /** Liste reçue au moins une fois. */
  ready: boolean;
  error: string;
  reload: Reload;
  /** Icône et teinte d'une catégorie, même supprimée depuis. */
  styleOf: (id: Id | null) => CategoryStyle;
  addCategory: (fields: CategoryFields) => Promise<Category>;
  updateCategory: (id: Id, fields: CategoryFields) => Promise<void>;
  /** Range les opérations d'une catégorie dans une autre. */
  moveOperations: (fromId: Id, toId: Id) => Promise<void>;
  deleteCategory: (id: Id) => Promise<void>;
};

const [CategoriesContextProvider, useCategoriesValue] = createStrictContext<CategoriesValue>('useCategories');

// Le backend ne stocke pas encore l'icône, la teinte et le type : ils sont gardés
// sur l'appareil. Ses champs passent en premier dès qu'il les renvoie.
type SavedLooks = Record<Id, Partial<CategoryLook>>;

const readLooks = () => readJson<SavedLooks>(STORAGE_KEYS.CATEGORY_STYLES, {});
const readLegacyColors = () => readJson<Record<Id, string>>(STORAGE_KEYS.CATEGORY_COLORS, {});

const saveLook = async (id: Id, { icon, tint, type }: CategoryLook) => {
  const looks = await readLooks();
  await writeJson(STORAGE_KEYS.CATEGORY_STYLES, { ...looks, [id]: { icon, tint, type } });
};

const withLook = (
  { id, libelle, plafond, ...remote }: ApiCategory,
  saved: Partial<CategoryLook>,
  index?: number,
): Category => {
  const look = categoryLook(
    libelle,
    {
      icon: (remote.icone as Glyph | null) ?? saved.icon,
      tint: isTint(remote.couleur) ? remote.couleur : saved.tint,
      type: remote.type ?? saved.type,
    },
    index,
  );
  return { id, libelle, plafond, ...look, color: TINTS[look.tint].dark };
};

const fetchCategories = async () => {
  const [list, looks, colors] = await Promise.all([categoriesApi.list(), readLooks(), readLegacyColors()]);
  return list.map((c, i) => withLook(c, looks[c.id] ?? { tint: tintOfHex(colors[c.id]) ?? undefined }, i));
};

const toPayload = ({ libelle, icon, tint, type }: CategoryFields, plafond: number | null) => ({
  libelle,
  plafond,
  type,
  icone: icon,
  couleur: tint,
});

export const CategoriesProvider = ({ children }: { children: ReactNode }) => {
  const { items, loading, ready, error, reload, mutate } = useRemoteList(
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
    async (fields: CategoryFields) => {
      // Le backend refuse un plafond à 0 : « sans limite » se transmet par null
      const created = await categoriesApi.create(toPayload(fields, fields.plafond || null));
      const category = withLook(created, fields);
      await saveLook(category.id, category);
      mutate((prev) => [...prev, category]);
      return category;
    },
    [mutate],
  );

  // Mise à jour immédiate de l'écran, annulée si le serveur refuse.
  const updateCategory = useCallback(
    async (id: Id, fields: CategoryFields) => {
      const previous = itemsRef.current.find((c) => c.id === id);
      if (!previous) return;
      const replace = (next: Category) => mutate((prev) => prev.map((c) => (c.id === id ? next : c)));
      const plafond = fields.plafond ?? 0;

      replace({ ...previous, ...fields, plafond, color: TINTS[fields.tint].dark });
      try {
        // À la modification, le backend ignore null : 0 retire le plafond
        await categoriesApi.update(id, toPayload(fields, plafond));
        await saveLook(id, fields);
      } catch (e) {
        replace(previous);
        throw e;
      }
    },
    [mutate],
  );

  const moveOperations = useCallback(async (fromId: Id, toId: Id) => {
    await categoriesApi.moveOperations(fromId, toId);
  }, []);

  const deleteCategory = useCallback(
    async (id: Id) => {
      await categoriesApi.remove(id);
      mutate((prev) => prev.filter((c) => c.id !== id));
    },
    [mutate],
  );

  const value = useMemo(() => {
    const styles = new Map<Id | null, CategoryStyle>(items.map(({ id, icon, tint }) => [id, { icon, tint }]));
    return {
      categories: items,
      loading,
      ready,
      error,
      reload,
      styleOf: (id: Id | null) => styles.get(id) ?? FALLBACK_STYLE,
      addCategory,
      updateCategory,
      moveOperations,
      deleteCategory,
    };
  }, [items, loading, ready, error, reload, addCategory, updateCategory, moveOperations, deleteCategory]);

  return <CategoriesContextProvider value={value}>{children}</CategoriesContextProvider>;
};

export const useCategories = useCategoriesValue;
