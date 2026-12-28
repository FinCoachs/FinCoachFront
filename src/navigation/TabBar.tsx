import { Animated, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import type { MaterialTopTabBarProps } from '@react-navigation/material-top-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { createThemedStyles } from '../utils/themedStyles';

/** Barre d'onglets du bas ; l'indicateur suit le doigt pendant le balayage. */
export const TabBar = ({ state, descriptors, navigation, position }: MaterialTopTabBarProps) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const insets = useSafeAreaInsets();
  const tabWidth = useWindowDimensions().width / state.routes.length;
  const translateX = Animated.multiply(position, tabWidth);

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom }]} accessibilityRole="tablist">
      <Animated.View style={[styles.indicator, { width: tabWidth, transform: [{ translateX }] }]} />
      {state.routes.map((route, index) => {
        const { title, tabBarIcon } = descriptors[route.key].options;
        const focused = state.index === index;
        const color = focused ? colors.primary : colors.textSecondary;

        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
        };

        return (
          <TouchableOpacity
            key={route.key}
            style={styles.tab}
            onPress={onPress}
            activeOpacity={0.75}
            accessibilityRole="tab"
            accessibilityLabel={title}
            accessibilityState={{ selected: focused }}
          >
            {tabBarIcon?.({ focused, color })}
            <Text style={[styles.label, { color }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
              {title}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    bar: {
      flexDirection: 'row',
      backgroundColor: colors.surface,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    indicator: {
      position: 'absolute',
      top: 0,
      left: 0,
      bottom: 0,
      borderTopWidth: 3,
      borderTopColor: colors.primary,
      backgroundColor: `${colors.primary}14`,
    },
    tab: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 3,
      minHeight: 56,
      paddingVertical: 8,
    },
    label: { fontSize: 11, fontWeight: '600' },
  }),
);
