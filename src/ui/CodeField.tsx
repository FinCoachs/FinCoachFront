import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, TextInput, View } from 'react-native';
import { type Colors, DURATION, RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useReduceMotion } from '../hooks/useReduceMotion';
import { FieldMessage } from './FieldMessage';
import { Txt } from './Txt';

export const CODE_LENGTH = 6;
const CELLS = Array.from({ length: CODE_LENGTH }, (_, i) => i);

type Props = {
  value: string;
  /** Absent quand le code se tape sur le pavé de l'écran, et non sur le clavier. */
  onChange?: (code: string) => void;
  error?: string | null;
  disabled?: boolean;
  /** Affiche des points à la place des chiffres. */
  masked?: boolean;
  label?: string;
  autoFocus?: boolean;
};

const edge = (c: Colors, active: boolean, { error, disabled }: { error: boolean; disabled: boolean }) => {
  if (error) return { borderWidth: 2, borderColor: c.danger };
  if (active) return { borderWidth: 2, borderColor: c.primary };
  return { borderWidth: 1, borderColor: disabled ? c.surfaceHigh : c.fieldBorder };
};

/** Code à 6 chiffres. Un code faux fait trembler les cases, avec la raison dessous. */
export const CodeField = ({
  value,
  onChange,
  error,
  disabled = false,
  masked = false,
  label = 'Code à 6 chiffres',
  autoFocus = false,
}: Props) => {
  const { colors } = useTheme();
  const reduceMotion = useReduceMotion();
  const [shake] = useState(() => new Animated.Value(0));
  const input = useRef<TextInput>(null);

  useEffect(() => {
    if (!error || reduceMotion) return;
    const step = (toValue: number) =>
      Animated.timing(shake, { toValue, duration: DURATION.move / 5, useNativeDriver: true });
    Animated.sequence([-4, 4, -4, 4, 0].map(step)).start();
  }, [error, reduceMotion, shake]);

  return (
    <View style={styles.field}>
      <Animated.View
        style={[styles.cells, { transform: [{ translateX: shake }] }]}
        accessible={!onChange}
        accessibilityLabel={onChange ? undefined : `${label}, ${value.length} chiffres saisis`}
      >
        {CELLS.map((i) => (
          <View
            key={i}
            aria-hidden
            style={[
              styles.cell,
              { backgroundColor: colors.field },
              edge(colors, !disabled && i === value.length, { error: !!error, disabled }),
            ]}
          >
            <Txt type="title" tabular maxFontSizeMultiplier={1.3}>
              {value[i] ? (masked ? '•' : value[i]) : ''}
            </Txt>
          </View>
        ))}
        {onChange && (
          <TextInput
            ref={input}
            value={value}
            onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, CODE_LENGTH))}
            editable={!disabled}
            autoFocus={autoFocus}
            keyboardType="number-pad"
            inputMode="numeric"
            textContentType="oneTimeCode"
            autoComplete={masked ? 'off' : 'one-time-code'}
            maxLength={CODE_LENGTH}
            caretHidden
            accessibilityLabel={label}
            accessibilityHint={error || undefined}
            style={styles.input}
          />
        )}
      </Animated.View>
      <FieldMessage error={error} />
    </View>
  );
};

const styles = StyleSheet.create({
  field: { gap: 8 },
  cells: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  cell: {
    flex: 1,
    maxWidth: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.field,
  },
  input: { ...StyleSheet.absoluteFill, opacity: 0 },
});
