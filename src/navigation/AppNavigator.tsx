import { type ReactElement, useMemo } from 'react';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { Colors } from '../constants/theme';
import { AUTH_STATUS, type AuthStatus, useAuth } from '../context/AuthContext';
import { SessionProviders } from '../context/SessionProviders';
import { useTheme } from '../context/ThemeContext';
import {
  AccountDeletedScreen,
  AccountFormScreen,
  AccountScreen,
  AccountsScreen,
  OperationFormScreen,
  OperationScreen,
  TransferScreen,
  AlertsScreen,
  CategoryScreen,
  CoachConsentScreen,
  ConfirmDeletionScreen,
  DeleteAccountScreen,
  FinancialProfileScreen,
  ForgotPasswordScreen,
  LoginScreen,
  PrivacyDataScreen,
  ProfileInfoScreen,
  ProfileScreen,
  ProfileSetupScreen,
  RecommandationsScreen,
  ReportsScreen,
  SecurityScreen,
  SignupScreen,
  SmsImportScreen,
  StartAccountsScreen,
  StartCategoriesScreen,
  StartupScreen,
  VerifyEmailScreen,
  WelcomeScreen,
} from '../screens';
import { MainTabs } from './MainTabs';
import { navigationRef } from './navigationRef';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const buildNavTheme = (isDark: boolean, colors: Colors) => {
  const base = isDark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.background,
      text: colors.textPrimary,
      border: 'transparent',
      notification: colors.primary,
    },
  };
};

const SIGNED_OUT_SCREENS = (
  <>
    <Stack.Screen name="Welcome" component={WelcomeScreen} />
    <Stack.Screen name="Signup" component={SignupScreen} />
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
  </>
);

const ONBOARDING_SCREENS = (
  <>
    <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
    <Stack.Screen name="StartAccounts" component={StartAccountsScreen} />
    <Stack.Screen name="StartCategories" component={StartCategoriesScreen} />
  </>
);

const SIGNED_IN_SCREENS = (
  <>
    <Stack.Screen name="Main" component={MainTabs} />
    <Stack.Screen name="Accounts" component={AccountsScreen} />
    <Stack.Screen name="Account" component={AccountScreen} />
    <Stack.Screen name="Category" component={CategoryScreen} />
    <Stack.Screen name="Operation" component={OperationScreen} />
    <Stack.Screen
      name="AccountForm"
      component={AccountFormScreen}
      options={{ animation: 'slide_from_bottom' }}
    />
    <Stack.Screen
      name="OperationForm"
      component={OperationFormScreen}
      options={{ animation: 'slide_from_bottom' }}
    />
    <Stack.Screen name="Transfer" component={TransferScreen} options={{ animation: 'slide_from_bottom' }} />
    <Stack.Screen name="SmsImport" component={SmsImportScreen} options={{ animation: 'slide_from_bottom' }} />
    <Stack.Screen name="Profile" component={ProfileScreen} />
    <Stack.Screen name="ProfileInfo" component={ProfileInfoScreen} />
    <Stack.Screen name="FinancialProfile" component={FinancialProfileScreen} />
    <Stack.Screen name="Security" component={SecurityScreen} />
    <Stack.Screen name="PrivacyData" component={PrivacyDataScreen} />
    <Stack.Screen name="DeleteAccount" component={DeleteAccountScreen} />
    <Stack.Screen name="ConfirmDeletion" component={ConfirmDeletionScreen} />
    <Stack.Screen
      name="CoachConsent"
      component={CoachConsentScreen}
      options={{ animation: 'slide_from_bottom' }}
    />
    <Stack.Screen name="Recommandations" component={RecommandationsScreen} />
    <Stack.Screen name="Reports" component={ReportsScreen} />
    <Stack.Screen name="Alerts" component={AlertsScreen} />
  </>
);

// Les écrans disponibles dépendent de l'état de la session : il est impossible
// d'atteindre un écran connecté sans jeton valide, ou l'inverse.
const SCREENS: Partial<Record<AuthStatus, ReactElement>> = {
  [AUTH_STATUS.SIGNED_OUT]: SIGNED_OUT_SCREENS,
  [AUTH_STATUS.UNVERIFIED]: <Stack.Screen name="VerifyEmail" component={VerifyEmailScreen} />,
  [AUTH_STATUS.ONBOARDING]: ONBOARDING_SCREENS,
  [AUTH_STATUS.SIGNED_IN]: SIGNED_IN_SCREENS,
  [AUTH_STATUS.DELETED]: <Stack.Screen name="AccountDeleted" component={AccountDeletedScreen} />,
};

const HAS_DATA = new Set<AuthStatus>([AUTH_STATUS.ONBOARDING, AUTH_STATUS.SIGNED_IN]);

export const AppNavigator = () => {
  const { isDark, colors } = useTheme();
  const { status, user } = useAuth();
  const navTheme = useMemo(() => buildNavTheme(isDark, colors), [isDark, colors]);

  if (!SCREENS[status]) return <StartupScreen />;

  const navigator = (
    <NavigationContainer ref={navigationRef} theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}
      >
        {SCREENS[status]}
      </Stack.Navigator>
    </NavigationContainer>
  );

  // Les premiers pas créent déjà des comptes et des catégories
  return HAS_DATA.has(status) && user ? (
    <SessionProviders key={user.id}>{navigator}</SessionProviders>
  ) : (
    navigator
  );
};
