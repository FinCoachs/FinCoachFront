import type { FinancialProfile } from '../services/resources';
import type { Glyph } from '../ui/Icon';
import { formatAmount, formatMoney } from '../utils/format';

export type QuestionKey = keyof FinancialProfile;
type Choice = { id: string; label: string };
export type ProfileQuestion = {
  key: QuestionKey;
  title: string;
  why: string;
  icon: Glyph;
  choices: Choice[];
};

/** Situation libre : la réponse est le texte saisi. */
export const OTHER = 'autre';
export const MAX_STATUS = 60;

const between = (min: number, max: number) => `${formatAmount(min)} à ${formatMoney(max)}`;

/** Une question par écran à l'inscription, puis une par ligne dans le profil. */
export const PROFILE_QUESTIONS: ProfileQuestion[] = [
  {
    key: 'status',
    title: 'Votre situation',
    why: 'Pour adapter les conseils à votre quotidien',
    icon: 'briefcase',
    choices: [
      { id: 'etudiant', label: 'Étudiant' },
      { id: 'salarie', label: 'Salarié' },
      { id: 'freelance', label: 'Freelance / Auto-entrepreneur' },
      { id: OTHER, label: 'Autre' },
    ],
  },
  {
    key: 'income',
    title: 'Revenu mensuel',
    why: 'Transmis au coach pour calibrer ses conseils',
    icon: 'cash',
    choices: [
      { id: 'lt50', label: `Moins de ${formatMoney(50_000)}` },
      { id: '50_150', label: between(50_000, 150_000) },
      { id: '150_350', label: between(150_000, 350_000) },
      { id: '350_700', label: between(350_000, 700_000) },
      { id: 'gt700', label: `Plus de ${formatMoney(700_000)}` },
      { id: 'non_communique', label: 'Je préfère ne pas répondre' },
    ],
  },
  {
    key: 'goal',
    title: 'Objectif principal',
    why: 'Le coach orientera ses conseils vers cet objectif',
    icon: 'pie-chart',
    choices: [
      { id: 'save', label: 'Épargner' },
      { id: 'track', label: 'Suivre mes dépenses' },
      { id: 'budget', label: 'Gérer mes budgets' },
      { id: 'invest', label: 'Investir' },
    ],
  },
  {
    key: 'household',
    title: 'Votre foyer',
    why: 'Pour estimer vos charges fixes',
    icon: 'people',
    choices: [
      { id: 'single', label: 'Seul(e)' },
      { id: 'couple', label: 'En couple' },
      { id: 'family', label: 'Avec enfants' },
      { id: 'extended', label: 'Famille élargie' },
    ],
  },
];

export const EMPTY_PROFILE: FinancialProfile = { status: null, income: null, goal: null, household: null };
