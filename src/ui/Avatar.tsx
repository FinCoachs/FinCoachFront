import { StyleSheet, View } from 'react-native';
import { RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { Txt } from './Txt';

/** Initiale de la personne. Le nom est toujours écrit à côté : elle n'est pas lue à voix haute. */
export const Avatar = ({ initial, size = 64 }: { initial: string; size?: number }) => {
  const { colors } = useTheme();
  return (
    <View
      aria-hidden
      style={[styles.avatar, { width: size, height: size, backgroundColor: colors.surfaceHigh }]}
    >
      <Txt type={size < 64 ? 'heading' : 'title'} maxFontSizeMultiplier={1.3}>
        {initial}
      </Txt>
    </View>
  );
};

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.full },
});
