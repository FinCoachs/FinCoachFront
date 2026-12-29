import { Text, type TextProps, type TextStyle, useWindowDimensions } from 'react-native';
import { type ColorName, TYPE, type TypeName } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

/** À partir de cette taille, une ligne tronquée passe à la ligne plutôt que de perdre du texte. */
const LARGE_TEXT = 1.3;

export type TxtProps = TextProps & {
  type?: TypeName;
  color?: ColorName;
  align?: TextStyle['textAlign'];
  /** Tient sur une ligne, sauf si la personne a agrandi le texte de son téléphone. */
  clip?: boolean;
  /** Chiffres de largeur égale : montants et colonnes seulement, jamais dans une phrase. */
  tabular?: boolean;
};

/** Seule façon d'écrire du texte : elle applique Inter et l'un des styles du système. */
export const Txt = ({
  type = 'body',
  color = 'text',
  align,
  clip = false,
  tabular = false,
  style,
  ...rest
}: TxtProps) => {
  const { colors } = useTheme();
  const { fontScale } = useWindowDimensions();
  return (
    <Text
      numberOfLines={clip && fontScale < LARGE_TEXT ? 1 : undefined}
      {...rest}
      style={[
        TYPE[type],
        { color: colors[color], textAlign: align },
        tabular && { fontVariant: ['tabular-nums'] },
        clip && { flexShrink: 1 },
        style,
      ]}
    />
  );
};
