import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as Crypto from 'expo-crypto';
import { OPERATORS } from '../constants/operators';
import { useAccounts } from '../context/AccountContext';
import { useAuth } from '../context/AuthContext';
import { useCategories } from '../context/CategoriesContext';
import { useTransactions } from '../context/TransactionsContext';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';
import { readSmsTransactions, requestSmsPermission } from '../services/smsReader';
import { STORAGE_KEYS, loadImportedHashes, readJson, saveImportedHashes, writeJson } from '../services/storage';
import { addDays } from '../utils/date';
import {
  computeInitialBalance, findAccountForOperator, findImportedHashes, makeAutoAccountNumber, suggestCategory,
} from '../utils/smsImport';

export const IMPORT_STEP = {
  CONSENT:   'consent',
  READING:   'reading',
  SELECT:    'select',
  REVIEW:    'review',
  IMPORTING: 'importing',
  RESULT:    'result',
  ERROR:     'error',
};

export const NEW_ACCOUNT = 'new';

const PRESELECT_DAYS = 30;

// Une donnée refusée (422) ne concerne qu'une ligne. Une panne réseau, une session
// expirée ou une erreur serveur toucherait aussi les suivantes : on s'arrête.
const isRowError = (e) => e.response?.status === 422;

/** Import des transactions lues dans les SMS, étape par étape. */
export const useSmsImport = () => {
  const { user } = useAuth();
  const { transactions, error: historyError, reload: reloadTransactions, addTransaction } = useTransactions();
  const { accounts, addAccount, reload: reloadAccounts } = useAccounts();
  const { categories } = useCategories();

  const [step,        setStep]        = useState(IMPORT_STEP.READING);
  const [error,       setError]       = useState('');
  const [found,       setFound]       = useState([]);
  const [knownHashes, setKnownHashes] = useState(() => new Set());
  const [progress,    setProgress]    = useState({ done: 0, total: 0 });
  const [result,      setResult]      = useState(null);

  // Choix de l'utilisateur ; le reste est déduit au rendu
  const [checked,        setChecked]        = useState({}); // hash → booléen
  const [chosenCategory, setChosenCategory] = useState({}); // hash → identifiant de catégorie
  const [chosenAccount,  setChosenAccount]  = useState({}); // opérateur → identifiant de compte ou NEW_ACCOUNT

  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  // ── Lecture ────────────────────────────────────────────────────────────────

  const read = useCallback(async () => {
    setStep(IMPORT_STEP.READING);
    setError('');
    try {
      if (!(await requestSmsPermission())) {
        throw new Error("L'accès aux SMS est refusé. Vous pouvez l'autoriser dans les paramètres d'Android, ou saisir vos transactions à la main.");
      }
      const [hashes, txs] = await Promise.all([
        loadImportedHashes(user.id),
        readSmsTransactions(),
        reloadTransactions({ force: true }), // nécessaire pour repérer les doublons
      ]);
      if (!mounted.current) return;
      setKnownHashes(hashes);
      setFound(txs);
      setStep(IMPORT_STEP.SELECT);
    } catch (e) {
      logError('sms', e);
      if (!mounted.current) return;
      setError(e.message);
      setStep(IMPORT_STEP.ERROR);
    }
  }, [user.id, reloadTransactions]);

  useEffect(() => {
    readJson(STORAGE_KEYS.SMS_CONSENT).then((consent) => {
      if (!mounted.current) return;
      if (consent) read();
      else setStep(IMPORT_STEP.CONSENT);
    });
    // Au montage seulement : `read` ne doit pas relancer une lecture en cours d'import
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const acceptAndRead = useCallback(async () => {
    await writeJson(STORAGE_KEYS.SMS_CONSENT, new Date().toISOString());
    await read();
  }, [read]);

  // ── Sélection ──────────────────────────────────────────────────────────────

  const importedHashes = useMemo(
    () => findImportedHashes(found, knownHashes, transactions),
    [found, knownHashes, transactions],
  );
  const importable = useMemo(() => found.filter((tx) => !importedHashes.has(tx.hash)), [found, importedHashes]);

  const selected = useMemo(() => {
    const recent = addDays(new Date(), -PRESELECT_DAYS);
    return importable.filter((tx) => checked[tx.hash] ?? tx.date >= recent);
  }, [importable, checked]);
  const selectedHashes = useMemo(() => new Set(selected.map((tx) => tx.hash)), [selected]);

  const toggle = useCallback((hash) => {
    setChecked((prev) => ({ ...prev, [hash]: !selectedHashes.has(hash) }));
  }, [selectedHashes]);

  const allSelected = importable.length > 0 && selected.length === importable.length;
  const toggleAll = () => setChecked(Object.fromEntries(importable.map((tx) => [tx.hash, !allSelected])));

  // ── Vérification ───────────────────────────────────────────────────────────

  const rows = useMemo(() => selected.map((tx) => ({
    tx,
    category: categories.find((c) => c.id === chosenCategory[tx.hash]) ?? suggestCategory(tx, categories),
  })), [selected, categories, chosenCategory]);

  const targets = useMemo(() => [...new Set(selected.map((tx) => tx.operator))].map((operator) => {
    const choice  = chosenAccount[operator];
    const account = choice === NEW_ACCOUNT
      ? null
      : accounts.find((a) => a.id === choice) ?? findAccountForOperator(accounts, operator);
    return { operator, account };
  }), [selected, accounts, chosenAccount]);

  const chooseCategory = (hash, id)     => setChosenCategory((prev) => ({ ...prev, [hash]: id }));
  const chooseAccount  = (operator, id) => setChosenAccount((prev) => ({ ...prev, [operator]: id }));

  // ── Import ─────────────────────────────────────────────────────────────────

  const createAccount = async (operator) => {
    const created = await addAccount({
      libelle:       OPERATORS[operator].label,
      numero:        makeAutoAccountNumber(operator, Crypto.randomUUID()),
      solde_initial: computeInitialBalance(selected.filter((tx) => tx.operator === operator)),
    });
    return created.id;
  };

  const runImport = async () => {
    const total    = rows.length;
    const hashes   = new Set(knownHashes);
    const accountIds = new Map();
    let done = 0;
    let rejected = 0;
    let failure = '';

    setProgress({ done: 0, total });
    setStep(IMPORT_STEP.IMPORTING);

    try {
      for (const { operator, account } of targets) {
        accountIds.set(operator, account?.id ?? await createAccount(operator));
      }
      for (const { tx, category } of rows) {
        try {
          await addTransaction({
            montant:      tx.montant,
            date:         tx.date,
            description:  tx.name,
            type:         tx.type,
            categorie_id: category.id,
            compte_id:    accountIds.get(tx.operator),
            viaSms:       true,
          }, { refreshBalances: false });
          hashes.add(tx.hash);
          done++;
          // Enregistré à chaque ligne : une fermeture brutale ne doit pas créer de doublons
          await saveImportedHashes(user.id, hashes);
        } catch (e) {
          if (!isRowError(e)) throw e;
          logError('sms', e);
          rejected++;
          failure = failure || getErrorMessage(e, 'Donnée refusée par le serveur.');
        }
        setProgress({ done: done + rejected, total });
      }
    } catch (e) {
      logError('sms', e);
      failure = getErrorMessage(e, "L'import a été interrompu.");
    }

    // Une réponse perdue peut cacher une transaction bien enregistrée : on relit la liste
    if (failure) await reloadTransactions({ force: true });
    reloadAccounts({ force: true });
    if (!mounted.current) return;
    setKnownHashes(hashes);
    setResult({ done, failed: total - done, failure });
    setStep(IMPORT_STEP.RESULT);
  };

  return {
    step, setStep, error, historyError, progress, result,
    found, importable, importedHashes, selected, selectedHashes, allSelected, rows, targets,
    acceptAndRead, read, toggle, toggleAll, chooseCategory, chooseAccount, runImport,
  };
};
