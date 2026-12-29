import axios from 'axios';
import { API_URL } from '../config';
import { getToken } from './tokenStorage';

declare module 'axios' {
  export interface AxiosRequestConfig {
    /** Jeton envoyé avec la requête, pour savoir lequel a été refusé. */
    sentToken?: string | null;
    isRetry?: boolean;
  }
}

// Le serveur peut mettre plusieurs dizaines de secondes à se réveiller.
const TIMEOUT_MS = 30_000;
const RETRY_DELAY_MS = 1_000;

const api = axios.create({
  baseURL: API_URL,
  timeout: TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

let onUnauthorized: (() => void) | null = null;

/** AuthContext s'enregistre ici pour fermer la session quand le jeton est refusé. */
export const setUnauthorizedHandler = (handler: (() => void) | null) => {
  onUnauthorized = handler;
};

/** À appeler sur tout 401. Ignoré si le jeton refusé n'est plus celui de la session. */
export const reportUnauthorized = async (rejectedToken: string | null | undefined) => {
  if (rejectedToken && rejectedToken === (await getToken())) onUnauthorized?.();
};

api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  config.sentToken = token;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) return Promise.reject(error);
    const { config, response } = error;

    if (response?.status === 401) await reportUnauthorized(config?.sentToken);

    // Une lecture sans réponse (réseau, délai dépassé) est retentée une fois.
    const canRetry = !response && config?.method === 'get' && !config.isRetry && !axios.isCancel(error);
    if (canRetry) {
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      return api({ ...config, isRetry: true });
    }
    return Promise.reject(error);
  },
);

/** Code HTTP de la réponse, s'il y en a eu une. */
export const getErrorStatus = (error: unknown) =>
  axios.isAxiosError(error) ? error.response?.status : undefined;

/** Contenu de la réponse d'erreur, s'il y en a une. */
export const getErrorData = <T>(error: unknown): T | undefined =>
  axios.isAxiosError<T>(error) ? error.response?.data : undefined;

/** Trop d'essais : secondes à attendre, d'après le serveur. */
export const getRetryDelay = (error: unknown) => {
  if (!axios.isAxiosError(error) || error.response?.status !== 429) return 0;
  return Number(error.response.headers['retry-after']) || 60;
};

/** Route absente du serveur : l'application est plus récente que lui. */
export const isRouteMissing = (error: unknown) => [404, 405].includes(getErrorStatus(error) ?? 0);

/** Le serveur refuse la valeur de ce champ. */
export const hasFieldError = (error: unknown, field: string) =>
  axios.isAxiosError<{ errors?: Record<string, string[]> }>(error) &&
  error.response?.status === 422 &&
  !!error.response.data?.errors?.[field];

/** Message lisible par l'utilisateur. Le détail d'une erreur 5xx n'est jamais affiché. */
export const getErrorMessage = (error: unknown, fallback: string) => {
  if (!axios.isAxiosError<{ message?: string; errors?: Record<string, string[]> }>(error)) return fallback;
  if (!error.response) {
    return error.code === 'ECONNABORTED'
      ? 'Le serveur met trop de temps à répondre. Réessayez dans un instant.'
      : 'Connexion impossible. Vérifiez votre réseau et réessayez.';
  }
  const { status, data } = error.response;
  if (status >= 500) return fallback;
  if (data?.errors) return Object.values(data.errors).flat().join('\n');
  return data?.message || fallback;
};

export default api;
