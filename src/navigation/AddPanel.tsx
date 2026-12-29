import { type ReactNode, useEffect, useState } from 'react';
import { Animated, BackHandler, Easing, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DURATION, GUTTER, RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useReduceMotion } from '../hooks/useReduceMotion';
import { IconButton } from '../ui/IconButton';
import { Txt } from '../ui/Txt';
import { TAB_BAR_HEIGHT } from './TabBar';

type Props = { visible: boolean; onClose: () => void; children: ReactNode };

/**
 * Panneau « Ajouter ». Il s'arrête au-dessus de la barre d'onglets, qui reste
 * utilisable : un `Modal` la recouvrirait.
 */
export const AddPanel = ({ visible, onClose, children }: Props) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const [progress] = useState(() => new Animated.Value(0));
  const [height, setHeight] = useState(400);
  // Reste monté le temps de redescendre
  const [mounted, setMounted] = useState(visible);
  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: reduceMotion ? 0 : DURATION.move,
      easing: visible ? Easing.bezier(0.2, 0.8, 0.2, 1) : Easing.bezier(0.4, 0, 1, 1),
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished && !visible) setMounted(false);
    });
    return () => animation.stop();
  }, [visible, reduceMotion, progress]);

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [visible, onClose]);

  if (!mounted) return null;

  return (
    <View
      style={[styles.area, { bottom: TAB_BAR_HEIGHT + insets.bottom }]}
      pointerEvents={visible ? 'auto' : 'none'}
    >
      <Animated.View style={[styles.backdrop, { backgroundColor: colors.overlay, opacity: progress }]}>
        <Pressable style={styles.fill} onPress={onClose} accessible={false} aria-hidden />
      </Animated.View>
      <Animated.View
        accessibilityViewIsModal
        accessibilityLabel="Ajouter"
        onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
        style={[
          styles.panel,
          {
            backgroundColor: colors.card,
            transform: [
              { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }) },
            ],
          },
        ]}
      >
        <View style={styles.header}>
          <Txt type="heading" accessibilityRole="header" style={styles.title}>
            Ajouter
          </Txt>
          <IconButton icon="close" label="Fermer" onPress={onClose} />
        </View>
        {children}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  area: { position: 'absolute', top: 0, left: 0, right: 0, justifyContent: 'flex-end', overflow: 'hidden' },
  backdrop: { ...StyleSheet.absoluteFill },
  fill: { flex: 1 },
  panel: {
    paddingTop: 8,
    paddingBottom: 16,
    paddingHorizontal: GUTTER,
    borderTopLeftRadius: RADIUS.sheet,
    borderTopRightRadius: RADIUS.sheet,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginRight: -12, paddingBottom: 8 },
  title: { flex: 1, minWidth: 0, paddingVertical: 12 },
});
