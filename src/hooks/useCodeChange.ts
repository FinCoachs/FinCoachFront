import { useEffect, useRef, useState } from 'react';
import { useUser } from '../context/AuthContext';
import { useLock } from '../context/LockContext';
import { getErrorMessage, hasFieldError } from '../services/api';
import { logError } from '../services/logger';
import { authApi } from '../services/resources';
import { CODE_LENGTH } from '../ui/CodeField';
import { useToast } from '../ui/Toast';
import { BACKSPACE } from '../utils/amount';

type Goal = 'activate' | 'change' | 'remove';
/** Prouver que c'est bien la personne, puis choisir un code et le confirmer. */
type Step = 'password' | 'current' | 'new' | 'confirm';

/** Le temps de voir le dernier chiffre se remplir. */
const FILL_DELAY = 250;

const TITLES: Record<Step, string> = {
  password: 'Confirmez votre identité',
  current: 'Code actuel',
  new: 'Nouveau code',
  confirm: 'Confirmez le code',
};
const CURRENT_HINTS: Record<Goal, string> = {
  activate: 'Pour activer le code, saisissez votre mot de passe.',
  change: 'Pour changer le code, saisissez d’abord l’actuel.',
  remove: 'Pour retirer le code, saisissez-le une dernière fois.',
};
const DIFFERENT = 'Les deux codes sont différents. Recommencez.';

/** Activer, changer ou retirer le code de verrouillage. */
export const useCodeChange = () => {
  const { hasPassword } = useUser();
  const { saveCode, removeCode } = useLock();
  const { showToast } = useToast();
  const [goal, setGoal] = useState<Goal>('activate');
  const [step, setStep] = useState<Step | null>(null);
  const [code, setCode] = useState('');
  const [chosen, setChosen] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const goTo = (next: Step | null, message = '') => {
    clearTimeout(timer.current);
    setCode('');
    setError(message);
    setStep(next);
  };

  const start = (next: Goal) => {
    setGoal(next);
    // Le serveur actuel ne sait pas vérifier un mot de passe : il n'est demandé que s'il le peut
    if (next === 'activate') goTo(hasPassword ? 'password' : 'new');
    else goTo('current');
  };

  const onIdentified = async () => {
    if (goal !== 'remove') return goTo('new');
    await removeCode();
    goTo(null);
    showToast({ text: 'Code retiré.' });
  };

  const checkPassword = async (password: string) => {
    setSaving(true);
    setError('');
    try {
      await authApi.checkPassword(password);
      await onIdentified();
    } catch (e) {
      logError('lock', e);
      setError(
        hasFieldError(e, 'password')
          ? 'Mot de passe incorrect. Vérifiez-le.'
          : getErrorMessage(e, 'Le service ne répond pas. Réessayez dans un instant.'),
      );
    } finally {
      setSaving(false);
    }
  };

  const onFilled = async (full: string) => {
    if (step === 'new') {
      setChosen(full);
      return goTo('confirm');
    }
    if (full !== chosen) return goTo('new', DIFFERENT);
    try {
      await saveCode(full);
      goTo(null);
      showToast({ text: goal === 'activate' ? 'Code activé.' : 'Code modifié.' });
    } catch (e) {
      logError('lock', e);
      goTo('new', 'Le téléphone n’a pas pu garder ce code. Réessayez.');
    }
  };

  const pressKey = (key: string) => {
    if (code.length === CODE_LENGTH) return;
    const next = key === BACKSPACE ? code.slice(0, -1) : code + key;
    setCode(next);
    setError('');
    if (next.length === CODE_LENGTH) timer.current = setTimeout(() => onFilled(next), FILL_DELAY);
  };

  return {
    step,
    title: step && TITLES[step],
    hint:
      step === 'new'
        ? 'Choisissez 6 chiffres faciles à retenir pour vous seul.'
        : step === 'confirm'
          ? 'Saisissez à nouveau les 6 chiffres.'
          : CURRENT_HINTS[goal],
    code,
    error,
    saving,
    clearError: () => setError(''),
    pressKey,
    start,
    onIdentified,
    checkPassword,
    /** Code actuel oublié : le mot de passe du compte prouve la même chose. */
    usePassword: hasPassword ? () => goTo('password') : undefined,
    close: () => goTo(null),
  };
};
