import { useEffect, useRef, useState } from 'react';
import {
  EMPTY_PROFILE,
  MAX_STATUS,
  OTHER,
  PROFILE_QUESTIONS,
  type QuestionKey,
} from '../constants/financialProfile';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import { logError } from '../services/logger';
import type { FinancialProfile } from '../types';

/** Le temps de voir son choix coché avant la question suivante. */
const ADVANCE_DELAY = 320;
const LAST = PROFILE_QUESTIONS.length - 1;

/** Questions du profil, une à la fois. Un choix fait avancer tout seul. */
export const useProfileQuestions = (onDone: () => void) => {
  const { saveProfile } = useAuth();
  const [{ index, back }, setPosition] = useState({ index: 0, back: false });
  const [answers, setAnswers] = useState(EMPTY_PROFILE);
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const question = PROFILE_QUESTIONS[index];
  const answer = answers[question.key];

  /** Envoie les réponses. Rien à envoyer si tout a été passé. */
  const save = async (profile: FinancialProfile) => {
    const sent = { ...profile, status: profile.status === OTHER ? status.trim() || null : profile.status };
    if (Object.values(sent).every((value) => value === null)) return true;
    setSaving(true);
    setError('');
    try {
      await saveProfile(sent);
      return true;
    } catch (e) {
      logError('onboarding', e);
      setError(getErrorMessage(e, 'Le service ne répond pas. Vos réponses sont conservées.'));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const next = async (profile = answers) => {
    if (index < LAST) setPosition({ index: index + 1, back: false });
    else if (await save(profile)) onDone();
  };

  const write = (key: QuestionKey, value: string | null) => {
    const updated = { ...answers, [key]: value };
    setAnswers(updated);
    return updated;
  };

  return {
    question,
    step: index + 1,
    back,
    answer,
    choose: (id: string) => {
      if (saving) return;
      clearTimeout(timer.current);
      const updated = write(question.key, id);
      if (id !== OTHER) timer.current = setTimeout(() => next(updated), ADVANCE_DELAY);
    },
    skip: () => {
      clearTimeout(timer.current);
      next(write(question.key, null));
    },
    next: () => next(),
    previous:
      index > 0
        ? () => {
            clearTimeout(timer.current);
            setPosition({ index: index - 1, back: true });
          }
        : undefined,
    /** Situation écrite à la main, après « Autre ». */
    status,
    setStatus: (text: string) => setStatus(text.slice(0, MAX_STATUS)),
    saving,
    error,
    save: () => save(answers),
  };
};
