import { type BottomTabBarProps, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BudgetScreen, CoachIAScreen, DashboardScreen, TransactionsScreen } from '../screens';
import { TabBar } from './TabBar';
import type { StackProps, TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();

export const MainTabs = ({ navigation }: StackProps<'Main'>) => {
  const renderTabBar = (props: BottomTabBarProps) => (
    <TabBar {...props} onAdd={() => navigation.navigate('AddTransaction')} />
  );
  return (
    <Tab.Navigator
      backBehavior="history"
      tabBar={renderTabBar}
      screenOptions={{ headerShown: false, animation: 'fade' }}
    >
      <Tab.Screen name="Home" component={DashboardScreen} />
      <Tab.Screen name="Operations" component={TransactionsScreen} />
      <Tab.Screen name="Budgets" component={BudgetScreen} />
      <Tab.Screen name="Coach" component={CoachIAScreen} />
    </Tab.Navigator>
  );
};
