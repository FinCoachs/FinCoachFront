// Toutes les routes de l'API utilisées par l'application, regroupées par ressource.
import type { Tint } from '../constants/theme';
import type { AccountType } from '../constants/accounts';
import type { AxiosResponse } from 'axios';
import type { EntryType, TxType } from '../constants/transactions';
import type { FinancialProfile, Id } from '../types';
import type { ConsentKind } from '../utils/consents';
import { deviceName } from './device';
import api from './api';

// ── Réponses de l'API ────────────────────────────────────────────────────────

type Envelope<T> = { data: T };

export type ApiUser = {
  id: Id;
  name: string | null;
  email: string | null;
  profil: unknown;
  avatar?: string | null;
  /** Attendu du backend : `false` tant que le code reçu par e-mail n'est pas saisi. */
  email_verifie?: boolean;
  a_mot_de_passe?: boolean;
  consentements?: Partial<Record<ConsentKind, { accorde: boolean; le: string }>>;
};
export type ApiSession = { token: string; user: ApiUser };
export type ApiDevice = {
  id: Id;
  /** Modèle envoyé à la connexion. */
  nom: string;
  /** Celui qui fait la demande. */
  actuel: boolean;
  /** Date et heure ISO de la dernière activité. */
  actif_le: string | null;
};
export type ApiAccount = {
  id: Id;
  libelle: string;
  numero: string;
  solde: number | null;
  // Attendus du backend, absents aujourd'hui (voir docs/contrat-api-refonte.md)
  type?: AccountType | null;
  couleur?: string | null;
  ordre?: number | null;
  archive?: boolean;
};
export type ApiCategory = {
  id: Id;
  libelle: string;
  plafond: number | null;
  // Attendus du backend, absents aujourd'hui (voir docs/contrat-api-refonte.md)
  type?: EntryType | null;
  icone?: string | null;
  couleur?: string | null;
};
export type ApiTransaction = {
  id: Id;
  montant: number;
  type: TxType;
  description: string | null;
  date: string;
  categorie?: { id: Id; libelle: string } | null;
  compte?: { id: Id; libelle: string } | null;
  // Attendus du backend, absents aujourd'hui
  origine?: 'manuel' | 'sms';
  verifiee?: boolean;
  frais?: number | null;
  compte_destination?: { id: Id; libelle: string } | null;
};
export type ApiAlert = {
  id: Id;
  message: string;
  /** « alerte » pour un budget, « info » pour un rapport. */
  type?: string;
  lue: boolean;
  date: string;
  created_at?: string | null;
  categorie_id?: Id | null;
};
export type ApiRecommendation = {
  categorie: string;
  label: string;
  icon: string;
  iconLib: string;
  texte: string;
  temps: string;
};
export type ApiConversation = { id: Id; title: string | null; updated_at: string };
export type ApiMessage = { role: 'user' | 'assistant'; content: string };

// ── Données envoyées ─────────────────────────────────────────────────────────

export type RegisterFields = { name: string; email: string; password: string; password_confirmation: string };
export type PasswordFields = { current_password?: string; password: string; password_confirmation: string };
export type ResetFields = {
  token: string;
  email: string;
  password: string;
  password_confirmation: string;
};
type AccountPayload = {
  libelle: string;
  numero: string;
  type: AccountType;
  couleur: Tint;
  archive: boolean;
};
export type NewAccount = Pick<AccountPayload, 'libelle' | 'numero'> &
  Partial<Pick<AccountPayload, 'type' | 'couleur'>> & { solde_initial: number };
type CategoryPayload = {
  libelle: string;
  plafond: number | null;
  type?: EntryType | null;
  icone?: string;
  couleur?: string;
};
type NewTransaction = {
  montant: number;
  date: string;
  description: string | null;
  type: TxType;
  /** Absente d'un transfert. */
  categorie_id?: Id;
  compte_id: Id;
  // Transfert, attendu du backend : son type est refusé aujourd'hui
  compte_destination_id?: Id;
  frais?: number;
};

const data = <T>(promise: Promise<AxiosResponse<T>>) => promise.then((res) => res.data);
const unwrap = <T>(promise: Promise<AxiosResponse<Envelope<T>>>) => promise.then((res) => res.data.data);

/** Mot de passe, ou jeton d'accès Google comme pour `google`. */
export type DeletionProof = { password: string } | { token: string };

