import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { GUTTER } from '../constants/theme';
import { IconButton } from './IconButton';
import { Txt } from './Txt';

type Props = {
  title: string;
  onBack?: () => void;
  /** Écran de saisie : une croix à la place de la flèche. */
  close?: boolean;
  /** Titre jamais tronqué, pour ceux que la personne doit lire en entier. */
  wrap?: boolean;
  /** Boutons de droite. */
  children?: ReactNode;
};

export const Header = ({ title, onBack, close = false, wrap = false, children }: Props) => (
  <View style={[styles.header, { paddingLeft: onBack ? 4 : GUTTER }]}>
    {onBack && (
      <IconButton
        icon={close ? 'close' : 'chevron-back'}
        label={close ? 'Fermer' : 'Retour'}
        onPress={onBack}
      />
    )}
    <Txt
      type="title"
      clip={!wrap}
      accessibilityRole="header"
      style={[styles.title, { paddingLeft: onBack ? 4 : 0 }]}
    >
      {title}
    </Txt>
    {children}
  </View>
);

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', minHeight: 56, paddingRight: 4 },
  title: { flex: 1, minWidth: 0 },
});
