/**
 * Journal de développement. N'affiche que le statut et le message : jamais le
 * corps d'une réponse, un jeton ou une donnée financière. Muet en production.
 */
export const logError = (scope, error) => {
  if (!__DEV__) return;
  const status = error?.response?.status;
  console.warn(`[${scope}]${status ? ` HTTP ${status}` : ''} ${error?.message ?? error}`);
};