export const authApi = {
  login: (email: string, password: string) =>
    data(api.post<ApiSession>('/login', { email, password, appareil: deviceName() })),
  register: (fields: RegisterFields) =>
    data(api.post<ApiSession>('/register', { ...fields, appareil: deviceName() })),
  google: (accessToken: string) =>
    unwrap(api.post<Envelope<ApiSession>>('/auth/google', { token: accessToken, appareil: deviceName() })),
  logout: () => api.post('/logout', null, { timeout: 8_000 }),
  me: () => unwrap(api.get<Envelope<ApiUser>>('/user')),
  updateInfo: (fields: { name?: string; email?: string }) =>
    unwrap(api.patch<Envelope<ApiUser>>('/user', fields)),
  /** Ferme aussi les sessions des autres appareils. */
  updatePassword: (fields: PasswordFields) => data(api.patch('/user/password', fields)),
  /** Efface le compte et tout son contenu. Attendue du backend, absente aujourd'hui, comme la suivante. */
  deleteAccount: (proof: DeletionProof) => data(api.delete('/user', { data: proof })),
  checkPassword: (password: string) => data(api.post('/user/password/verifier', { password })),
  // Les trois routes suivantes sont attendues du backend, absentes aujourd'hui
  /** Envoie un code à la nouvelle adresse. L'ancienne reste active tant qu'il n'est pas saisi. */
  changeEmail: (fields: { email: string; password: string }) => data(api.post('/user/email', fields)),
  sendEmailCode: () => data(api.post('/user/email/code')),
  verifyEmail: (code: string) => unwrap(api.post<Envelope<ApiUser>>('/user/email/verifier', { code })),
  /** Même réponse que l'adresse ait un compte ou non. Attendue du backend, comme la suivante. */
  sendResetCode: (email: string) => data(api.post('/forgot-password/code', { email })),
  verifyResetCode: (email: string, code: string) =>
    data(api.post<{ token: string }>('/forgot-password/verifier', { email, code })),
  /** Ferme aussi toutes les sessions ouvertes. */
  resetPassword: (fields: ResetFields) => data(api.post('/reset-password', fields)),
  /** Le backend attend une chaîne, pas un objet. Sans aucune réponse, il n'en garde rien. */
  updateProfile: (profile: FinancialProfile) => {
    const empty = Object.values(profile).every((answer) => answer === null);
    return data(api.patch('/user/profil', { profil: empty ? null : JSON.stringify(profile) }));
  },
  /** Attendue du backend, absente aujourd'hui. Il garde la date de chaque décision. */
  saveConsent: (type: ConsentKind, accorde: boolean) =>
    data(api.post('/user/consentements', { type, accorde })),
  savePushToken: (token: string) => data(api.post('/user/push-token', { token })),
};

/** Attendue du backend, absente aujourd'hui. */
export const devicesApi = {
  list: () => unwrap(api.get<Envelope<ApiDevice[]>>('/user/appareils')),
  disconnect: (id: Id) => data(api.delete(`/user/appareils/${id}`)),
  disconnectOthers: () => data(api.delete('/user/appareils')),
};

export const accountsApi = {
  list: () => unwrap(api.get<Envelope<ApiAccount[]>>('/comptes/')),
  create: (fields: NewAccount) => unwrap(api.post<Envelope<ApiAccount>>('/comptes/', fields)),
  // Les deux routes suivantes sont attendues du backend, absentes aujourd'hui
  update: (id: Id, fields: Partial<AccountPayload>) =>
    unwrap(api.patch<Envelope<ApiAccount>>(`/comptes/${id}`, fields)),
  reorder: (ids: Id[]) => data(api.put('/comptes/ordre', { ids })),
  remove: (id: Id) => data(api.delete(`/comptes/${id}`)),
};

export const categoriesApi = {
  // Le backend répond 404 quand l'utilisateur n'a encore aucune catégorie
  list: () =>
    data(
      api.get<Partial<Envelope<ApiCategory[]>>>('/budgets/categories', {
        validateStatus: (s) => s === 200 || s === 404,
      }),
    ).then((r) => r.data ?? []),
  create: (fields: CategoryPayload) => unwrap(api.post<Envelope<ApiCategory>>('/budgets/', fields)),
  update: (id: Id, fields: CategoryPayload) => data(api.put(`/budgets/${id}`, fields)),
  /** Déplace toutes les opérations vers une autre catégorie. Route attendue par la refonte. */
  moveOperations: (id: Id, vers: Id) => data(api.post(`/budgets/${id}/reclasser`, { vers })),
  /** Le serveur efface aussi les opérations restées dans la catégorie. */
  remove: (id: Id) => data(api.delete(`/budgets/${id}`)),
};

export const transactionsApi = {
  list: (limit: number) =>
    unwrap(api.get<Envelope<ApiTransaction[]>>('/transactions/', { params: { limit } })),
  create: (fields: NewTransaction) => unwrap(api.post<Envelope<ApiTransaction>>('/transactions/', fields)),
  // Les deux routes suivantes sont attendues du backend, absentes aujourd'hui
  update: (id: Id, fields: NewTransaction) =>
    unwrap(api.put<Envelope<ApiTransaction>>(`/transactions/${id}`, fields)),
  verify: (id: Id) => data(api.patch(`/transactions/${id}/verifier`)),
  remove: (id: Id) => data(api.delete(`/transactions/${id}`)),
};

export const alertsApi = {
  list: () => unwrap(api.get<Envelope<ApiAlert[]>>('/alertes')),
  /** Attendue du backend, absente aujourd'hui. */
  markRead: (id: Id) => data(api.post(`/alertes/${id}/lire`)),
  markAllRead: () => data(api.post('/alertes/lire')),
};

export const recommendationsApi = {
  list: () => unwrap(api.get<Envelope<ApiRecommendation[]>>('/recommandations')),
};

export const chatApi = {
  conversations: () => unwrap(api.get<Envelope<ApiConversation[]>>('/chat/conversations')),
  messages: (id: Id) => unwrap(api.get<Envelope<ApiMessage[]>>(`/chat/conversations/${id}/messages`)),
  latestId: () =>
    data(api.get<{ conversation_id: Id | null }>('/chat/conversation/latest')).then((r) => r.conversation_id),
  remove: (id: Id) => data(api.delete(`/chat/conversations/${id}`)),
};
