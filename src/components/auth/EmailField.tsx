import type { Ref } from 'react';
import type { TextInput, TextInputProps } from 'react-native';
import { Field } from '../../ui/Field';

type Props = Pick<TextInputProps, 'returnKeyType' | 'submitBehavior' | 'onSubmitEditing'> & {
  ref?: Ref<TextInput>;
  value: string;
  onChange: (email: string) => void;
  error?: string;
  help?: string;
  /** Contour rouge, sans texte : voir `Field`. */
  invalid?: boolean;
};

/** Adresse e-mail, avec le bon clavier et le remplissage automatique. */
export const EmailField = ({ onChange, ...field }: Props) => (
  <Field
    label="E-mail"
    placeholder="nom@exemple.com"
    // Un espace collé avec l'adresse suffit à la faire refuser
    onChangeText={(text) => onChange(text.trim())}
    keyboardType="email-address"
    autoCapitalize="none"
    autoCorrect={false}
    autoComplete="email"
    textContentType="emailAddress"
    {...field}
  />
);
