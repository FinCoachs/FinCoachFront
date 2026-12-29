import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as Crypto from 'expo-crypto';
import { OPERATORS, type Operator } from '../constants/operators';
import { useAccounts } from '../context/AccountContext';
import { useUser } from '../context/AuthContext';
import { useCategories } from '../context/CategoriesContext';
import { useConsents } from '../context/ConsentContext';
import { useTransactions } from '../context/TransactionsContext';
import { getErrorMessage, getErrorStatus } from '../services/api';
import { ExpectedError } from '../services/errors';
import { logError } from '../services/logger';
import { readSmsTransactions, requestSmsPermission } from '../services/smsReader';
import { loadImportedHashes, saveImportedHashes } from '../services/storage';
import type { Account, Category, Id, SmsTransaction } from '../types';
import { addDays } from '../utils/date';
import {
  computeInitialBalance,
  findAccountForOperator,
  findImportedHashes,
  makeAutoAccountNumber,
  suggestCategory,
} from '../utils/smsImport';

export const IMPORT_STEP = {
  CONSENT: 'consent',
  READING: 'reading',
  SELECT: 'select',
  REVIEW: 'review',
  IMPORTING: 'importing',
  RESULT: 'result',
  ERROR: 'error',
} as const;

export type ImportStep = (typeof IMPORT_STEP)[keyof typeof IMPORT_STEP];

/** Opération sélectionnée ; `category` est null tant qu'aucune catégorie n'existe. */
export type ImportRow = { tx: SmsTransaction; category: Category | null };

/** Compte où ranger un opérateur ; null : un compte sera créé. */
export type ImportTarget = { operator: Operator; account: Account | null };

export type ImportProgress = { done: number; total: number };
export type ImportResult = { done: number; failed: number; failure: string };

export const NEW_ACCOUNT = 'new';

const PRESELECT_DAYS = 30;

// Une donnée refusée (422) ne concerne qu'une ligne. Une panne réseau, une session
// expirée ou une erreur serveur toucherait aussi les suivantes : on s'arrête.
const isRowError = (e: unknown) => getErrorStatus(e) === 422;

export type SmsImporter = ReturnType<typeof useSmsImport>;

