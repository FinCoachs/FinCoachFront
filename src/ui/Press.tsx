import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

export type PressProps = Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> };

/** Zone d'appui commune : elle se réduit à 98 % pendant l'appui. */
export const Press = ({
  style,
  accessibilityRole = 'button',
  accessibilityState: state,
  ...rest
}: PressProps) => (
  <Pressable
    accessibilityRole={accessibilityRole}
    // Le web ne lit que ces attributs, et le téléphone les comprend aussi
    aria-checked={state?.checked}
    aria-selected={state?.selected}
    aria-expanded={state?.expanded}
    aria-busy={state?.busy}
    aria-disabled={state?.disabled ?? undefined}
    {...rest}
    style={({ pressed }) => [style, pressed && { transform: [{ scale: 0.98 }] }]}
  />
);
