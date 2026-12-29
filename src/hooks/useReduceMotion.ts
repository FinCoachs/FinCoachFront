import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** Vrai si le téléphone demande de réduire les animations. */
export const useReduceMotion = () => {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => sub.remove();
  }, []);
  return reduced;
};
