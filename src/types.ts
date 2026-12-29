import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';
import type { CategoryStyle } from './constants/categories';
import type { Operator } from './constants/operators';
import type { Tint } from './constants/theme';
import type { EntryType, TxType } from './constants/transactions';
import type { Consents } from './utils/consents';

/** Identifiants de l'API : des UUID. */
export type Id = string;

export type IconName = ComponentProps<typeof Ionicons>['name'];

/** Réponse à chaque question, ou `null` si elle a été passée. */
export type FinancialProfile = {
  status: string | null;
  income: string | null;
  goal: string | null;
  household: string | null;
};

export type User = {
  id: Id;
  email: string;
  fullName: string;
  /** Photo du compte Google. */
  photo: string | null;
  /** Réponses aux questions facultatives, transmises au coach. */
  profile: FinancialProfile;
  emailVerified: boolean;
  /** Le serveur sait envoyer un code à une adresse. */
  canVerifyEmail: boolean;
  /** Absent tant que le serveur ne le dit pas. Faux : compte ouvert avec Google, sans mot de passe. */
  hasPassword?: boolean;
  consents: Consents;
};

export type Account = {
  id: Id;
  name: string;
  balance: number;
  numero: string;
  /** Null quand le numéro a été généré par l'application. */
  displayNumber: string | null;
  kind: string;
  /** Teinte de la pastille. */
  tint: Tint;
  /** Hors du solde total et des choix de compte ; son historique reste. */
  archived: boolean;
  /** Couleur des écrans pas encore refaits. */
  bg: string;
};

export type Category = CategoryStyle & {
  id: Id;
  libelle: string;
  /** Plafond mensuel ; 0 ou null : sans limite. */
  plafond: number | null;
  /** Null si on ne le sait pas : la catégorie est alors proposée partout. */
  type: EntryType | null;
  /** Couleur des écrans pas encore refaits. */
  color: string;
};

/** Saisie du formulaire de catégorie. */
export type CategoryFields = Omit<Category, 'id' | 'color'>;

/** Catégorie plafonnée et ses dépenses du mois. */
export type Budget = Category & { plafond: number; spent: number; pct: number };

export type Transaction = {
  id: Id;
  name: string;
  /** Texte saisi, vide si `name` vient de la catégorie. */
  description: string;
  viaSms: boolean;
  /** Opération lue dans un SMS, puis confirmée par la personne. */
  verified?: boolean;
  /** Toujours positif, sauf pour une correction de solde. */
  montant: number;
  type: TxType;
  /** Frais d'un transfert, en plus du montant. */
  fees?: number;
  /** Compte qui reçoit un transfert. */
  toAccount?: { id: Id; name: string } | null;
  categorie: string;
  categorie_id: Id | null;
  source: string;
  compte_id: Id | null;
  date: Date;
};

/** Opération lue dans un SMS, pas encore importée. */
export type SmsTransaction = {
  /** Empreinte du SMS, qui sert d'identifiant. */
  hash: string;
  type: EntryType;
  montant: number;
  operator: Operator;
  source: string;
  name: string;
  isWithdrawal: boolean;
  date: Date;
  /** Solde annoncé par le SMS. */
  balance: number | null;
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  /** Heure d'envoi ; absente dans l'historique. */
  time?: string;
  /** Réponse en cours de réception. */
  pending?: boolean;
  error?: string;
};
