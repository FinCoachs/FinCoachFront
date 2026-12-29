import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { addDays, isSameDay, recentDay } from '../utils/date';
import { Calendar } from './Calendar';
import { FilterChip } from './FilterChip';
import { Sheet } from './Sheet';
import { Txt } from './Txt';

type Props = { value: Date; onChange: (date: Date) => void; onOpen?: () => void };

/** Aujourd'hui, hier, ou une date passée au choix. Jamais dans le futur. */
export const DateField = ({ value, onChange, onOpen }: Props) => {
  const [picking, setPicking] = useState(false);
  const today = new Date();
  const yesterday = addDays(today, -1);
  const isToday = isSameDay(value, today);
  const isYesterday = isSameDay(value, yesterday);
  const other = !isToday && !isYesterday;

  return (
    <View>
      <Txt type="smallMedium" color="textSecondary" aria-hidden>
        Date
      </Txt>
      <View style={styles.chips}>
        <FilterChip label="Aujourd’hui" selected={isToday} onPress={() => onChange(today)} />
        <FilterChip label="Hier" selected={isYesterday} onPress={() => onChange(yesterday)} />
        <FilterChip
          label={other ? recentDay(value) : 'Autre date'}
          selected={other}
          onPress={() => {
            onOpen?.();
            setPicking(true);
          }}
        />
      </View>
      <Sheet visible={picking} title="Choisir une date" onClose={() => setPicking(false)}>
        <Calendar
          value={value}
          onSelect={(date) => {
            onChange(date);
            setPicking(false);
          }}
        />
        <Txt type="small" color="textSecondary" style={styles.note}>
          Aujourd’hui au plus tard.
        </Txt>
      </Sheet>
    </View>
  );
};

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8 },
  note: { paddingTop: 12 },
});
