import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

export type PressProps = Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> };

/** Zone d'appui commune : elle se réduit à 98 % pendant l'appui. */
export const Press = ({ style, accessibilityRole = 'button', ...rest }: PressProps) => (
  <Pressable
    accessibilityRole={accessibilityRole}
    {...rest}
    style={({ pressed }) => [style, pressed && { transform: [{ scale: 0.98 }] }]}
  />
);
