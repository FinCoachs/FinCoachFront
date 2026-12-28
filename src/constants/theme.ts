import { Platform, type TextStyle } from 'react-native';

// ============================================================
// DESIGN SYSTEM — FINCOACH
// Deux thèmes : dark (défaut) et light
// ============================================================

export const DARK_COLORS = {
  // ── Surfaces ────────────────────────────────────────────
  background: '#070E1C',
  surface: '#0B1526',
  surfaceContainerHigh: '#1E2D42',

  // ── Marque ──────────────────────────────────────────────
  primary: '#3DE8A0',
  primaryDark: '#00C47A',

  secondary: '#F5B731',

  // ── Verre / glassmorphisme ───────────────────────────────
  glassBg: 'rgba(16, 29, 48, 0.75)',
  glassBorder: 'rgba(255, 255, 255, 0.07)',

  // ── Texte ───────────────────────────────────────────────
  textPrimary: '#E2E8F8',
  textSecondary: '#8BA3BF',

  // ── Tokens composites ────────────────────────────────────
  cardBg: '#101D30',
  inputBg: '#0D1928',
  border: 'rgba(255, 255, 255, 0.08)',
  borderLight: 'rgba(255, 255, 255, 0.05)',
  divider: 'rgba(255, 255, 255, 0.05)',
  placeholder: 'rgba(139, 163, 191, 0.45)',
  onPrimary: '#002817',

  // ── Sémantique ───────────────────────────────────────────
  income: '#00C47A',
  expense: '#FF5C5C',
  success: '#3DE8A0',
  warning: '#F5B731',
  danger: '#FF5C5C',
  onDanger: '#2A0000',
  overlay: 'rgba(0, 0, 0, 0.6)',
};

export type Colors = typeof DARK_COLORS;

export const LIGHT_COLORS: Colors = {
  // ── Surfaces ────────────────────────────────────────────
  background: '#EFF3FF',
  surface: '#FFFFFF',
  surfaceContainerHigh: '#E2E9F8',

  // ── Marque ──────────────────────────────────────────────
  primary: '#00875A',
  primaryDark: '#006644',

  secondary: '#A85E00',

  // ── Verre / glassmorphisme ───────────────────────────────
  glassBg: 'rgba(255, 255, 255, 0.90)',
  glassBorder: 'rgba(10, 30, 80, 0.09)',

  // ── Texte ───────────────────────────────────────────────
  textPrimary: '#0B1626',
  textSecondary: '#3B5270',

  // ── Tokens composites ────────────────────────────────────
  cardBg: '#FFFFFF',
  inputBg: '#EBF0FF',
  border: 'rgba(10, 30, 80, 0.11)',
  borderLight: 'rgba(10, 30, 80, 0.07)',
  divider: 'rgba(10, 30, 80, 0.08)',
  placeholder: 'rgba(59, 82, 112, 0.50)',
  onPrimary: '#FFFFFF',

  // ── Sémantique ───────────────────────────────────────────
  income: '#006644',
  expense: '#C0392B',
  success: '#00875A',
  warning: '#A35200',
  danger: '#C0392B',
  onDanger: '#FFFFFF',
  overlay: 'rgba(0, 0, 0, 0.45)',
};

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