/** Import des transactions lues dans les SMS, étape par étape. */
export const useSmsImport = () => {
  const user = useUser();
  const { transactions, error: historyError, reload: reloadTransactions, addTransaction } = useTransactions();
  const { accounts, addAccount, reload: reloadAccounts } = useAccounts();
  const { categories } = useCategories();
  const { consents, ready: consentsReady, give } = useConsents();

  const [step, setStep] = useState<ImportStep>(IMPORT_STEP.READING);
  const [error, setError] = useState('');
  const [found, setFound] = useState<SmsTransaction[]>([]);
  const [knownHashes, setKnownHashes] = useState(() => new Set<string>());
  const [progress, setProgress] = useState<ImportProgress>({ done: 0, total: 0 });
  const [result, setResult] = useState<ImportResult | null>(null);

  // Choix de l'utilisateur ; le reste est déduit au rendu
  const [checked, setChecked] = useState<Record<string, boolean>>({}); // par empreinte
  const [chosenCategory, setChosenCategory] = useState<Record<string, Id>>({}); // par empreinte
  const [chosenAccount, setChosenAccount] = useState<Partial<Record<Operator, Id>>>({}); // compte ou NEW_ACCOUNT

  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // ── Lecture ────────────────────────────────────────────────────────────────

  const read = useCallback(async () => {
    setStep(IMPORT_STEP.READING);
    setError('');
    try {
      if (!(await requestSmsPermission())) {
        throw new ExpectedError(
          "L'accès aux SMS est refusé. Vous pouvez l'autoriser dans les paramètres d'Android, ou saisir vos transactions à la main.",
        );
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
      setError(e instanceof Error ? e.message : 'Impossible de lire les SMS de cet appareil.');
      setStep(IMPORT_STEP.ERROR);
    }
  }, [user.id, reloadTransactions]);

  useEffect(() => {
    if (!consentsReady) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- première étape, une fois l'accord connu
    if (consents.sms?.granted) read();
    else setStep(IMPORT_STEP.CONSENT);
    // Une seule fois : `read` ne doit pas relancer une lecture en cours d'import
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consentsReady]);

  const acceptAndRead = useCallback(async () => {
    try {
      await give('sms');
    } catch (e) {
      logError('consent', e);
      setError(getErrorMessage(e, 'Le service ne répond pas. Réessayez dans un instant.'));
      setStep(IMPORT_STEP.ERROR);
      return;
    }
    await read();
  }, [give, read]);

  /** Sans accord enregistré, réessayer redemande d'abord de l'enregistrer. */
  const retry = consents.sms?.granted ? read : acceptAndRead;

  // ── Sélection ──────────────────────────────────────────────────────────────

  const importedHashes = useMemo(
    () => findImportedHashes(found, knownHashes, transactions),
    [found, knownHashes, transactions],
  );
  const importable = useMemo(
    () => found.filter((tx) => !importedHashes.has(tx.hash)),
    [found, importedHashes],
  );

  const selected = useMemo(() => {
    const recent = addDays(new Date(), -PRESELECT_DAYS);
    return importable.filter((tx) => checked[tx.hash] ?? tx.date >= recent);
  }, [importable, checked]);
  const selectedHashes = useMemo(() => new Set(selected.map((tx) => tx.hash)), [selected]);

  const toggle = useCallback(
    (hash: string) => {
      setChecked((prev) => ({ ...prev, [hash]: !selectedHashes.has(hash) }));
    },
    [selectedHashes],
  );

  const allSelected = importable.length > 0 && selected.length === importable.length;
  const toggleAll = () => setChecked(Object.fromEntries(importable.map((tx) => [tx.hash, !allSelected])));

  // ── Vérification ───────────────────────────────────────────────────────────

  const rows = useMemo(
    () =>
      selected.map((tx): ImportRow => ({
        tx,
        category: categories.find((c) => c.id === chosenCategory[tx.hash]) ?? suggestCategory(tx, categories),
      })),
    [selected, categories, chosenCategory],
  );

  const targets = useMemo(
    () =>
      [...new Set(selected.map((tx) => tx.operator))].map((operator): ImportTarget => {
        const choice = chosenAccount[operator];
        const account =
          choice === NEW_ACCOUNT
            ? null
            : (accounts.find((a) => a.id === choice) ?? findAccountForOperator(accounts, operator) ?? null);
        return { operator, account };
      }),
    [selected, accounts, chosenAccount],
  );

  const chooseCategory = (hash: string, id: Id) => setChosenCategory((prev) => ({ ...prev, [hash]: id }));
  const chooseAccount = (operator: Operator, id: Id) =>
    setChosenAccount((prev) => ({ ...prev, [operator]: id }));

  // ── Import ─────────────────────────────────────────────────────────────────

  const createAccount = (operator: Operator) =>
    addAccount({
      libelle: OPERATORS[operator].label,
      numero: makeAutoAccountNumber(operator, Crypto.randomUUID()),
      solde_initial: computeInitialBalance(selected.filter((tx) => tx.operator === operator)),
    });

  const runImport = async () => {
    const total = rows.length;
    const hashes = new Set(knownHashes);
    const accountIds = new Map<Operator, Id>();
    let done = 0;
    let rejected = 0;
    let failure = '';

    setProgress({ done: 0, total });
    setStep(IMPORT_STEP.IMPORTING);

    try {
      for (const { operator, account } of targets) {
        accountIds.set(operator, account?.id ?? (await createAccount(operator)));
      }
      for (const { tx, category } of rows) {
        try {
          const accountId = accountIds.get(tx.operator);
          if (!category || !accountId) throw new Error('Catégorie ou compte manquant'); // l'écran l'interdit
          await addTransaction(
            {
              montant: tx.montant,
              date: tx.date,
              description: tx.name,
              type: tx.type,
              categorie_id: category.id,
              compte_id: accountId,
              viaSms: true,
            },
            { refreshBalances: false },
          );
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
    step,
    setStep,
    error,
    historyError,
    progress,
    result,
    found,
    importable,
    importedHashes,
    selected,
    selectedHashes,
    allSelected,
    rows,
    targets,
    acceptAndRead,
    retry,
    toggle,
    toggleAll,
    chooseCategory,
    chooseAccount,
    runImport,
  };
};
