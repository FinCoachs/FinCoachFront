import { useEffect, useState } from 'react';
import { useAccounts } from '../context/AccountContext';
import { useCategories } from '../context/CategoriesContext';
import { useTransactions } from '../context/TransactionsContext';
import { logError } from '../services/logger';
import { chatApi } from '../services/resources';
import type { Glyph } from '../ui/Icon';
import { formatAmount } from '../utils/format';

export type Loss = {
  icon: Glyph;
  name: string;
  /** Null si le nombre n'a pas pu être lu. */
  count: string | null;
};

/** Tout ce qu'une suppression du compte effacera, en nombres réels. */
export const useDeletionLosses = () => {
  const accounts = useAccounts();
  const categories = useCategories();
  const history = useTransactions();
  const [conversations, setConversations] = useState<{ count: number | null } | null>(null);

  useEffect(() => {
    let open = true;
    chatApi
      .conversations()
      .then((list) => ({ count: list.length }))
      .catch((e: unknown) => {
        logError('chat', e);
        return { count: null };
      })
      .then((result) => {
        if (open) setConversations(result);
      });
    return () => {
      open = false;
    };
  }, []);

  const countOf = (source: { ready: boolean }, items: unknown[]) =>
    source.ready ? formatAmount(items.length) : null;
  const operations = countOf(history, history.transactions);
  const talks = conversations?.count ?? null;

  const losses: Loss[] = [
    { icon: 'card', name: 'Comptes', count: countOf(accounts, accounts.accounts) },
    {
      icon: 'swap-vertical',
      name: 'Opérations',
      count: operations && history.isHistoryTruncated ? `Plus de ${operations}` : operations,
    },
    { icon: 'grid', name: 'Catégories', count: countOf(categories, categories.categories) },
    { icon: 'chatbubbles', name: 'Conversations', count: talks === null ? null : formatAmount(talks) },
  ];
  const loading = !conversations || [accounts, categories, history].some((s) => !s.ready && !s.error);
  return { losses, loading };
};
