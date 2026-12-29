import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import type { useGoogleAuth } from '../../hooks/useGoogleAuth';
import { Button } from '../../ui/Button';
import { Txt } from '../../ui/Txt';

type Props = { google: ReturnType<typeof useGoogleAuth>; disabled: boolean };

/** Google en premier, puis « ou avec un e-mail ». Rien là où Google n'est pas configuré. */
export const GoogleSignIn = ({ google, disabled }: Props) => {
  const { colors } = useTheme();
  const line = { backgroundColor: colors.surfaceHigh };
  if (!google.available) return null;
  return (
    <>
      <Button
        label="Continuer avec Google"
        image={require('../../../assets/logoext/image.png')}
        variant="outline"
        onPress={google.signInWithGoogle}
        disabled={disabled}
        loading={google.loading}
      />
      <View style={styles.divider}>
        <View style={[styles.line, line]} />
        <Txt type="small" color="textSecondary">
          ou avec un e-mail
        </Txt>
        <View style={[styles.line, line]} />
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  line: { flex: 1, height: 1 },
});
