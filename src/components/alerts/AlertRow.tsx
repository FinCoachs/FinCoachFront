import { StyleSheet, View } from 'react-native';
import { type ColorName, RADIUS } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { CategoryIcon } from '../../ui/CategoryIcon';
import type { Glyph } from '../../ui/Icon';
import { Press } from '../../ui/Press';
import { Txt } from '../../ui/Txt';
import type { Alert, AlertKind } from '../../utils/alerts';
import { alertTime } from '../../utils/date';

const LOOK: Record<AlertKind, { icon: Glyph; color: ColorName }> = {
  near: { icon: 'warning', color: 'warning' },
  over: { icon: 'alert-circle', color: 'danger' },
  report: { icon: 'document-text', color: 'transfer' },
  advice: { icon: 'bulb', color: 'warning' },
  other: { icon: 'notifications', color: 'textSecondary' },
};

export const AlertRow = ({ alert, onPress }: { alert: Alert; onPress: () => void }) => {
  const { colors } = useTheme();
  const { title, text, read, date } = alert;
  const when = alertTime(date);
  return (
    <Press
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[!read && 'Non lue', title, text, when].filter(Boolean).join(', ')}
      style={styles.row}
    >
      <CategoryIcon {...LOOK[alert.kind]} />
      <View style={styles.texts}>
        <Txt type={read ? 'body' : 'bodyStrong'}>{title}</Txt>
        {!!text && (
          <Txt type="small" color="textSecondary">
            {text}
          </Txt>
        )}
        <Txt type="caption" color="textSecondary" style={styles.when}>
          {when}
        </Txt>
      </View>
      {!read && <View style={[styles.dot, { backgroundColor: colors.primary }]} />}
    </Press>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, minHeight: 72, paddingVertical: 12 },
  texts: { flex: 1, minWidth: 0 },
  when: { paddingTop: 4 },
  dot: { width: 8, height: 8, marginTop: 8, borderRadius: RADIUS.full },
});
