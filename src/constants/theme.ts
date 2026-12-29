import { Platform, type TextStyle } from 'react-native';

// ============================================================
// SYSTÈME DE DESIGN — FINCOACH
// Les valeurs viennent de la page « Fondations » de la maquette.
// ============================================================

const DARK = {
  background: '#070E1C',
  card: '#101D30',
  field: '#0D1928',
  /** Élément choisi, fond d'une étiquette, filet entre deux lignes. */
  surfaceHigh: '#1E2D42',
  /** Partie vide d'une barre. */
  track: '#1E2D42',
  text: '#E2E8F8',
  textSecondary: '#8BA3BF',
  /** Exemple dans un champ vide. */
  placeholder: '#7F93AD',
  fieldBorder: '#5F7690',
  primary: '#3DE8A0',
  onPrimary: '#002817',
  income: '#00C47A',
  danger: '#FF5C5C',
  warning: '#F5B731',
  /** Transferts et messages neutres. */
  transfer: '#7DB7FF',
  overlay: 'rgba(7, 14, 28, 0.64)',
  /** En sombre, une surface plus claire suffit ; en clair, une ombre légère. */
  cardShadow: '0 0 0 rgba(0, 0, 0, 0)',
  barShadow: '0 0 0 rgba(0, 0, 0, 0)',
};

type BaseColors = typeof DARK;

const LIGHT: BaseColors = {
  background: '#EFF3FF',
  card: '#FFFFFF',
  field: '#EBF0FF',
  surfaceHigh: '#E2E9F8',
  track: '#CBD6EA',
  text: '#0B1626',
  textSecondary: '#3B5270',
  placeholder: '#5A6E88',
  fieldBorder: '#73869F',
  primary: '#00754E',
  onPrimary: '#FFFFFF',
  income: '#006644',
  danger: '#B83227',
  warning: '#964B00',
  transfer: '#1F5FBF',
  overlay: 'rgba(7, 14, 28, 0.64)',
  cardShadow: '0 1px 4px rgba(11, 22, 38, 0.08)',
  barShadow: '0 -1px 4px rgba(11, 22, 38, 0.08)',
};

// Noms employés par les écrans pas encore refaits. À supprimer avec le dernier d'entre eux.
const withLegacyNames = (c: BaseColors) => ({
  ...c,
  surface: c.card,
  surfaceContainerHigh: c.surfaceHigh,
  primaryDark: c.income,
  secondary: c.warning,
  glassBg: c.card,
  glassBorder: c.surfaceHigh,
  textPrimary: c.text,
  cardBg: c.card,
  inputBg: c.field,
  border: c.surfaceHigh,
  borderLight: c.surfaceHigh,
  divider: c.surfaceHigh,
  expense: c.danger,
  success: c.primary,
  onDanger: c.background,
});

export type Colors = ReturnType<typeof withLegacyNames>;
export type ColorName = Exclude<keyof BaseColors, 'cardShadow' | 'barShadow'>;

export const DARK_COLORS: Colors = withLegacyNames(DARK);
export const LIGHT_COLORS: Colors = withLegacyNames(LIGHT);

// ── Teintes des catégories et des opérateurs ──────────────
// La version claire dépasse 3:1 sur blanc. Une pastille d'opérateur garde la
// version sombre, plus vive, dans les deux thèmes.
export const TINTS = {
  menthe: { label: 'Menthe', dark: '#44F3A9', light: '#00875A' },
  ambre: { label: 'Ambre', dark: '#FFBA4B', light: '#B26A00' },
  corail: { label: 'Corail', dark: '#FF6B6B', light: '#D13B3B' },
  bleu: { label: 'Bleu', dark: '#64B5F6', light: '#1C74C4' },
  mauve: { label: 'Mauve', dark: '#CE93D8', light: '#9C4DAF' },
  sarcelle: { label: 'Sarcelle', dark: '#80CBC4', light: '#2C7F78' },
  jaune: { label: 'Jaune', dark: '#FFCC02', light: '#8F7200' },
  rose: { label: 'Rose', dark: '#F48FB1', light: '#C93C72' },
  peche: { label: 'Pêche', dark: '#FFAB91', light: '#C2542F' },
  ciel: { label: 'Ciel', dark: '#4FC3F7', light: '#0A7FA8' },
  sauge: { label: 'Sauge', dark: '#A5D6A7', light: '#4B8A4E' },
  vert: { label: 'Vert', dark: '#00D68F', light: '#5E7D00' },
} as const;

