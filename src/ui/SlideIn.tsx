import { type ReactNode, useEffect, useState } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';
import { DURATION } from '../constants/theme';
import { useReduceMotion } from '../hooks/useReduceMotion';

type Props = {
  children: ReactNode;
  /** Vrai si l'étape précédente revient : le contenu arrive de la gauche. */
  back?: boolean;
  style?: StyleProp<ViewStyle>;
};

const DISTANCE = 24;

/** Contenu d'une étape. À monter avec une `key` par étape : il glisse à chaque changement. */
export const SlideIn = ({ children, back = false, style }: Props) => {
  const reduceMotion = useReduceMotion();
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: reduceMotion ? 0 : DURATION.move,
      easing: Easing.bezier(0.2, 0.8, 0.2, 1),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, reduceMotion]);

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [back ? -DISTANCE : DISTANCE, 0],
  });
  return (
    <Animated.View style={[style, { opacity: progress, transform: [{ translateX }] }]}>
      {children}
    </Animated.View>
  );
};
