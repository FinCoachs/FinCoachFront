import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { type Edge, SafeAreaView } from 'react-native-safe-area-context';
import { BLOCK_GAP, GUTTER } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { Txt } from './Txt';

const UNDER_TABS: Edge[] = ['top'];
const FULL: Edge[] = ['top', 'bottom'];

type ScreenProps = {
  children: ReactNode;
  /** Écran affiché au-dessus de la barre d'onglets, qui protège déjà le bas. */
  tab?: boolean;
};

export const Screen = ({ children, tab = false }: ScreenProps) => {
  const { colors } = useTheme();
  return (
    <SafeAreaView
      edges={tab ? UNDER_TABS : FULL}
      style={[styles.screen, { backgroundColor: colors.background }]}
    >
      {children}
    </SafeAreaView>
  );
};

type BodyProps = {
  children: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
};

/** Contenu défilant : marges de 16 et 32 entre deux blocs. */
export const Body = ({ children, refreshing = false, onRefresh }: BodyProps) => {
  const { colors } = useTheme();
  return (
    <ScrollView
      contentContainerStyle={styles.body}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh && (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
            progressBackgroundColor={colors.card}
          />
        )
      }
    >
      {children}
    </ScrollView>
  );
};

type SectionProps = { title?: string; action?: ReactNode; children: ReactNode };

/** Bloc avec son titre, et une action courte à droite. */
export const Section = ({ title, action, children }: SectionProps) => (
  <View style={styles.section}>
    {!!title && (
      <View style={styles.sectionHead}>
        <Txt type="heading" accessibilityRole="header" style={styles.sectionTitle}>
          {title}
        </Txt>
        {action}
      </View>
    )}
    {children}
  </View>
);

/** Zone fixe du bas, où se trouve l'action principale. */
export const Footer = ({ children }: { children: ReactNode }) => (
  <View style={styles.footer}>{children}</View>
);

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { flexGrow: 1, paddingHorizontal: GUTTER, paddingTop: 24, paddingBottom: 32, gap: BLOCK_GAP },
  section: { gap: 16 },
  // Hauteur du titre : la zone d'appui de l'action déborde sans pousser le contenu
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 24,
    marginVertical: -12,
    paddingVertical: 12,
    gap: 8,
  },
  sectionTitle: { flexShrink: 1 },
  footer: { paddingHorizontal: GUTTER, paddingTop: 12, paddingBottom: 16, gap: 12 },
});
