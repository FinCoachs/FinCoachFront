import { useEffect } from 'react';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { LockProvider } from './src/context/LockContext';
import { PrivacyProvider } from './src/context/PrivacyContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { AppNavigator, LockGate } from './src/navigation';
import { logError } from './src/services/logger';
import { ToastProvider } from './src/ui/Toast';

SplashScreen.preventAutoHideAsync().catch((e) => logError('splash', e));

const ThemedStatusBar = () => {
  const { isDark } = useTheme();
  return <StatusBar style={isDark ? 'light' : 'dark'} />;
};

export default function App() {
  const [loaded, error] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  // Une police illisible ne doit pas empêcher d'ouvrir l'application : celle du téléphone prend le relais
  const ready = loaded || !!error;

  useEffect(() => {
    if (error) logError('fonts', error);
    if (ready) SplashScreen.hideAsync().catch((e) => logError('splash', e));
  }, [ready, error]);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ThemedStatusBar />
        <PrivacyProvider>
          <AuthProvider>
            <LockProvider>
              <LockGate>
                <ToastProvider>
                  <AppNavigator />
                </ToastProvider>
              </LockGate>
            </LockProvider>
          </AuthProvider>
        </PrivacyProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
