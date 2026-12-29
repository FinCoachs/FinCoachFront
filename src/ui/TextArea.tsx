import { useState } from 'react';
import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';
import { NO_WEB_OUTLINE, RADIUS, TYPE } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { FieldMessage } from './FieldMessage';
import { Txt } from './Txt';

type Props = Omit<TextInputProps, 'style' | 'editable' | 'multiline'> & {
  label: string;
  /** Étiquette lue mais pas écrite, quand le titre de l'écran suffit. */
  hideLabel?: boolean;
  rows?: number;
  error?: string | null;
  disabled?: boolean;
};

export const TextArea = ({
  label,
  hideLabel = false,
  rows = 4,
  error,
  disabled = false,
  ...input
}: Props) => {
  const { colors, isDark } = useTheme();
  const [focused, setFocused] = useState(false);
  const thick = !!error || focused;
  const width = thick ? 2 : 1;

  return (
    <View style={styles.field}>
      {!hideLabel && (
        <Txt type="smallMedium" color="textSecondary" aria-hidden>
          {label}
        </Txt>
      )}
      <TextInput
        {...input}
        multiline
        textAlignVertical="top"
        editable={!disabled}
        placeholderTextColor={colors.placeholder}
        selectionColor={colors.primary}
        keyboardAppearance={isDark ? 'dark' : 'light'}
        accessibilityLabel={label}
        accessibilityHint={error || undefined}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          TYPE.body,
          styles.input,
          NO_WEB_OUTLINE,
          {
            minHeight: rows * TYPE.body.lineHeight + 32,
            padding: 16 - width,
            borderWidth: width,
            borderColor: error ? colors.danger : focused ? colors.primary : colors.fieldBorder,
            backgroundColor: colors.field,
            color: disabled ? colors.textSecondary : colors.text,
          },
        ]}
      />
      <FieldMessage error={error} />
    </View>
  );
};

const styles = StyleSheet.create({
  field: { gap: 8 },
  input: { borderRadius: RADIUS.field },
});
