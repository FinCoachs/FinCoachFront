import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';

const DEFAULT_EDGES = ['top'];

/** Conteneur d'écran. Sous une barre d'onglets, seul le haut doit être protégé. */
export const Screen = ({ children, edges = DEFAULT_EDGES, style }) => {
  const { colors } = useTheme();
  return (
    <SafeAreaView edges={edges} style={[{ flex: 1, backgroundColor: colors.background }, style]}>
      {children}
    </SafeAreaView>
  );
};
