import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import {
  BudgetScreen, CoachIAScreen, DashboardScreen, ProfileScreen, TransactionsScreen,
} from '../screens';
import { TabBar } from './TabBar';

const Tab = createMaterialTopTabNavigator();

const tabOptions = (title, icon, IconSet = Ionicons) => ({
  title,
  tabBarIcon: ({ focused, color }) => (
    <IconSet name={focused ? icon : `${icon}-outline`} size={22} color={color} />
  ),
});

const TABS = [
  { name: 'Dashboard',    component: DashboardScreen,    options: tabOptions('Accueil', 'home') },
  { name: 'Transactions', component: TransactionsScreen, options: tabOptions('Transactions', 'swap-horizontal') },
  { name: 'Budget',       component: BudgetScreen,       options: tabOptions('Budget', 'wallet') },
  { name: 'Coach',        component: CoachIAScreen,      options: tabOptions('Coach IA', 'robot', MaterialCommunityIcons) },
  { name: 'Profile',      component: ProfileScreen,      options: tabOptions('Profil', 'person') },
];

const renderTabBar = (props) => <TabBar {...props} />;

export const MainTabs = () => (
  <Tab.Navigator tabBarPosition="bottom" backBehavior="history" tabBar={renderTabBar} screenOptions={{ lazy: true }}>
    {TABS.map((tab) => <Tab.Screen key={tab.name} {...tab} />)}
  </Tab.Navigator>
);
