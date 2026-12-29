import { StyleSheet } from 'react-native';
import type { ColorName } from '../constants/theme';
import { Press } from './Press';
import { Txt } from './Txt';

type Props = {
  label: string;
  onPress: () => void;
  color?: ColorName;
  disabled?: boolean;
  /** Aligne le texte sur le bord droit du bloc. */
  flush?: boolean;
  /** À préciser quand le libellé seul ne dit pas où il mène : « Voir tout ». */
  accessibilityLabel?: string;
};

/** Action courte dans un titre, un bandeau ou un message. */
export const TextButton = ({
  label,
  onPress,
  color = 'primary',
  disabled = false,
  flush = false,
  accessibilityLabel,
}: Props) => (
  <Press
    onPress={onPress}
    disabled={disabled}
    accessibilityLabel={accessibilityLabel ?? label}
    accessibilityState={{ disabled }}
    style={[styles.button, flush && styles.flush]}
  >
    <Txt type="smallStrong" color={disabled ? 'textSecondary' : color}>
      {label}
    </Txt>
  </Press>
);

const styles = StyleSheet.create({
  button: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 12 },
  flush: { marginRight: -12 },
});
