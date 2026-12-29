import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { type Glyph, Icon } from '../ui/Icon';
import { Press } from '../ui/Press';
import { Txt } from '../ui/Txt';
import type { TabParamList } from './types';

const TABS: Record<keyof TabParamList, { label: string; icon: Glyph }> = {
  Home: { label: 'Accueil', icon: 'home' },
  Operations: { label: 'Opérations', icon: 'swap-vertical' },
  Budgets: { label: 'Budgets', icon: 'pie-chart' },
  Coach: { label: 'Coach', icon: 'chatbubbles' },
};
const MIDDLE = 2;

/** Hauteur de la barre, sans la zone réservée au système. */
export const TAB_BAR_HEIGHT = 64;

type Props = BottomTabBarProps & { onAdd: () => void };

/** Quatre onglets, et « Ajouter » au centre. */
export const TabBar = ({ state, navigation, onAdd }: Props) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const tabs = state.routes.map((route, index) => {
    const { label, icon } = TABS[route.name as keyof TabParamList];
    const focused = state.index === index;
    const color = focused ? 'primary' : 'textSecondary';

    const onPress = () => {
      const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
      if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
    };

    return (
      <Press
        key={route.key}
        onPress={onPress}
        accessibilityRole="tab"
        accessibilityLabel={label}
        accessibilityState={{ selected: focused }}
        style={styles.tab}
      >
        <Icon name={icon} color={color} />
        <Txt type="caption" color={color} numberOfLines={1} maxFontSizeMultiplier={1.3}>
          {label}
        </Txt>
      </Press>
    );
  });

  tabs.splice(
    MIDDLE,
    0,
    <View key="add" style={styles.tab}>
      <Press
        onPress={onAdd}
        accessibilityLabel="Ajouter"
        style={[styles.add, { backgroundColor: colors.primary }]}
      >
        <Icon name="add" color="onPrimary" />
      </Press>
    </View>,
  );

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel="Navigation principale"
      style={[
        styles.bar,
        { paddingBottom: insets.bottom, backgroundColor: colors.card, boxShadow: colors.barShadow },
      ]}
    >
      {tabs}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: { flexDirection: 'row' },
  tab: { flex: 1, height: TAB_BAR_HEIGHT, alignItems: 'center', justifyContent: 'center', gap: 4 },
  add: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.card },
});
