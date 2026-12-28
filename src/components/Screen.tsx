import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { type Edge, SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';

const DEFAULT_EDGES: Edge[] = ['top'];

type Props = { children: ReactNode; edges?: Edge[]; style?: StyleProp<ViewStyle> };

/** Conteneur d'écran. Sous une barre d'onglets, seul le haut doit être protégé. */
export const Screen = ({ children, edges = DEFAULT_EDGES, style }: Props) => {
  const { colors } = useTheme();
  return (
    <SafeAreaView edges={edges} style={[{ flex: 1, backgroundColor: colors.background }, style]}>
      {children}
    </SafeAreaView>
  );
};
