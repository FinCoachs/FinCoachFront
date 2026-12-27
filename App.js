import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppNavigator } from './src/navigation';
import { CategoriesProvider, useCategories } from './src/context/CategoriesContext';
import { TransactionsProvider, useTransactions } from './src/context/TransactionsContext';
import { AccountProvider } from './src/context/AccountContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { UserProvider } from './src/context/UserContext';
import { NotificationProvider, useNotifications } from './src/context/NotificationContext';

// ── Nettoyage des anciens SMS stockés (Android uniquement) ───────────────────
// Les versions précédentes enregistraient le corps complet des SMS (`rawSms`)
// dans `pending_sms_txs` : on le retire des entrées encore présentes.
const purgeStoredRawSms = async () => {
  try {
    const raw = await AsyncStorage.getItem('pending_sms_txs');
    if (!raw || !raw.includes('"rawSms"')) return;
    const cleaned = JSON.parse(raw).map(({ rawSms, ...tx }) => tx);
    await AsyncStorage.setItem('pending_sms_txs', JSON.stringify(cleaned));
  } catch (_) {
    // Non bloquant : nouvel essai au prochain démarrage
  }
};

if (Platform.OS === 'android') purgeStoredRawSms();

// ── Surveillant des budgets (in-app, web-compatible) ─────────────────────────
const BudgetWatcher = () => {
  const { transactions }                      = useTransactions();
  const { categories }                        = useCategories();
  const { loadAlertes }                       = useNotifications();
  const prevPcts                              = useRef({});

  useEffect(() => {
    let triggered = false;

    categories.forEach((cat) => {
      if (!cat.plafond || cat.plafond <= 0) return;

      const spent = transactions
        .filter((t) => t.categorie === cat.libelle && t.type === 'dépense')
        .reduce((sum, t) => sum + t.montant, 0);

      const pct  = Math.round((spent / cat.plafond) * 100);
      const prev = prevPcts.current[cat.id] ?? 0;

      if ((pct >= 100 && prev < 100) || (pct >= 80 && prev < 80)) {
        triggered = true;
      }

      prevPcts.current[cat.id] = pct;
    });

    // Si un seuil a été franchi, recharger les alertes (le push vient du back)
    if (triggered) loadAlertes();
  }, [transactions, categories, loadAlertes]);

  return null;
};

// ── Contenu principal ─────────────────────────────────────────────────────────
const AppContent = () => {
  const { isDark } = useTheme();
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <BudgetWatcher />
      <AppNavigator />
    </>
  );
};

// ── Root ──────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <UserProvider>
          <AccountProvider>
            <TransactionsProvider>
              <CategoriesProvider>
                <NotificationProvider>
                  <AppContent />
                </NotificationProvider>
              </CategoriesProvider>
            </TransactionsProvider>
          </AccountProvider>
        </UserProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
