import axios from 'axios';
import { reportError } from './crashReporter';
import { ExpectedError } from './errors';

/**
 * Point de passage de toutes les erreurs rattrapées.
 *
 * En développement, affiche le statut et le message : jamais le corps d'une
 * réponse, un jeton ou une donnée financière. En production, signale seulement
 * les défauts de l'application, pas les pannes du réseau ou du serveur.
 */
export const logError = (scope: string, error: unknown) => {
  if (__DEV__) {
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`[${scope}]${status ? ` HTTP ${status}` : ''} ${message}`);
    return;
  }
  if (!axios.isAxiosError(error) && !(error instanceof ExpectedError)) reportError(scope, error);
};
