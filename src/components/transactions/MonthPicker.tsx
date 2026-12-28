import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { createThemedStyles } from '../../utils/themedStyles';
import { BottomSheet } from '../BottomSheet';
import { IconButton } from '../IconButton';

const MONTHS = [
  'Janv.',
  'Févr.',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juil.',
  'Août',
  'Sept.',
  'Oct.',
  'Nov.',
  'Déc.',
];

type MonthGridProps = { month: number; year: number; onSelect: (month: number, year: number) => void };

const MonthGrid = ({ month, year, onSelect }: MonthGridProps) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [shownYear, setShownYear] = useState(year);
  const now = new Date();

  return (
    <>
      <View style={styles.yearRow}>
        <IconButton icon="chevron-back" label="Année précédente" onPress={() => setShownYear((y) => y - 1)} />
        <Text style={styles.year}>{shownYear}</Text>
        <IconButton
          icon="chevron-forward"
          label="Année suivante"
          disabled={shownYear >= now.getFullYear()}
          onPress={() => setShownYear((y) => y + 1)}
        />
      </View>
      <View style={styles.grid}>
        {MONTHS.map((label, i) => {
          const selected = i === month && shownYear === year;
          const isFuture = shownYear === now.getFullYear() && i > now.getMonth();
          return (
            <TouchableOpacity
              key={label}
              style={[styles.cell, selected && styles.cellSelected, isFuture && styles.cellDisabled]}
              onPress={() => onSelect(i, shownYear)}
              disabled={isFuture}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={`${label} ${shownYear}`}
              accessibilityState={{ selected, disabled: isFuture }}
            >
              <Text style={[styles.cellText, selected && styles.cellTextSelected]}>{label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </>
  );
};

type Props = MonthGridProps & { visible: boolean; onClose: () => void };

export const MonthPicker = ({ visible, month, year, onSelect, onClose }: Props) => (
  <BottomSheet visible={visible} title="Choisir un mois" onClose={onClose}>
    {visible && (
      <MonthGrid
        month={month}
        year={year}
        onSelect={(m, y) => {
          onSelect(m, y);
          onClose();
        }}
      />
    )}
  </BottomSheet>
);

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    yearRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    year: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' },
    cell: {
      width: '31%',
      minHeight: 44,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.inputBg,
    },
    cellSelected: { backgroundColor: colors.primary },
    cellDisabled: { opacity: 0.4 },
    cellText: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
    cellTextSelected: { color: colors.onPrimary },
  }),
);
