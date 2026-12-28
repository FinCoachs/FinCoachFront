import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated } from 'react-native';
import { useIsFocused } from '@react-navigation/native';

/** Valeur animée 0 → 1 → 0 en boucle, à l'arrêt hors focus ou si les animations sont réduites. */
export const usePulse = (halfDuration: number) => {
  const isFocused = useIsFocused();
  const [value] = useState(() => new Animated.Value(0));
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!isFocused || reduceMotion) return undefined;
    const step = (toValue: number) =>
      Animated.timing(value, { toValue, duration: halfDuration, useNativeDriver: true });
    const loop = Animated.loop(Animated.sequence([step(1), step(0)]));
    loop.start();
    return () => {
      loop.stop();
      value.setValue(0);
    };
  }, [value, isFocused, reduceMotion, halfDuration]);

  return value;
};
