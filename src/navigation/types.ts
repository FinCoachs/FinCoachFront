import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { EntryType } from '../constants/transactions';

export type RootStackParamList = {
  Welcome: undefined;
  Signup: undefined;
  Login: undefined;
  ProfileSetup: undefined;
  Main: NavigatorScreenParams<TabParamList> | undefined;
  Profile: undefined;
  AddTransaction: { type?: EntryType } | undefined;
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
