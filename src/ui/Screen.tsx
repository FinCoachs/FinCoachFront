import { type ReactNode, useState } from 'react';
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { type Edge, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BLOCK_GAP, GUTTER } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useToastInset } from './Toast';
import { Txt } from './Txt';

const FULL: Edge[] = ['top', 'bottom'];

type ScreenProps = {
  children: ReactNode;
  /** Écran affiché au-dessus de la barre d'onglets, qui protège déjà le bas. */
  tab?: boolean;
  /** Bas de l'écran, avec l'action principale : voir `Footer`. */
  footer?: ReactNode;
  /** L'en-tête coloré occupe aussi la zone de la barre d'état. */
  bleed?: boolean;
};

export const Screen = ({ children, tab = false, footer, bleed = false }: ScreenProps) => {
  const { colors } = useTheme();
  // Le bas est déjà protégé par la barre d'onglets ou par la zone fixe
  const edges = FULL.filter((edge) => (edge === 'top' ? !bleed : !tab && !footer));
  return (
    <SafeAreaView edges={edges} style={[styles.fill, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        {children}
        {footer}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

type BodyProps = {
  children: ReactNode;
  /** Formulaire : 24 entre deux champs au lieu de 32 entre deux blocs. */
  form?: boolean;
  /** Le contenu se centre s'il ne remplit pas l'écran. */
  center?: boolean;
  /** Faux pendant un geste qui déplace un élément de la page. */
  scrollEnabled?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
};

/** Contenu défilant, avec les marges du système. */
export const Body = ({
  children,
  form = false,
  center = false,
  scrollEnabled = true,
  refreshing = false,
  onRefresh,
}: BodyProps) => {
  const { colors } = useTheme();
  return (
    <ScrollView
      contentContainerStyle={[styles.body, form && styles.form, center && styles.center]}
      keyboardShouldPersistTaps="handled"
      scrollEnabled={scrollEnabled}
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

type FooterProps = {
  children: ReactNode;
  /** Détache la zone du contenu qui défile dessous. */
  raised?: boolean;
};

/** Zone fixe du bas. Un message bref se pose au-dessus. */
export const Footer = ({ children, raised = false }: FooterProps) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [height, setHeight] = useState(0);
  useToastInset(height);
  return (
    <View
      onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
      style={[
        styles.footer,
        { paddingBottom: Math.max(insets.bottom, 8) + 8 },
        raised && { backgroundColor: colors.card, boxShadow: colors.barShadow },
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  body: { flexGrow: 1, paddingHorizontal: GUTTER, paddingTop: 24, paddingBottom: 32, gap: BLOCK_GAP },
  form: { paddingTop: 8, paddingBottom: 24, gap: 24 },
  center: { justifyContent: 'center' },
  section: { gap: 16 },
  // La zone d'appui de l'action (48) déborde sur les espaces, sans pousser le contenu
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
    marginVertical: -12,
    gap: 8,
  },
  sectionTitle: { flexShrink: 1 },
  footer: { paddingHorizontal: GUTTER, paddingTop: 12, gap: 8 },
});
