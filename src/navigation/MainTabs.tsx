import { useCallback, useState } from 'react';
import { type BottomTabBarProps, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AddAccountSheet } from '../components/dashboard/AddAccountSheet';
import { BudgetScreen, CoachIAScreen, DashboardScreen, TransactionsScreen } from '../screens';
import { TAB_BAR_HEIGHT } from '../constants/theme';
import { useToastInset } from '../ui/Toast';
import { AddMenu } from './AddMenu';
import { AddPanel } from './AddPanel';
import { TabBar } from './TabBar';
import type { StackProps, TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();

export const MainTabs = ({ navigation }: StackProps<'Main'>) => {
  const [adding, setAdding] = useState(false);
  const [addingAccount, setAddingAccount] = useState(false);
  const insets = useSafeAreaInsets();
  useToastInset(TAB_BAR_HEIGHT + insets.bottom);
  const close = useCallback(() => setAdding(false), []);

  const renderTabBar = (props: BottomTabBarProps) => (
    <TabBar {...props} adding={adding} onAdd={() => setAdding(!adding)} onLeave={close} />
  );

  return (
    <View style={styles.fill}>
      <Tab.Navigator
        backBehavior="history"
        tabBar={renderTabBar}
        // Derrière le panneau ouvert, l'écran n'est plus lu
        screenLayout={({ children }) => (
          <View
            style={styles.fill}
            aria-hidden={adding}
            importantForAccessibility={adding ? 'no-hide-descendants' : 'auto'}
          >
            {children}
          </View>
        )}
        screenOptions={{ headerShown: false, animation: 'fade' }}
      >
        <Tab.Screen name="Home" component={DashboardScreen} />
        <Tab.Screen name="Operations" component={TransactionsScreen} />
        <Tab.Screen name="Budgets" component={BudgetScreen} />
        <Tab.Screen name="Coach" component={CoachIAScreen} />
      </Tab.Navigator>

      <AddPanel visible={adding} onClose={close}>
        <AddMenu
          onNavigate={(...args) => {
            close();
            (navigation.navigate as (...a: unknown[]) => void)(...args);
          }}
          onAddAccount={() => {
            close();
            setAddingAccount(true);
          }}
        />
      </AddPanel>
      <AddAccountSheet visible={addingAccount} onClose={() => setAddingAccount(false)} />
    </View>
  );
};

const styles = StyleSheet.create({ fill: { flex: 1 } });
