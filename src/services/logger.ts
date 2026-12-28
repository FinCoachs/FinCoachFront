import axios from 'axios';

/**
 * Journal de développement. N'affiche que le statut et le message : jamais le
 * corps d'une réponse, un jeton ou une donnée financière. Muet en production.
 */
export const logError = (scope: string, error: unknown) => {
  if (!__DEV__) return;
  const status = axios.isAxiosError(error) ? error.response?.status : undefined;
  const message = error instanceof Error ? error.message : String(error);
  console.warn(`[${scope}]${status ? ` HTTP ${status}` : ''} ${message}`);
};
