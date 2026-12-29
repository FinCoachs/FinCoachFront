import { StyleSheet, View } from 'react-native';
import { RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { Button } from './Button';
import { type Glyph, Icon } from './Icon';
import { Txt } from './Txt';

type Props = {
  icon: Glyph;
  text: string;
  action?: string;
  onAction?: () => void;
  /** L'action est la seule chose à faire sur l'écran. */
  primary?: boolean;
};

/** Bloc sans contenu : ce qui manque, et comment le remplir. */
export const EmptyState = ({ icon, text, action, onAction, primary = false }: Props) => {
  const { colors } = useTheme();
  return (
    <View style={styles.empty}>
      <View style={[styles.icon, { backgroundColor: colors.surfaceHigh }]}>
        <Icon name={icon} color="textSecondary" />
      </View>
      <Txt color="textSecondary" align="center">
        {text}
      </Txt>
      {!!action && onAction && (
        <Button label={action} onPress={onAction} variant={primary ? 'primary' : 'outline'} small />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  empty: { alignItems: 'center', gap: 16, paddingVertical: 24 },
  icon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.field },
});
