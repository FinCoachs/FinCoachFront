import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { addDays, isSameDay, monthGrid } from '../../utils/date';
import { capitalize } from '../../utils/format';
import { createThemedStyles } from '../../utils/themedStyles';
import { BottomSheet } from '../BottomSheet';
import { Chip } from '../Chip';
import { IconButton } from '../IconButton';

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

const Calendar = ({ value, onSelect }: { value: Date; onSelect: (date: Date) => void }) => {
  const { colors } = useTheme();
  const styles = getStyles(colors);
  const [shown, setShown] = useState(new Date(value.getFullYear(), value.getMonth(), 1));
  const today = new Date();
  const move = (n: number) => setShown((d) => new Date(d.getFullYear(), d.getMonth() + n, 1));
  const isCurrentMonth = shown.getFullYear() === today.getFullYear() && shown.getMonth() === today.getMonth();

  return (
    <>
      <View style={styles.monthRow}>
        <IconButton icon="chevron-back" label="Mois précédent" onPress={() => move(-1)} />
        <Text style={styles.month}>
          {capitalize(shown.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }))}
        </Text>
        <IconButton
          icon="chevron-forward"
          label="Mois suivant"
          disabled={isCurrentMonth}
          onPress={() => move(1)}
        />
      </View>
      <View style={styles.grid} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {WEEKDAYS.map((label, i) => (
          <Text key={`${label}${i}`} style={styles.weekday}>
            {label}
          </Text>
        ))}
      </View>
      <View style={styles.grid}>
        {monthGrid(shown).map((date, i) => {
          if (!date) return <View key={`vide-${i}`} style={styles.cell} />;
          const selected = isSameDay(date, value);
          const isFuture = date > today;
          return (
            <TouchableOpacity
              key={date.getDate()}
              style={[styles.cell, selected && styles.selected, isFuture && styles.disabled]}
              onPress={() => onSelect(date)}
              disabled={isFuture}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel={date.toLocaleDateString('fr-FR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
              accessibilityState={{ selected, disabled: isFuture }}
            >
              <Text style={[styles.day, selected && styles.daySelected]}>{date.getDate()}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </>
  );
};

/** Aujourd'hui, Hier ou une autre date passée. */
export const DatePicker = ({ value, onChange }: { value: Date; onChange: (date: Date) => void }) => {
  const [open, setOpen] = useState(false);
  const today = new Date();
  const yesterday = addDays(today, -1);
  const isToday = isSameDay(value, today);
  const isYesterday = isSameDay(value, yesterday);
  const isOther = !isToday && !isYesterday;

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      <Chip label="Aujourd'hui" selected={isToday} onPress={() => onChange(today)} />
      <Chip label="Hier" selected={isYesterday} onPress={() => onChange(yesterday)} />
      <Chip
        label={
          isOther
            ? value.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
            : 'Autre date'
        }
        icon="calendar-outline"
        selected={isOther}
        onPress={() => setOpen(true)}
      />
      <BottomSheet visible={open} title="Date de l'opération" onClose={() => setOpen(false)}>
        {open && (
          <Calendar
            value={value}
            onSelect={(date) => {
              onChange(date);
              setOpen(false);
            }}
          />
        )}
      </BottomSheet>
    </View>
  );
};

const getStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    month: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
    grid: { flexDirection: 'row', flexWrap: 'wrap' },
    weekday: {
      width: `${100 / 7}%`,
      textAlign: 'center',
      fontSize: 12,
      fontWeight: '700',
      color: colors.textSecondary,
    },
    cell: {
      width: `${100 / 7}%`,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
    },
    selected: { backgroundColor: colors.primary },
    disabled: { opacity: 0.35 },
    day: { fontSize: 15, color: colors.textPrimary },
    daySelected: { fontWeight: '700', color: colors.onPrimary },
  }),
);
