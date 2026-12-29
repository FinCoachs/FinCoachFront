import type { Glyph } from '../ui/Icon';
import { TINTS, TINT_NAMES, type Tint } from './theme';
import { type EntryType, TX_TYPE } from './transactions';

export type CategoryStyle = { icon: Glyph; tint: Tint };
export type CategoryModel = CategoryStyle & { name: string; type: EntryType };

const { EXPENSE, INCOME } = TX_TYPE;
const model = (name: string, type: EntryType, tint: Tint, icon: Glyph): CategoryModel => ({
  name,
  type,
  tint,
  icon,
});

/** Frais d'un transfert : ils comptent comme une dépense de cette catégorie. */
export const FEES_CATEGORY = 'Frais bancaires et Mobile Money';

/** Catégories de départ, proposées à l'inscription (B3). */
export const DEFAULT_CATEGORIES: CategoryModel[] = [
  model('Alimentation', EXPENSE, 'ambre', 'restaurant'),
  model('Transport', EXPENSE, 'bleu', 'bus'),
  model('Logement', EXPENSE, 'mauve', 'key'),
  model('Eau et électricité', EXPENSE, 'jaune', 'flash'),
  model('Téléphone et Internet', EXPENSE, 'ciel', 'phone-portrait'),
  model('Santé', EXPENSE, 'corail', 'medkit'),
  model('Éducation', EXPENSE, 'sarcelle', 'school'),
  model('Famille', EXPENSE, 'rose', 'people'),
  model('Loisirs', EXPENSE, 'peche', 'game-controller'),
  model('Shopping', EXPENSE, 'sauge', 'bag-handle'),
  model(FEES_CATEGORY, EXPENSE, 'menthe', 'card'),
  model('Salaire', INCOME, 'vert', 'briefcase'),
  model('Vente et activité', INCOME, 'menthe', 'storefront'),
  model('Aide reçue', INCOME, 'sarcelle', 'gift'),
  model('Autre revenu', INCOME, 'sauge', 'cash'),
];

/** Icônes proposées, avec leur nom pour le lecteur d'écran. */
export const ICON_NAMES = {
  restaurant: 'Repas',
  bus: 'Transport',
  key: 'Clé',
  flash: 'Électricité',
  'phone-portrait': 'Téléphone',
  medkit: 'Santé',
  school: 'École',
  people: 'Famille',
  'game-controller': 'Jeux',
  'bag-handle': 'Achats',
  card: 'Carte',
  briefcase: 'Travail',
  storefront: 'Boutique',
  gift: 'Cadeau',
  cash: 'Argent',
} satisfies Partial<Record<Glyph, string>>;
export type IconChoice = keyof typeof ICON_NAMES;

/** Icône d'une catégorie dont on ne sait rien. */
export const FALLBACK_STYLE: CategoryStyle = { icon: 'grid', tint: 'mauve' };

export const MAX_CATEGORY_NAME = 30;

// Couleurs des écrans pas encore refaits. Les premières servent de couleur par
// défaut, dans l'ordre : deux voisines doivent se distinguer.
export const COLOR_OPTIONS = TINT_NAMES.map((name) => TINTS[name].dark.toLowerCase());
