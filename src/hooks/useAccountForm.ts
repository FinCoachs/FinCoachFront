import * as Crypto from 'expo-crypto';
import { useState } from 'react';
import { useAccounts } from '../context/AccountContext';
import { getErrorMessage, isRouteMissing } from '../services/api';
import { logError } from '../services/logger';
import type { Account, Id } from '../types';
import {
  type AccountDraft,
  NEW_ACCOUNT,
  accountDraftOf,
  accountErrors,
  isAccountChanged,
} from '../utils/accountForm';
import { makeAutoAccountNumber } from '../utils/smsImport';

/** Ajout d'un compte. Avec `edited`, modification de ce compte. */
export const useAccountForm = (edited?: Account) => {
  const { allAccounts, addAccount, updateAccount } = useAccounts();
  const [initial] = useState(() => (edited ? accountDraftOf(edited) : NEW_ACCOUNT));
  const [draft, setDraft] = useState(initial);
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const errors = accountErrors(
    draft,
    allAccounts.filter((a) => a.id !== edited?.id),
  );
  const changed = isAccountChanged(initial, draft);

  /** Renvoie l'identifiant du compte enregistré. */
  const save = async (): Promise<Id | null> => {
    setChecked(true);
    if (saving || Object.keys(errors).length > 0) return null;
    setSaving(true);
    setError('');
    const typed = draft.type === 'especes' ? '' : draft.numero.trim();
    // L'API exige un numéro : un compte sans numéro garde celui que l'application lui a donné
    const kept = edited && !edited.displayNumber ? edited.numero : null;
    const fields = {
      libelle: draft.name.trim(),
      numero: typed || (kept ?? makeAutoAccountNumber('compte', Crypto.randomUUID())),
      type: draft.type,
      couleur: draft.tint,
    };
    try {
      if (!edited) return await addAccount({ ...fields, solde_initial: Number(draft.balance) || 0 });
      await updateAccount(edited.id, fields);
      return edited.id;
    } catch (e) {
      logError('accounts', e);
      setError(
        edited && isRouteMissing(e)
          ? 'Le serveur ne permet pas encore de changer le nom ou le numéro. Rien n’a été enregistré.'
          : getErrorMessage(e, 'Le service ne répond pas. Réessayez dans un instant.'),
      );
      return null;
    } finally {
      setSaving(false);
    }
  };

  return {
    draft,
    update: (change: (prev: AccountDraft) => AccountDraft) => setDraft(change),
    errors: checked ? errors : {},
    changed,
    blocked: edited ? !changed : !draft.name.trim(),
    saving,
    error,
    save,
  };
};
