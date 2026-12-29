import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { type ColorName, DURATION, RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useReduceMotion } from '../hooks/useReduceMotion';
import { type Glyph, Icon } from './Icon';
import { Press } from './Press';
import { Txt } from './Txt';

const ARROWS = { forward: 'chevron-forward', down: 'chevron-down', up: 'chevron-up' } as const;

type Props = {
  label: string;
  detail?: string;
  icon?: Glyph;
  iconColor?: ColorName;
  color?: ColorName;
  /** Réglage actuel, écrit à droite. */
  value?: string;
  /** Présent : la ligne est un interrupteur. */
  on?: boolean;
  /** Flèche vers un autre écran, bas ou haut pour un contenu à déplier ou replier, ou rien. */
  arrow?: keyof typeof ARROWS | 'none';
  onPress?: () => void;
  disabled?: boolean;
};

const Switch = ({ on }: { on: boolean }) => {
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();
  const [x] = useState(() => new Animated.Value(on ? 16 : 0));

  useEffect(() => {
    Animated.timing(x, {
      toValue: on ? 16 : 0,
      duration: reduceMotion ? 0 : DURATION.press,
      useNativeDriver: true,
    }).start();
  }, [on, reduceMotion, x]);

  return (
    <View
      aria-hidden
      style={[
        styles.track,
        {
          backgroundColor: on ? colors.primary : 'transparent',
          borderColor: on ? colors.primary : colors.fieldBorder,
        },
      ]}
    >
      <Animated.View
        style={[
          styles.thumb,
          {
            backgroundColor: on ? colors.onPrimary : colors.fieldBorder,
            transform: [{ translateX: x }],
          },
        ]}
      >
        {on && <Icon name="checkmark" size={20} color="primary" />}
      </Animated.View>
    </View>
  );
};

export const SettingRow = ({
  label,
  detail,
  icon,
  iconColor = 'textSecondary',
  color = 'text',
  value,
  on,
  arrow = 'forward',
  onPress,
  disabled = false,
}: Props) => {
  const isSwitch = on !== undefined;
  return (
    <Press
      onPress={onPress}
      disabled={disabled || !onPress}
      accessibilityRole={isSwitch ? 'switch' : onPress ? 'button' : 'text'}
      accessibilityLabel={[label, detail, value].filter(Boolean).join(', ')}
      accessibilityState={isSwitch ? { checked: on, disabled } : { disabled }}
      style={styles.row}
    >
      {icon && <Icon name={icon} color={iconColor} />}
      <View style={value ? styles.textWithValue : styles.text}>
        <Txt color={disabled ? 'textSecondary' : color}>{label}</Txt>
        {!!detail && (
          <Txt type="small" color="textSecondary">
            {detail}
          </Txt>
        )}
      </View>
      {!!value && (
        <Txt type="small" color="textSecondary" align="right" style={styles.value}>
          {value}
        </Txt>
      )}
      {isSwitch && <Switch on={on} />}
      {!isSwitch && onPress && arrow !== 'none' && (
        <Icon name={ARROWS[arrow]} size={20} color="textSecondary" />
      )}
    </Press>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 8 },
  text: { flex: 1, minWidth: 0 },
  // Le libellé garde ses mots entiers : c'est la valeur qui passe à la ligne
  textWithValue: { flexGrow: 1, flexShrink: 0, maxWidth: '70%' },
  value: { flexShrink: 1 },
  track: { width: 48, height: 32, borderWidth: 2, borderRadius: RADIUS.full, padding: 2 },
  thumb: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.full,
  },
});
