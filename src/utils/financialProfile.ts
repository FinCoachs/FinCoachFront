import { EMPTY_PROFILE, OTHER, type ProfileQuestion, type QuestionKey } from '../constants/financialProfile';
import type { FinancialProfile } from '../types';

const parse = (raw: unknown): unknown => {
  if (typeof raw !== 'string') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

/** Réponses gardées par le serveur, sous forme de texte. Tout ce qui est illisible vaut « non renseigné ». */
export const readProfile = (raw: unknown): FinancialProfile => {
  const stored = parse(raw);
  if (typeof stored !== 'object' || stored === null) return EMPTY_PROFILE;
  const answer = (key: QuestionKey) => {
    const value = (stored as Record<string, unknown>)[key];
    return typeof value === 'string' && value ? value : null;
  };
  return {
    status: answer('status'),
    income: answer('income'),
    goal: answer('goal'),
    household: answer('household'),
  };
};

export const answerCount = (profile: FinancialProfile) => Object.values(profile).filter(Boolean).length;

/** Situation écrite à la main, et non choisie dans la liste. */
export const isFreeStatus = ({ key, choices }: ProfileQuestion, answer: string | null) =>
  key === 'status' && !!answer && (answer === OTHER || !choices.some((c) => c.id === answer));

/** Réponse telle qu'on la lit, ou `null` si la question a été passée. */
export const answerLabel = (question: ProfileQuestion, answer: string | null) => {
  if (!answer) return null;
  const choice = question.choices.find((c) => c.id === answer);
  if (choice) return choice.label;
  return question.key === 'status' ? answer : null;
};
