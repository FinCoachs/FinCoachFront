import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';
import type { Operator } from './constants/operators';
import type { TxType } from './constants/transactions';

/** Identifiants de l'API : des UUID. */
export type Id = string;

export type IconName = ComponentProps<typeof Ionicons>['name'];

export type User = {
  id: Id;
  email: string;
  fullName: string;
  hasProfile: boolean;
};

export type Account = {
  id: Id;
  name: string;
  balance: number;
  numero: string;
  /** Null quand le numéro a été généré par l'application. */
  displayNumber: string | null;
  kind: string;
  abbr: string;
  /** Couleurs de la carte. */
  bg: string;
  textColor: string;
};

export type Category = {
  id: Id;
  libelle: string;
  /** Plafond mensuel ; 0 ou null : sans limite. */
  plafond: number | null;
  color: string;
};

/** Saisie du formulaire de catégorie. */
export type CategoryFields = Omit<Category, 'id'>;

/** Catégorie plafonnée et ses dépenses du mois. */
export type Budget = Category & { plafond: number; spent: number; pct: number };

export type Transaction = {
  id: Id;
  name: string;
  viaSms: boolean;
  montant: number;
  type: TxType;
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
  type: TxType;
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
