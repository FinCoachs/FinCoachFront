import { useState } from 'react';
import { type EntryType, TX_TYPE } from '../constants/transactions';
import { useCategories } from '../context/CategoriesContext';
import type { CategoryFields } from '../types';
import { sameName } from '../utils/text';
import { START_CATEGORIES } from './useFinishOnboarding';

type Row = Pick<CategoryFields, 'libelle' | 'icon' | 'tint' | 'type'> & {
  on: boolean;
  /** Déjà sur le serveur : elle ne se décoche pas ici. */
  saved: boolean;
};

/** Catégories de départ : tout est coché, chacun retire ce qui ne lui sert pas. */
export const useStartCategories = () => {
  const { categories, ready } = useCategories();
  const [removed, setRemoved] = useState<string[]>([]);
  const [added, setAdded] = useState<CategoryFields[]>([]);

  const proposed = [...START_CATEGORIES, ...added];
  const isProposed = (name: string) => proposed.some((c) => sameName(c.libelle, name));
  const rows: Row[] = [
    ...proposed.map((fields) => {
      const saved = categories.some((c) => sameName(c.libelle, fields.libelle));
      return { ...fields, saved, on: saved || !removed.includes(fields.libelle) };
    }),
    ...categories.filter((c) => !isProposed(c.libelle)).map((c) => ({ ...c, saved: true, on: true })),
  ];

  const group = (type: EntryType) => {
    const all = rows.filter((row) => (row.type ?? TX_TYPE.EXPENSE) === type);
    const kept = all.filter((row) => row.on).length;
    return { rows: all, count: `${kept} sur ${all.length}`, empty: kept === 0 };
  };
  const expenses = group(TX_TYPE.EXPENSE);
  const incomes = group(TX_TYPE.INCOME);

  return {
    ready,
    expenses,
    incomes,
    /** Il en faut au moins une de chaque côté pour pouvoir enregistrer une opération. */
    valid: !expenses.empty && !incomes.empty,
    chosen: proposed.filter(({ libelle }) => !removed.includes(libelle)),
    names: rows.map((row) => row.libelle),
    toggle: (name: string) =>
      setRemoved((prev) => (prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name])),
    add: (fields: CategoryFields) => setAdded((prev) => [...prev, fields]),
  };
};
