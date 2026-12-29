import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { Txt } from './Txt';

type Props = {
  initial: string;
  /** Adresse de la photo du compte Google. */
  photo?: string | null;
  size?: number;
};

/** Photo, ou initiale. Le nom est toujours écrit à côté : elle n'est pas lue à voix haute. */
export const Avatar = ({ initial, photo, size = 64 }: Props) => {
  const { colors } = useTheme();
  const [broken, setBroken] = useState(false);
  return (
    <View
      aria-hidden
      style={[styles.avatar, { width: size, height: size, backgroundColor: colors.surfaceHigh }]}
    >
      <Txt type={size < 64 ? 'bodyStrong' : 'title'} maxFontSizeMultiplier={1.3}>
        {initial}
      </Txt>
      {!!photo && !broken && (
        // Posée sur l'initiale, qui reste visible pendant le chargement ou hors ligne
        <Image source={{ uri: photo }} onError={() => setBroken(true)} style={StyleSheet.absoluteFill} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: RADIUS.full,
  },
});
