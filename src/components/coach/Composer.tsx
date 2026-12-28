import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NO_WEB_OUTLINE, SPACING } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { createThemedStyles } from '../../utils/themedStyles';
import { Chip } from '../Chip';

const SUGGESTIONS = ['Mon solde actuel', 'Mes dépenses ce mois', 'Conseils épargne'];
const MAX_MESSAGE = 2000; // limite de l'API
const DISCLAIMER =
  "Réponses générées par une IA, à titre d'information : elles peuvent contenir des erreurs et ne remplacent pas un conseil financier personnalisé.";

type Props = { value: string; onChange: (text: string) => void; onSend: () => void; sending: boolean };

export const Composer = ({ value, onChange, onSend, sending }: Props) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const disabled = sending || !value.trim();
  return (
    <View style={styles.wrap}>
      <View style={styles.suggestions}>
        {SUGGESTIONS.map((s) => (
          <Chip key={s} role="button" label={s} onPress={() => onChange(s)} />
        ))}
      </View>
      <View style={styles.bar}>
        <TextInput
          style={styles.input}
          placeholder="Posez une question à votre coach…"
          placeholderTextColor={colors.placeholder}
          accessibilityLabel="Message au coach"
          value={value}
          onChangeText={onChange}
          maxLength={MAX_MESSAGE}
          multiline
        />
        <TouchableOpacity
          style={[styles.send, disabled && styles.sendDisabled]}
          onPress={onSend}
          disabled={disabled}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Envoyer"
          accessibilityState={{ disabled, busy: sending }}
        >
          <Ionicons name="arrow-up" size={20} color={disabled ? colors.textSecondary : colors.onPrimary} />
        </TouchableOpacity>
      </View>
      <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
    </View>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    wrap: { gap: SPACING.stackSm, paddingHorizontal: SPACING.marginX, paddingVertical: SPACING.stackSm },
    suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.stackSm },
    bar: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: SPACING.stackSm,
      padding: 5,
      paddingLeft: 14,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.cardBg,
    },
    input: {
      flex: 1,
      minHeight: 44,
      maxHeight: 110,
      paddingVertical: 12,
      fontSize: 15,
      color: colors.textPrimary,
      ...NO_WEB_OUTLINE,
    },
    send: {
      width: 44,
      height: 44,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary,
    },
    sendDisabled: { backgroundColor: colors.surfaceContainerHigh },
    disclaimer: { fontSize: 11, lineHeight: 15, color: colors.textSecondary, textAlign: 'center' },
  }),
);
