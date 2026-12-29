import { getErrorData, getErrorMessage, hasFieldError } from '../services/api';
import { plural } from './format';

/** Réponse attendue du serveur quand un code est refusé. */
type CodeRefusal = { essais_restants?: number; expire?: boolean };

/** Ce qu'il faut dire d'un code refusé. `spent` : il faut en demander un autre. */
export const readCodeError = (error: unknown): { message: string; spent: boolean } => {
  const { essais_restants: left, expire } = getErrorData<CodeRefusal>(error) ?? {};
  if (expire) {
    return { message: 'Ce code a expiré au bout de 10 minutes. Demandez-en un nouveau.', spent: true };
  }
  if (left === 0) return { message: 'Trop d’essais. Demandez un nouveau code.', spent: true };
  if (hasFieldError(error, 'code') || left !== undefined) {
    const remaining = left ? ` Il reste ${plural(left, 'essai')}.` : '';
    return { message: `Code incorrect.${remaining}`, spent: false };
  }
  return {
    message: getErrorMessage(error, 'Le service ne répond pas. Réessayez dans un instant.'),
    spent: false,
  };
};
