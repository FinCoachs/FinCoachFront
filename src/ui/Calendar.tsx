import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { isSameDay, monthGrid, monthLabel, startOfMonth } from '../utils/date';
import { MonthPicker } from './MonthPicker';
import { Press } from './Press';
import { Txt } from './Txt';

const WEEKDAYS = ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.'];

type Props = {
  value: Date;
  onSelect: (date: Date) => void;
  /** Dates à venir seulement (échéance), au lieu des dates passées. */
  future?: boolean;
};

export const Calendar = ({ value, onSelect, future = false }: Props) => {
  const { colors } = useTheme();
  const [month, setMonth] = useState(() => startOfMonth(value));
  const today = new Date();

  return (
    <View>
      <MonthPicker month={month} onChange={setMonth} future={future} first={future ? today : undefined} />
      <View style={styles.grid} importantForAccessibility="no-hide-descendants" aria-hidden>
        {WEEKDAYS.map((day) => (
          <Txt key={day} type="caption" color="textSecondary" align="center" style={styles.weekday}>
            {day}
          </Txt>
        ))}
      </View>
      <View style={styles.grid}>
        {monthGrid(month).map((date, i) => {
          if (!date) return <View key={`vide-${i}`} style={styles.day} />;
          const selected = isSameDay(date, value);
          const isToday = isSameDay(date, today);
          const disabled = future ? date <= today : date > today && !isToday;
          return (
            <Press
              key={date.getDate()}
              onPress={() => onSelect(date)}
              disabled={disabled}
              accessibilityLabel={`${date.getDate()} ${monthLabel(date)}`}
              accessibilityState={{ selected, disabled }}
              aria-pressed={selected}
              style={[
                styles.day,
                selected && {
                  backgroundColor: colors.surfaceHigh,
                  borderWidth: 2,
                  borderColor: colors.primary,
                },
              ]}
            >
              <Txt
                type={selected ? 'bodyStrong' : 'body'}
                color={disabled ? 'placeholder' : 'text'}
                tabular
                maxFontSizeMultiplier={1.3}
              >
                {date.getDate()}
              </Txt>
            </Press>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -8 },
  weekday: { width: '14.28%', paddingVertical: 8 },
  day: {
    width: '14.28%',
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.field,
  },
});