export type Tint = keyof typeof TINTS;
export const TINT_NAMES = Object.keys(TINTS) as Tint[];
/** Texte posé sur une pastille d'opérateur. */
export const ON_TINT = '#070E1C';

// ── Textes ────────────────────────────────────────────────
// Un fichier par graisse : `fontWeight` ne choisit pas la bonne police sur Android.
export const FONTS = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

export const TYPE = {
  amountLarge: { fontFamily: FONTS.bold, fontSize: 40, lineHeight: 48, letterSpacing: -0.8 },
  amount: { fontFamily: FONTS.bold, fontSize: 28, lineHeight: 36, letterSpacing: -0.28 },
  title: { fontFamily: FONTS.bold, fontSize: 22, lineHeight: 28 },
  heading: { fontFamily: FONTS.semibold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: FONTS.regular, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: FONTS.semibold, fontSize: 16, lineHeight: 24 },
  small: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 20 },
  smallMedium: { fontFamily: FONTS.medium, fontSize: 14, lineHeight: 20 },
  smallStrong: { fontFamily: FONTS.semibold, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: FONTS.medium, fontSize: 12, lineHeight: 16 },
} satisfies Record<string, TextStyle>;

export type TypeName = keyof typeof TYPE;

// ── Formes et mouvement ───────────────────────────────────
// Espaces permis : 4, 8, 12, 16, 20, 24, 32, 48. Rien entre deux.
export const GUTTER = 16;
export const BLOCK_GAP = 32;
/** Hauteur de la barre d'onglets, sans la zone réservée au système. */
export const TAB_BAR_HEIGHT = 64;

export const RADIUS = { badge: 8, field: 14, card: 20, sheet: 24, full: 999 };

/** Durées en millisecondes. */
export const DURATION = { press: 150, move: 250, toast: 5000 };

// ── Ombres par thème ──────────────────────────────────────
export const getShadow = (isDark: boolean) =>
  isDark
    ? {
        sm: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.3,
          shadowRadius: 6,
          elevation: 4,
        },
        md: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.35,
          shadowRadius: 12,
          elevation: 8,
        },
        lg: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.4,
          shadowRadius: 20,
          elevation: 14,
        },
        glow: (color: string) => ({
          shadowColor: color,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.35,
          shadowRadius: 14,
          elevation: 8,
        }),
      }
    : {
        sm: {
          shadowColor: '#0A1E50',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.07,
          shadowRadius: 4,
          elevation: 2,
        },
        md: {
          shadowColor: '#0A1E50',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.09,
          shadowRadius: 10,
          elevation: 4,
        },
        lg: {
          shadowColor: '#0A1E50',
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.11,
          shadowRadius: 16,
          elevation: 6,
        },
        glow: (color: string) => ({
          shadowColor: color,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.18,
          shadowRadius: 10,
          elevation: 4,
        }),
      };

// ── Espacement ────────────────────────────────────────────
export const SPACING = {
  base: 4,
  gutter: 12,
  stackSm: 8,
  stackMd: 16,
  stackLg: 24,
  marginX: 20,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BORDER_RADIUS = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 24,
  full: 9999,
};

// Le navigateur dessine son propre contour autour du champ actif. « none » n'existe que sur le web.
export const NO_WEB_OUTLINE = Platform.select({ web: { outlineStyle: 'none' }, default: {} }) as TextStyle;
