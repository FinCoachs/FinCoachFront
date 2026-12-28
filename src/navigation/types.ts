import type { MaterialTopTabScreenProps } from '@react-navigation/material-top-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Welcome: undefined;
  Signup: undefined;
  Login: undefined;
  ProfileSetup: undefined;
  Main: undefined;
  AddTransaction: undefined;
  SmsImport: undefined;
  Recommandations: undefined;
  Reports: undefined;
  Alerts: undefined;
};

export type TabParamList = {
  Dashboard: undefined;
  Transactions: undefined;
  Budget: undefined;
  Coach: undefined;
  Profile: undefined;
};

export type StackProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;

/** Props d'un onglet, qui peut aussi ouvrir les écrans de la pile. */
export type TabProps<T extends keyof TabParamList> = CompositeScreenProps<
  MaterialTopTabScreenProps<TabParamList, T>,
  NativeStackScreenProps<RootStackParamList, 'Main'>
>;
