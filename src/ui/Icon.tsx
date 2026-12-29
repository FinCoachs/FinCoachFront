import type { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';
import type { ColorName } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

type IoniconName = ComponentProps<typeof Ionicons>['name'];
type Outlined<T> = T extends `${infer Name}-outline` ? Name : never;

/** Nom Ionicons sans « -outline » : une seule famille, au trait. */
export type Glyph = Outlined<IoniconName>;

type Props = {
  name: Glyph;
  /** 24 par défaut, 20 dans les listes. */
  size?: 20 | 24;
  color?: ColorName;
  /** Couleur hors du thème, pour une teinte de catégorie. */
  tint?: string;
};

/** Décorative : le nom à lire se met sur le bouton ou la ligne qui la contient. */
export const Icon = ({ name, size = 24, color = 'text', tint }: Props) => {
  const { colors } = useTheme();
  return (
    <Ionicons
      name={`${name}-outline`}
      size={size}
      color={tint ?? colors[color]}
      accessible={false}
      importantForAccessibility="no"
      aria-hidden
    />
  );
};
