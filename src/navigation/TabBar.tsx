import { useEffect, useState } from 'react';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DURATION, RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useReduceMotion } from '../hooks/useReduceMotion';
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

type Props = BottomTabBarProps & {
  /** Panneau « Ajouter » ouvert : le plus devient une croix. */
  adding: boolean;
  onAdd: () => void;
  /** Un onglet vient d'être choisi. */
  onLeave: () => void;
};

/** Quatre onglets, et « Ajouter » au centre. */
export const TabBar = ({ state, navigation, adding, onAdd, onLeave }: Props) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const [turn] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(turn, {
      toValue: adding ? 1 : 0,
      duration: reduceMotion ? 0 : DURATION.move,
      easing: Easing.bezier(0.2, 0.8, 0.2, 1),
      useNativeDriver: true,
    }).start();
  }, [adding, reduceMotion, turn]);
  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] });

  const tabs = state.routes.map((route, index) => {
    const { label, icon } = TABS[route.name as keyof TabParamList];
    const focused = state.index === index;
    const color = focused ? 'primary' : 'textSecondary';

    const onPress = () => {
      onLeave();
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
        accessibilityLabel={adding ? 'Fermer le panneau Ajouter' : 'Ajouter'}
        accessibilityState={{ expanded: adding }}
        style={[styles.add, { backgroundColor: colors.primary }]}
      >
        <Animated.View style={{ transform: [{ rotate }] }}>
          <Icon name="add" color="onPrimary" />
        </Animated.View>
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
