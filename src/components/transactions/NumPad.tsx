import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { BACKSPACE } from '../../utils/amount';
import { createThemedStyles } from '../../utils/themedStyles';

// Pas de virgule : le franc CFA n'a pas de centimes
const ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['00', '0', BACKSPACE],
];

export const NumPad = ({ onPress }: { onPress: (key: string) => void }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  return (
    <View style={styles.pad}>
      {ROWS.map((row) => (
        <View key={row[0]} style={styles.row}>
          {row.map((key) => (
            <TouchableOpacity
              key={key}
              style={styles.key}
              onPress={() => onPress(key)}
              activeOpacity={0.6}
              accessibilityRole="button"
              accessibilityLabel={key === BACKSPACE ? 'Effacer le dernier chiffre' : key}
            >
              {key === BACKSPACE ? (
                <Ionicons name="backspace-outline" size={24} color={colors.textPrimary} />
              ) : (
                <Text style={styles.keyText}>{key}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      ))}
    </View>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    pad: { gap: 8 },
    row: { flexDirection: 'row', gap: 8 },
    key: {
      flex: 1,
      height: 50,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.borderLight,
      backgroundColor: colors.cardBg,
    },
    keyText: { fontSize: 22, fontWeight: '500', color: colors.textPrimary },
  }),
);
