import { type ReactNode, useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DURATION, GUTTER, RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useReduceMotion } from '../hooks/useReduceMotion';
import { IconButton } from './IconButton';
import { Txt } from './Txt';

type Props = {
  visible: boolean;
  title: string;
  onClose: () => void;
  /** `false` si le contenu gère son propre défilement. */
  scroll?: boolean;
  /** Sans croix : la réponse se donne avec les boutons du panneau. */
  closable?: boolean;
  /** Boutons fixes sous le contenu. */
  footer?: ReactNode;
  children: ReactNode;
};

const EASE_IN = Easing.bezier(0.2, 0.8, 0.2, 1);
const EASE_OUT = Easing.bezier(0.4, 0, 1, 1);

/** Panneau qui monte du bas, sur un voile. */
export const Sheet = ({
  visible,
  title,
  onClose,
  scroll = true,
  closable = true,
  footer,
  children,
}: Props) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reduceMotion = useReduceMotion();
  const [progress] = useState(() => new Animated.Value(0));
  // Reste monté le temps de redescendre
  const [mounted, setMounted] = useState(visible);
  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: reduceMotion ? 0 : DURATION.move,
      easing: visible ? EASE_IN : EASE_OUT,
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished && !visible) setMounted(false);
    });
    return () => animation.stop();
  }, [visible, reduceMotion, progress]);

  if (!mounted) return null;

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [height, 0] });
  const bottom = Math.max(insets.bottom, 16) + (footer ? 0 : 8);

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.wrap}
        pointerEvents={visible ? 'auto' : 'none'}
      >
        <Animated.View style={[styles.backdrop, { backgroundColor: colors.overlay, opacity: progress }]}>
          {/* Le bouton « Fermer » suffit au lecteur d'écran */}
          <Pressable style={styles.fill} onPress={onClose} accessible={false} aria-hidden />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          accessibilityLabel={title}
          style={[styles.sheet, { backgroundColor: colors.card, transform: [{ translateY }] }]}
        >
          <View style={styles.header}>
            <Txt type="heading" accessibilityRole="header" style={styles.title}>
              {title}
            </Txt>
            {closable && <IconButton icon="close" label="Fermer" onPress={onClose} />}
          </View>
          {scroll ? (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={[styles.body, { paddingBottom: footer ? 8 : bottom }]}
            >
              {children}
            </ScrollView>
          ) : (
            <View style={[styles.body, styles.shrink, { paddingBottom: footer ? 8 : bottom }]}>
              {children}
            </View>
          )}
          {footer && <View style={[styles.footer, { paddingBottom: bottom }]}>{footer}</View>}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill },
  fill: { flex: 1 },
  sheet: {
    maxHeight: '90%',
    paddingTop: 8,
    borderTopLeftRadius: RADIUS.sheet,
    borderTopRightRadius: RADIUS.sheet,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: GUTTER, paddingRight: 4 },
  title: { flex: 1, minWidth: 0, paddingVertical: 12 },
  body: { paddingHorizontal: GUTTER, paddingTop: 8 },
  shrink: { flexShrink: 1 },
  footer: { paddingHorizontal: GUTTER, paddingTop: 8, gap: 12 },
});
