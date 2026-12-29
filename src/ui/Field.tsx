import { type Ref, useState } from 'react';
import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';
import { type Colors, NO_WEB_OUTLINE, RADIUS, TYPE } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { FieldMessage } from './FieldMessage';
import { IconButton } from './IconButton';
import { Txt } from './Txt';

type Props = Omit<TextInputProps, 'style' | 'editable'> & {
  ref?: Ref<TextInput>;
  label: string;
  error?: string | null;
  /** Contour rouge, sans texte : la raison est écrite sous un autre champ. */
  invalid?: boolean;
  help?: string | null;
  /** Unité écrite après la valeur : « FCFA ». */
  suffix?: string;
  /** Mot de passe, avec un bouton pour l'afficher. */
  secret?: boolean;
  disabled?: boolean;
};

const edge = (c: Colors, { error, focused, disabled }: Record<'error' | 'focused' | 'disabled', boolean>) => {
  if (error) return { width: 2, color: c.danger };
  if (focused) return { width: 2, color: c.primary };
  return { width: 1, color: disabled ? c.surfaceHigh : c.fieldBorder };
};

export const Field = ({
  label,
  error,
  invalid = false,
  help,
  suffix,
  secret = false,
  disabled = false,
  onFocus,
  onBlur,
  ...input
}: Props) => {
  const { colors, isDark } = useTheme();
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const border = edge(colors, { error: !!error || invalid, focused, disabled });

  return (
    <View style={styles.field}>
      <Txt type="smallMedium" color="textSecondary" aria-hidden>
        {label}
      </Txt>
      <View
        style={[
          styles.box,
          {
            backgroundColor: colors.field,
            borderWidth: border.width,
            borderColor: border.color,
            // Le trait passe de 1 à 2 : la marge compense, le texte ne bouge pas
            paddingLeft: 16 - border.width,
            paddingRight: (secret ? 4 : 16) - border.width,
          },
        ]}
      >
        <TextInput
          {...input}
          editable={!disabled}
          secureTextEntry={secret && !visible}
          placeholderTextColor={colors.placeholder}
          selectionColor={colors.primary}
          keyboardAppearance={isDark ? 'dark' : 'light'}
          accessibilityLabel={label}
          accessibilityHint={error || help || undefined}
          accessibilityState={{ disabled }}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            TYPE.body,
            styles.input,
            NO_WEB_OUTLINE,
            { color: disabled ? colors.textSecondary : colors.text },
          ]}
        />
        {!!suffix && <Txt color="textSecondary">{suffix}</Txt>}
        {secret && (
          <IconButton
            icon={visible ? 'eye-off' : 'eye'}
            label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            onPress={() => setVisible(!visible)}
            disabled={disabled}
          />
        )}
      </View>
      <FieldMessage error={error} help={help} />
    </View>
  );
};

const styles = StyleSheet.create({
  field: { gap: 8 },
  box: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 56, borderRadius: RADIUS.field },
  // Une hauteur de ligne imposée décale le texte des champs sur Android
  input: { flex: 1, minWidth: 0, minHeight: 52, paddingVertical: 0, lineHeight: undefined },
});
