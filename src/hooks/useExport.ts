import { useState } from 'react';
import { useAccounts } from '../context/AccountContext';
import { useCategories } from '../context/CategoriesContext';
import { HISTORY_LIMIT, useTransactions } from '../context/TransactionsContext';
import { exportFile } from '../services/exportFile';
import { logError } from '../services/logger';
import { type ExportFormat, toCsv, toHtml } from '../utils/exportData';
import { plural } from '../utils/format';

/** Fichier de toutes les données de la personne. `onDone` reçoit le message de fin. */
export const useExport = (onDone: (message: string) => void) => {
  const accounts = useAccounts();
  const categories = useCategories();
  const { transactions, isHistoryTruncated, ...history } = useTransactions();
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const sources = [accounts, categories, history];
  // Un fichier incomplet passerait pour l'export entier
  const missing = sources.filter((source) => !source.ready);
  const reload = () => missing.forEach((source) => source.reload({ force: true }));

  const summary = () => {
    if (missing.some((source) => source.error)) return 'Vos données n’ont pas pu être chargées.';
    if (missing.length > 0) return 'Chargement de vos données…';
    const recent = isHistoryTruncated ? ` (les ${plural(HISTORY_LIMIT, 'plus récente')})` : '';
    return `Le fichier contient ${plural(accounts.accounts.length, 'compte')}, ${plural(transactions.length, 'opération')}${recent} et vos plafonds.`;
  };

  const run = async () => {
    setBusy(true);
    setError('');
    const data = { accounts: accounts.accounts, categories: categories.categories, transactions };
    const name = format.toUpperCase();
    try {
      const downloaded = await exportFile(format, format === 'csv' ? toCsv(data) : toHtml(data));
      onDone(
        downloaded ? `Fichier ${name} enregistré dans vos téléchargements.` : `Fichier ${name} préparé.`,
      );
    } catch (e) {
      logError('export', e);
      setError('Le fichier n’a pas pu être préparé. Réessayez.');
    }
    setBusy(false);
  };

  return {
    format,
    setFormat,
    summary: summary(),
    busy,
    error,
    run,
    ready: missing.length === 0,
    reload: missing.some((source) => source.error) ? reload : undefined,
  };
};
