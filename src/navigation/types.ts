import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { EntryType } from '../constants/transactions';
import type { Id } from '../types';

/** Départ d'une saisie : opération à modifier, type choisi, ou copie d'une opération. */
export type OperationFormParams = {
  id?: Id;
  type?: EntryType;
  montant?: number;
  categoryId?: Id | null;
  accountId?: Id | null;
  description?: string;
};

/** Départ d'un transfert : transfert à modifier, ou comptes et montant déjà connus. */
export type TransferParams = { id?: Id; fromId?: Id | null; toId?: Id | null; montant?: number };

/** Compte à modifier, ou saisie en cours qui attend le nouveau compte. */
export type AccountFormParams = { id?: Id; returnTo?: 'OperationForm' | 'fromId' | 'toId' };

export type RootStackParamList = {
  Welcome: undefined;
  Signup: undefined;
  Login: undefined;
  /** Adresse déjà saisie à la connexion ou à l'inscription. */
  ForgotPassword: { email?: string } | undefined;
  VerifyEmail: undefined;
  ProfileSetup: undefined;
  StartAccounts: undefined;
  StartCategories: undefined;
  Main: NavigatorScreenParams<TabParamList> | undefined;
  Profile: undefined;
  ProfileInfo: undefined;
  FinancialProfile: undefined;
  Security: undefined;
  CoachConsent: undefined;
  PrivacyData: undefined;
  DeleteAccount: undefined;
  ConfirmDeletion: undefined;
  AccountDeleted: undefined;
  Accounts: undefined;
  Account: { id: Id };
  AccountForm: AccountFormParams | undefined;
  Category: { id: Id };
  Operation: { id: Id };
  OperationForm: OperationFormParams | undefined;
  Transfer: TransferParams | undefined;
  SmsImport: undefined;
  Recommandations: undefined;
  Reports: undefined;
  Alerts: undefined;
};

export type TabParamList = {
  Home: undefined;
  Operations: undefined;
  Budgets: undefined;
  Coach: undefined;
};

export type StackProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;

/** Props d'un onglet, qui peut aussi ouvrir les écrans de la pile. */
export type TabProps<T extends keyof TabParamList> = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, T>,
  NativeStackScreenProps<RootStackParamList, 'Main'>
>;
