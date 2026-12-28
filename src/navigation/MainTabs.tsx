import {
  type MaterialTopTabBarProps,
  createMaterialTopTabNavigator,
} from '@react-navigation/material-top-tabs';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { BudgetScreen, CoachIAScreen, DashboardScreen, ProfileScreen, TransactionsScreen } from '../screens';
import { TabBar } from './TabBar';
import type { TabParamList } from './types';

const Tab = createMaterialTopTabNavigator<TabParamList>();

type TabIconProps = { focused: boolean; color: string };

const tabIcon = (name: 'home' | 'swap-horizontal' | 'wallet' | 'person') =>
  function TabIcon({ focused, color }: TabIconProps) {
    return <Ionicons name={focused ? name : `${name}-outline`} size={22} color={color} />;
  };

const CoachIcon = ({ focused, color }: TabIconProps) => (
  <MaterialCommunityIcons name={focused ? 'robot' : 'robot-outline'} size={22} color={color} />
);

const renderTabBar = (props: MaterialTopTabBarProps) => <TabBar {...props} />;

export const MainTabs = () => (
  <Tab.Navigator
    tabBarPosition="bottom"
    backBehavior="history"
    tabBar={renderTabBar}
    screenOptions={{ lazy: true }}
  >
    <Tab.Screen
      name="Dashboard"
      component={DashboardScreen}
      options={{ title: 'Accueil', tabBarIcon: tabIcon('home') }}
    />
    <Tab.Screen
      name="Transactions"
      component={TransactionsScreen}
      options={{ title: 'Transactions', tabBarIcon: tabIcon('swap-horizontal') }}
    />
    <Tab.Screen
      name="Budget"
      component={BudgetScreen}
      options={{ title: 'Budget', tabBarIcon: tabIcon('wallet') }}
    />
    <Tab.Screen
      name="Coach"
      component={CoachIAScreen}
      options={{ title: 'Coach IA', tabBarIcon: CoachIcon }}
    />
    <Tab.Screen
      name="Profile"
      component={ProfileScreen}
      options={{ title: 'Profil', tabBarIcon: tabIcon('person') }}
    />
  </Tab.Navigator>
);
