import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLOR_OPTIONS } from '../constants/categories';
import { useTheme } from '../context/ThemeContext';

export const ColorPicker = ({ value, onChange }: { value: string; onChange: (color: string) => void }) => {
  const { colors } = useTheme();
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Couleur">
      {COLOR_OPTIONS.map((color, i) => {
        const selected = value === color;
        return (
          <TouchableOpacity
            key={color}
            style={[
              styles.swatch,
              { backgroundColor: color, borderColor: selected ? colors.textPrimary : 'transparent' },
            ]}
            onPress={() => onChange(color)}
            activeOpacity={0.8}
            accessibilityRole="radio"
            accessibilityLabel={`Couleur ${i + 1}`}
            accessibilityState={{ checked: selected }}
          >
            {selected && <Ionicons name="checkmark" size={18} color="#0B1626" />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatch: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
